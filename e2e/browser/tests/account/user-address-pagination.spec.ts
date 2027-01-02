import { expect, request as apiRequest, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

test.describe.configure({ lock: 'user-settings' });

import {
  FRONTEND_URL,
  WORKER_URL,
  createTestAddress,
  deleteAddress,
  hashPassword,
} from '../../../fixtures/test-helpers';

async function saveUserSettings(request: APIRequestContext, settings: Record<string, unknown>) {
  const response = await request.post(`${WORKER_URL}/admin/user_settings`, { data: settings });
  expect(response.ok()).toBe(true);
}

async function createUser(request: APIRequestContext) {
  const email = `address-browser-${Date.now()}@test.example.com`;
  const password = hashPassword('test-password-123');
  const registerResponse = await request.post(`${WORKER_URL}/user_api/register`, {
    data: { email, password },
  });
  expect(registerResponse.ok()).toBe(true);

  const loginResponse = await request.post(`${WORKER_URL}/user_api/login`, {
    data: { email, password },
  });
  expect(loginResponse.ok()).toBe(true);
  const { jwt } = await loginResponse.json();
  const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));
  return { email, jwt, userId: payload.user_id as number };
}

async function bindAddress(request: APIRequestContext, userJwt: string, addressJwt: string) {
  const response = await request.post(`${WORKER_URL}/user_api/bind_address`, {
    headers: {
      Authorization: `Bearer ${addressJwt}`,
      'x-user-token': userJwt,
    },
  });
  expect(response.ok()).toBe(true);
}

test.describe('User address pagination browser flow', () => {
  test('shows an empty address filter in Inbox and Sent without bound mailboxes', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('userJwt', 'e2e');
      sessionStorage.setItem('userTab', 'user_mail_box_tab');
    });
    await page.route('**/user_api/settings', route => route.fulfill({
      json: { user_email: 'empty@example.com', user_id: 7 },
    }));
    await page.route(/\/user_api\/(bind_address|mails|sendbox)\?/, route =>
      route.fulfill({ json: { count: 0, results: [] } }));
    await page.goto(`${FRONTEND_URL}/en/user`);
    for (const tab of ['Inbox', 'Sent']) {
      await page.getByText(tab, { exact: true }).click();
      const filter = page.getByRole('combobox', { name: /Leave blank/ });
      await filter.click();
      await expect(page.getByRole('option', { name: 'No data' })).toBeDisabled();
      await filter.press('Escape');
      await expect(page.getByRole('listbox')).toBeHidden();
    }
  });

  test('paginates addresses and filters mail', async ({ page }) => {
    test.setTimeout(120_000);

    const request = await apiRequest.newContext();
    const createdAddresses: Awaited<ReturnType<typeof createTestAddress>>[] = [];
    let originalUserSettings: Record<string, unknown> | undefined;
    let userId: number | undefined;

    try {
      const settingsResponse = await request.get(`${WORKER_URL}/admin/user_settings`);
      expect(settingsResponse.ok()).toBe(true);
      originalUserSettings = await settingsResponse.json();
      await saveUserSettings(request, {
        ...originalUserSettings,
        enable: true,
        enableMailVerify: false,
        maxAddressCount: 0,
      });

      const user = await createUser(request);
      userId = user.userId;

      for (let index = 0; index < 21; index += 1) {
        const address = await createTestAddress(request, `browser-page-${index}-`);
        createdAddresses.push(address);
        await bindAddress(request, user.jwt, address.jwt);
      }
      const defaultAddressPageResponse = await request.get(
        `${WORKER_URL}/user_api/bind_address`,
        { headers: { 'x-user-token': user.jwt } },
      );
      expect(defaultAddressPageResponse.ok()).toBe(true);
      const defaultAddressPage = await defaultAddressPageResponse.json();
      expect(defaultAddressPage.count).toBe(21);
      expect(defaultAddressPage.results).toHaveLength(20);

      await page.goto(`${FRONTEND_URL}/en/`);
      await page.evaluate((userJwt) => {
        localStorage.setItem('userJwt', userJwt);
      }, user.jwt);
      await page.goto(`${FRONTEND_URL}/en/user`);

      await expect(page.getByText(user.email)).toBeVisible({ timeout: 15_000 });
      const pagination = page.locator('.n-pagination').first();
      const addressRows = page.locator('.n-data-table-tbody .n-data-table-tr');
      await expect(pagination).toContainText(/Total:\s*21/);
      await expect(addressRows).toHaveCount(20);

      await pagination.locator('.n-pagination-item').filter({ hasText: /^2$/ }).click();
      await expect(addressRows).toHaveCount(1);

      const selectedAddress = createdAddresses[20];

      const addressSearch = page.getByTestId('user-address-search').locator('input');
      await addressSearch.fill(selectedAddress.address);
      await addressSearch.press('Enter');
      await expect(pagination).toContainText(/Total:\s*1/);
      await expect(addressRows).toHaveCount(1);
      await expect(addressRows.first()).toContainText(selectedAddress.address);

      await addressSearch.fill('');
      await addressSearch.press('Enter');
      await expect(pagination).toContainText(/Total:\s*21/);
      await expect(addressRows).toHaveCount(20);

      const initialMailboxAddressesResponse = page.waitForResponse((response) => {
        const url = new URL(response.url());
        return url.pathname === '/user_api/bind_address'
          && url.searchParams.get('limit') === '100';
      });
      await page.getByText('Inbox', { exact: true }).click();
      const initialMailboxResponse = await initialMailboxAddressesResponse;
      expect(initialMailboxResponse.ok()).toBe(true);
      const checkFilter = async (path: string, address: string) => {
        const waitForFilter = (value: string | null) => page.waitForResponse(response => {
          const url = new URL(response.url());
          return url.pathname === path && url.searchParams.get('address') === value;
        });
        const filtered = waitForFilter(address);
        await page.getByRole('option', { name: address, exact: true }).click();
        expect((await filtered).ok()).toBe(true);
        const cleared = waitForFilter(null);
        await page.getByRole('button', { name: 'Clear', exact: true }).click();
        expect((await cleared).ok()).toBe(true);
      };
      await page.setViewportSize({ width: 350, height: 760 });
      await page.getByTestId('user-mailbox-address-filter').getByRole('combobox').click();
      await expect(page.getByRole('listbox')).toBeInViewport({ ratio: 1 });
      await checkFilter('/user_api/mails', selectedAddress.address);

      // Load a second page of addresses without creating 101 mailboxes.
      await page.route('**/user_api/bind_address?*', route => {
        const offset = Number(new URL(route.request().url()).searchParams.get('offset'));
        return route.fulfill({ json: {
          count: 21, results: createdAddresses.slice(offset, offset + 20)
            .map(({ address, address_id }) => ({ name: address, id: address_id })),
        } });
      });
      await page.getByText('Sent', { exact: true }).click();
      await page.getByRole('combobox', { name: /Leave blank/ }).click();
      const list = page.getByRole('listbox');
      await expect(list.getByRole('option')).toHaveCount(20);
      await list.evaluate(el => { el.scrollTop = el.scrollHeight; });
      await checkFilter('/user_api/sendbox', selectedAddress.address);
    } finally {
      try {
        try {
          await Promise.allSettled(createdAddresses.map((address) => deleteAddress(request, address.jwt)));
          if (userId !== undefined) {
            await request.delete(`${WORKER_URL}/admin/users/${userId}`);
          }
        } finally {
          if (originalUserSettings) {
            await saveUserSettings(request, originalUserSettings);
          }
        }
      } finally {
        await request.dispose();
      }
    }
  });
});
