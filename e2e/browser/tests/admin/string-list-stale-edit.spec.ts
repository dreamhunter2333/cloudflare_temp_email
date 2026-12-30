import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test('UiStringList cancels stale edit when delayed save refresh restores list and allows normal edits afterward', async ({ page }) => {
  const headers = { 'access-control-allow-origin': '*' };
  let releaseSave!: () => void;
  const savePending = new Promise<void>(resolve => { releaseSave = resolve; });
  let savedBlockList = ['alpha.example', 'beta.example'];

  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'account_settings');
  });

  await page.route('**/admin/account_settings', async route => {
    if (route.request().method() === 'POST') {
      await savePending;
      await route.fulfill({ headers, status: 200, json: { success: true } });
      return;
    }
    await route.fulfill({
      headers,
      status: 200,
      json: {
        blockList: savedBlockList,
        sendBlockList: [],
        verifiedAddressList: [],
        fromBlockList: [],
        noLimitSendAddressList: [],
        emailRuleSettings: { blockReceiveUnknowAddressEmail: false, emailForwardingList: [] },
      },
    });
  });

  await page.goto(`${FRONTEND_URL}/en/admin`);
  await expect(page.getByText('alpha.example', { exact: true })).toBeVisible();
  await expect(page.getByText('beta.example', { exact: true })).toBeVisible();

  // Trigger a delayed save (which refreshes from server after POST completes)
  const saveButton = page.getByRole('button', { name: 'Save', exact: true });
  await saveButton.click();

  // While save is pending, remove A (alpha.example) and start editing B (beta.example -> beta2.example)
  const firstList = page.locator('div.tw\\:divide-y.tw\\:overflow-hidden.tw\\:rounded-lg').first();
  await firstList.locator('button[aria-label="close"]').first().dispatchEvent('click');
  await expect(firstList.locator('span[title="alpha.example"]')).toHaveCount(0);

  await firstList.locator('button[aria-label="Edit"]').first().dispatchEvent('click');
  const editInput = firstList.locator('input[type="text"]');
  await expect(editInput).toBeVisible();
  await editInput.evaluate((el: HTMLInputElement) => {
    el.value = 'beta2.example';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });

  // Release delayed save -> server refresh restores [alpha.example, beta.example]
  const refreshed = page.waitForResponse(res => (
    new URL(res.url()).pathname === '/admin/account_settings' && res.request().method() === 'GET'
  ));
  releaseSave();
  expect((await refreshed).ok()).toBe(true);

  // Stale editor must close without overwriting alpha.example
  await expect(editInput).toBeHidden();
  await expect(firstList.locator('span[title="alpha.example"]')).toBeVisible();
  await expect(firstList.locator('span[title="beta.example"]')).toBeVisible();
  await expect(firstList.locator('span[title="beta2.example"]')).toHaveCount(0);

  // Normal edits still work afterward: edit beta.example -> beta2.example
  await firstList.locator('button[aria-label="Edit"]').nth(1).click();
  await expect(editInput).toBeVisible();
  await editInput.fill('beta2.example');
  await editInput.press('Enter');

  await expect(firstList.locator('span[title="alpha.example"]')).toBeVisible();
  await expect(firstList.locator('span[title="beta2.example"]')).toBeVisible();
});
