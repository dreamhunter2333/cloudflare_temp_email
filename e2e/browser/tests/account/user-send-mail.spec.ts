import { expect, request as apiRequest, test, type APIRequestContext } from '@playwright/test';

import {
  FRONTEND_URL,
  WORKER_URL,
  createTestAddress,
  deleteAddress,
  hashPassword,
} from '../../../fixtures/test-helpers';

test.describe.configure({ lock: 'user-settings' });

async function createUser(request: APIRequestContext) {
  const email = `user-send-browser-${Date.now()}@test.example.com`;
  const password = hashPassword('test-password-123');
  const registerRes = await request.post(`${WORKER_URL}/user_api/register`, {
    data: { email, password },
  });
  expect(registerRes.ok()).toBe(true);

  const loginRes = await request.post(`${WORKER_URL}/user_api/login`, {
    data: { email, password },
  });
  expect(loginRes.ok()).toBe(true);
  const { jwt } = await loginRes.json();
  const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));
  return { email, jwt, userId: payload.user_id as number };
}

test.describe('User send mail page', () => {
  test('selects a bound address, sends mail, and opens its sent items', async ({ page }) => {
    const request = await apiRequest.newContext();
    const addresses: Awaited<ReturnType<typeof createTestAddress>>[] = [];
    let userId: number | undefined;
    let originalUserSettings: Record<string, unknown> | undefined;

    try {
      const settingsRes = await request.get(`${WORKER_URL}/admin/user_settings`);
      expect(settingsRes.ok()).toBe(true);
      originalUserSettings = await settingsRes.json();
      const enableUserRes = await request.post(`${WORKER_URL}/admin/user_settings`, {
        data: {
          ...originalUserSettings,
          enable: true,
          enableMailVerify: false,
          maxAddressCount: 0,
        },
      });
      expect(enableUserRes.ok()).toBe(true);

      const user = await createUser(request);
      userId = user.userId;
      const address = await createTestAddress(request, 'usr-browser-');
      const secondAddress = await createTestAddress(request, 'usr-second-');
      addresses.push(address, secondAddress);
      for (const boundAddress of addresses) {
        const bindRes = await request.post(`${WORKER_URL}/user_api/bind_address`, {
          headers: {
            Authorization: `Bearer ${boundAddress.jwt}`,
            'x-user-token': user.jwt,
          },
        });
        expect(bindRes.ok()).toBe(true);
      }

      await page.goto(`${FRONTEND_URL}/en/`);
      await page.evaluate((userJwt) => {
        localStorage.setItem('userJwt', userJwt);
      }, user.jwt);
      await page.goto(`${FRONTEND_URL}/en/user`);

      await expect(page.getByText(user.email)).toBeVisible({ timeout: 15_000 });
      const credentialResponse = page.waitForResponse((response) => (
        response.request().method() === 'GET'
        && new URL(response.url()).pathname
          === `/user_api/bind_address_jwt/${address.address_id}`
      ));
      const addressRow = page.getByRole('row').filter({ hasText: address.address });
      await addressRow.getByRole('button', { name: 'Address Credential' }).click();
      expect((await credentialResponse).ok()).toBe(true);
      await expect(page.getByRole('dialog')).toContainText(address.address);
      await page.getByRole('button', { name: 'close' }).click();

      const initialSettingsResponse = page.waitForResponse((response) => (
        new URL(response.url()).pathname
          === `/user_api/address/${secondAddress.address_id}/settings`
      ));
      await page.getByText('Send Mail', { exact: true }).click();
      expect((await initialSettingsResponse).ok()).toBe(true);
      await expect(page.locator('.composer-title h2')).toHaveText('Compose email');

      const draftSubject = page.locator('#send-mail-subject');
      const draftBody = page.locator('.compose-textarea textarea');
      await draftSubject.fill('Private draft for second address');
      await draftBody.fill('Keep this message separate');

      const templates = page.getByRole('button', { name: 'Templates', exact: true });
      const templateName = page.getByRole('textbox', { name: 'Template name' });
      const saveTemplate = page.getByRole('button', { name: 'Save template' });
      const closeTemplates = page.getByRole('button', { name: 'close' });
      const selectAddress = async (value: string) => {
        await page.locator('.address-picker-select').click();
        await page.locator('.n-base-select-option').filter({ hasText: value }).click();
        await expect(page.locator('.address-picker-select')).toContainText(value);
      };

      await templates.click();
      await templateName.fill('Only in second mailbox');
      await saveTemplate.click();
      await expect(page.getByText('Only in second mailbox', { exact: true })).toBeVisible();
      await closeTemplates.click();
      await draftBody.fill('New unsaved text');

      const failNextDraftWrite = () => page.evaluate(() => {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (this === sessionStorage && key === 'sendMailDraftCache') {
            Storage.prototype.setItem = write;
            throw new DOMException('Full', 'QuotaExceededError');
          }
          write.call(this, key, value);
        };
      });

      // Access requests and switching addresses do not need a writable draft.
      await page.route(`**/user_api/address/${address.address_id}/settings`, route =>
        route.fulfill({ json: { address: address.address, send_balance: 0 } }), { times: 1 });
      await failNextDraftWrite();
      await selectAddress(address.address);
      await expect(page.getByText('Draft not saved.', { exact: false })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Request send access' })).toBeEnabled();
      await expect(draftBody).toHaveCount(0);
      await expect(templates).toHaveCount(0);
      await selectAddress(secondAddress.address);
      await expect(draftBody).toHaveValue('New unsaved text');

      const settingsResponse = page.waitForResponse((response) => (
        new URL(response.url()).pathname
          === `/user_api/address/${address.address_id}/settings`
      ));
      await selectAddress(address.address);
      expect((await settingsResponse).ok()).toBe(true);
      await expect(draftSubject).toHaveValue('');
      await expect(draftBody).toHaveValue('');
      await templates.click();
      await expect(page.getByText('Enter a subject or message to save a template.')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Use', exact: true })).toHaveCount(0);
      await closeTemplates.click();

      await selectAddress(secondAddress.address);
      await expect(draftSubject).toHaveValue('Private draft for second address');
      await expect(draftBody).toHaveValue('New unsaved text');
      await templates.click();
      await page.getByRole('button', { name: 'Use', exact: true }).click();
      await page.getByRole('button', { name: 'Cancel', exact: true }).click();
      await closeTemplates.click();
      await expect(draftBody).toHaveValue('New unsaved text');

      await selectAddress(address.address);
      await expect(draftBody).toHaveValue('');

      const subject = `Browser user send ${Date.now()}`;
      await page.getByRole('textbox', { name: /^Recipient address/ })
        .fill('recipient@test.example.com');
      await page.getByRole('textbox', { name: /^Subject/ }).fill(subject);
      await page.locator('.compose-textarea textarea').fill('Sent from the user page');

      const sendResponse = page.waitForResponse((response) => (
        response.request().method() === 'POST'
        && new URL(response.url()).pathname
          === `/user_api/address/${address.address_id}/send_mail`
      ));
      const sendboxResponse = page.waitForResponse((response) => (
        response.request().method() === 'GET'
        && new URL(response.url()).pathname === '/user_api/sendbox'
      ));
      // Once sent, show Sent even if we cannot safely clear the local draft.
      await failNextDraftWrite();
      await page.getByRole('button', { name: 'Send', exact: true }).click();
      expect((await sendResponse).ok()).toBe(true);
      expect((await sendboxResponse).ok()).toBe(true);

      await expect(page.locator('.n-tabs-tab--active')).toHaveText('Sent');
      expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('sendMailModel')!).subject)).toBe(subject);
      await expect(page.locator('.n-thing-header__title').filter({ hasText: subject }))
        .toHaveText(subject, { timeout: 15_000 });
    } finally {
      try {
        await Promise.allSettled(addresses.map((address) => deleteAddress(request, address.jwt)));
        if (userId !== undefined) {
          await request.delete(`${WORKER_URL}/admin/users/${userId}`);
        }
      } finally {
        if (originalUserSettings) {
          await request.post(`${WORKER_URL}/admin/user_settings`, {
            data: originalUserSettings,
          });
        }
        await request.dispose();
      }
    }
  });
});
