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

async function createUser(request: APIRequestContext, prefix: string) {
  const email = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@test.example.com`;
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

test.describe('User address transfer dialog', () => {
  test('wraps long address at 320px and submits only on explicit Transfer click', async ({ page }) => {
    test.setTimeout(120_000);

    const request = await apiRequest.newContext();
    let originalUserSettings: Record<string, unknown> | undefined;
    let sourceUserId: number | undefined;
    let targetUserId: number | undefined;
    let createdAddress: Awaited<ReturnType<typeof createTestAddress>> | undefined;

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

      const sourceUser = await createUser(request, 'transfer-src');
      sourceUserId = sourceUser.userId;
      const targetUser = await createUser(request, 'transfer-dst');
      targetUserId = targetUser.userId;

      createdAddress = await createTestAddress(
        request,
        'longmailbox123',
      );
      await bindAddress(request, sourceUser.jwt, createdAddress.jwt);

      await page.setViewportSize({ width: 320, height: 700 });
      await page.goto(`${FRONTEND_URL}/en/`);
      await page.evaluate((userJwt) => {
        localStorage.setItem('userJwt', userJwt);
      }, sourceUser.jwt);
      await page.goto(`${FRONTEND_URL}/en/user`);

      await expect(page.getByText(sourceUser.email)).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText(createdAddress.address)).toBeVisible({ timeout: 15_000 });

      const transferRequests: string[] = [];
      page.on('request', (req) => {
        if (new URL(req.url()).pathname === '/user_api/transfer_address' && req.method() === 'POST') {
          transferRequests.push(req.url());
        }
      });

      await page.getByRole('button', { name: 'Transfer Mailbox' }).first().click();

      const transferDialog = page.getByRole('dialog', { name: 'Transfer Mailbox' });
      await expect(transferDialog).toBeVisible({ timeout: 5_000 });

      // Full long address must be readable without horizontal overflow at 320px
      const addressBadge = transferDialog.getByText(createdAddress.address, { exact: true });
      await expect(addressBadge).toBeVisible();
      const layoutMetrics = await transferDialog.evaluate((dialogEl, addressText) => {
        const dialogRect = dialogEl.getBoundingClientRect();
        const badgeEl = Array.from(dialogEl.querySelectorAll('span'))
          .find((el) => el.textContent?.trim() === addressText);
        const badgeRect = badgeEl?.getBoundingClientRect();
        return {
          dialogScrollWidth: dialogEl.scrollWidth,
          dialogClientWidth: dialogEl.clientWidth,
          dialogRight: dialogRect.right,
          badgeRight: badgeRect?.right ?? 0,
          badgeLeft: badgeRect?.left ?? 0,
          viewportWidth: window.innerWidth,
        };
      }, createdAddress.address);

      expect(layoutMetrics.dialogScrollWidth).toBeLessThanOrEqual(layoutMetrics.dialogClientWidth + 1);
      expect(layoutMetrics.dialogRight).toBeLessThanOrEqual(layoutMetrics.viewportWidth + 1);
      expect(layoutMetrics.badgeRight).toBeLessThanOrEqual(layoutMetrics.dialogRight + 1);
      expect(layoutMetrics.badgeLeft).toBeGreaterThanOrEqual(0);

      // Confirming input via IME compositionend + Enter must NOT trigger transfer
      const targetEmailInput = transferDialog.getByRole('textbox');
      await targetEmailInput.fill(targetUser.email);
      await targetEmailInput.evaluate((el, email) => {
        el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
        el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: email }));
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
      }, targetUser.email);
      await targetEmailInput.press('Enter');
      await page.waitForTimeout(300);
      expect(transferRequests).toHaveLength(0);
      await expect(transferDialog).toBeVisible();

      // Clicking Transfer Address sends exactly one transfer request
      const transferResponsePromise = page.waitForResponse((response) => {
        const url = new URL(response.url());
        return url.pathname === '/user_api/transfer_address'
          && response.request().method() === 'POST';
      });
      await transferDialog.getByRole('button', { name: 'Transfer Mailbox' }).click();
      const transferResponse = await transferResponsePromise;
      expect(transferResponse.ok()).toBe(true);
      await expect(transferDialog).not.toBeVisible({ timeout: 10_000 });
      expect(transferRequests).toHaveLength(1);
    } finally {
      try {
        try {
          if (createdAddress) {
            await deleteAddress(request, createdAddress.jwt);
          }
          if (sourceUserId !== undefined) {
            await request.delete(`${WORKER_URL}/admin/users/${sourceUserId}`);
          }
          if (targetUserId !== undefined) {
            await request.delete(`${WORKER_URL}/admin/users/${targetUserId}`);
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
