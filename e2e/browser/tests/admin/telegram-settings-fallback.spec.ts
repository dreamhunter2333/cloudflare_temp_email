import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test('keeps Telegram Status and Init available when settings fail to load without exposing Save', async ({ page }) => {
  let initCalls = 0;
  let saveCalls = 0;
  const headers = { 'access-control-allow-origin': '*' };

  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'telegram');
  });

  await page.route('**/admin/telegram/settings', async route => {
    if (route.request().method() === 'POST') {
      saveCalls++;
      await route.fulfill({ headers, status: 200, json: { success: true } });
      return;
    }
    await route.fulfill({ headers, status: 500, body: 'Failed to load telegram settings' });
  });

  await page.route('**/admin/telegram/status', async route => {
    await route.fulfill({ headers, status: 200, json: { webhook: 'ok', bot: 'demo_bot' } });
  });

  await page.route('**/admin/telegram/init', async route => {
    initCalls++;
    await route.fulfill({ headers, status: 200, json: { success: true } });
  });

  await page.goto(`${FRONTEND_URL}/en/admin`);

  const statusButton = page.getByRole('button', { name: 'Check Status', exact: true });
  const initButton = page.getByRole('button', { name: 'Init', exact: true });
  await expect(statusButton).toBeVisible();
  await expect(initButton).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toHaveCount(0);

  await statusButton.click();
  await expect(page.locator('pre')).toContainText('demo_bot');

  await initButton.click();
  await expect.poll(() => initCalls).toBe(1);
  expect(saveCalls).toBe(0);
});
