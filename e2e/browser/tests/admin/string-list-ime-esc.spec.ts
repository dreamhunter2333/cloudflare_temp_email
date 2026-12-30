import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test('UiStringList lets IME handle Escape during composition and cancels normally outside composition', async ({ page }) => {
  const headers = { 'access-control-allow-origin': '*' };
  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'user_settings');
  });
  await page.route('**/admin/user_settings', async route => {
    await route.fulfill({
      headers,
      status: 200,
      json: {
        enable: true,
        enableMailVerify: false,
        verifyMailSender: '',
        fallbackEmailSenders: [],
        enableMailAllowList: true,
        mailAllowList: ['existing.example.com'],
        maxAddressCount: 5,
        enableEmailCheckRegex: false,
        emailCheckRegex: '',
      },
    });
  });

  await page.goto(`${FRONTEND_URL}/en/admin`);
  await expect(page.getByText('existing.example.com', { exact: true })).toBeVisible();

  // 1. Add mode: IME Escape preserves draft and keeps input open; normal Escape cancels
  const addButton = page.locator('button:has(svg.lucide-plus)').last();
  await addButton.click();
  const addInput = page.locator('input[type="text"]').last();
  await expect(addInput).toBeFocused();
  await addInput.fill('zhong');

  const addNotPrevented = await addInput.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new Event('compositionstart'));
    return el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
  });
  expect(addNotPrevented).toBe(true);
  await expect(addInput).toBeVisible();
  await expect(addInput).toHaveValue('zhong');

  await addInput.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new Event('compositionend'));
  });
  await addInput.press('Escape');
  await expect(addInput).toBeHidden();

  // 2. Edit mode: IME Escape preserves draft and keeps input open; normal Escape cancels and keeps original item
  await page.getByRole('button', { name: 'Edit', exact: true }).first().click();
  const editInput = page.locator('input[type="text"]').last();
  await expect(editInput).toBeFocused();
  await editInput.fill('xin');

  const editNotPrevented = await editInput.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new Event('compositionstart'));
    return el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
  });
  expect(editNotPrevented).toBe(true);
  await expect(editInput).toBeVisible();
  await expect(editInput).toHaveValue('xin');

  await editInput.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new Event('compositionend'));
  });
  await editInput.press('Escape');
  await expect(editInput).toBeHidden();
  await expect(page.getByText('existing.example.com', { exact: true })).toBeVisible();
});
