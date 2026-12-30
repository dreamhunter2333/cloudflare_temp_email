import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test('subdomain overrides survive resizing and can be cleared from the dropdown', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('adminTab', 'account_settings'));
  await page.route('**/admin/account_settings', route => route.fulfill({ json: {} }));
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(`${FRONTEND_URL}/en/admin-portal`);
  const label = 'Allow Subdomain Suffix Match When Creating Address';
  const modes = page.getByRole('radiogroup', { name: label });
  await modes.getByRole('radio', { name: 'Force Enable' }).check();

  await page.setViewportSize({ width: 320, height: 740 });
  const picker = page.getByRole('combobox', { name: label });
  await expect(picker).toHaveText('Force Enable');
  await picker.click();
  await page.getByRole('option', { name: 'Follow Environment Variable' }).click();
  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(modes.getByRole('radio', { name: 'Follow Environment Variable' })).toBeChecked();
  const saved = page.waitForRequest(req => req.method() === 'POST' && req.url().endsWith('/admin/account_settings'));
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  expect((await saved).postDataJSON().addressCreationSettings.enableSubdomainMatch).toBeNull();
});

test('admin sidebar toggle stays in place while scrolling the menu', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 460 });
  await page.goto(`${FRONTEND_URL}/en/admin-portal`);
  const sidebar = page.locator('main aside');
  const toggle = sidebar.getByRole('button', { name: /sidebar/i });
  const items = sidebar.locator('nav button');
  await expect(items.first()).toBeInViewport();
  await expect(items.last()).not.toBeInViewport();
  const top = (await toggle.boundingBox())!.y;
  await sidebar.hover();
  await page.mouse.wheel(0, 1500);
  await expect(items.last()).toBeInViewport({ ratio: 1 });
  await page.mouse.wheel(0, 250);
  await expect(toggle).toBeInViewport({ ratio: 1 });
  expect((await toggle.boundingBox())!.y).toBe(top);
  await toggle.click();
  await expect(toggle).toHaveAccessibleName('Expand sidebar');
});

test('admin sidebar stays aligned and the mail filter fits next to five-digit pagination', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 740 });
  await page.addInitScript(() => sessionStorage.setItem('adminTab', 'mails'));
  await page.route('**/admin/mails?*', route => route.fulfill({ json: { results: [], count: 397960 } }));
  await page.goto(`${FRONTEND_URL}/zh/admin-portal`);
  await expect(page.getByText('19898', { exact: true })).toBeVisible();
  const filter = await page.getByPlaceholder('过滤当前页').boundingBox();
  const refresh = await page.getByRole('switch', { name: '自动刷新' }).boundingBox();
  expect(Math.abs(filter!.y - refresh!.y)).toBeLessThan(4);

  const sidebar = page.locator('main aside');
  for (const menu of ['全局邮箱设置', '创建邮箱']) {
    await sidebar.getByRole('button', { name: menu, exact: true }).click();
    await expect(sidebar.getByRole('button', { name: menu, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await sidebar.boundingBox())!.y).toBe((await page.locator('.admin-content').boundingBox())!.y);
    await sidebar.getByRole('button', { name: /sidebar/i }).click();
  }
});
