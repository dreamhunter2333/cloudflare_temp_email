import { expect, test } from '@playwright/test';

test('redirects the localized legacy login page', async ({ page }) => {
  await page.goto('/en/admin/login');
  await expect(page).toHaveURL('/en/admin-portal/login');
  await expect(page.getByTestId('admin-login-page')).toBeVisible();
});

test('serves the admin portal and keeps admin API requests authenticated', async ({ page, request }) => {
  expect((await request.get('/admin/address?limit=1&offset=0')).status()).toBe(401);
  const init = await request.post('/admin/db_initialize', { headers: { 'x-admin-auth': 'e2e-admin-pass' } });
  await expect(init).toBeOK();

  await page.goto('/admin');
  const login = page.getByTestId('admin-login-page');
  await expect(login).toBeVisible();
  await expect(page).toHaveURL('/admin-portal/login');
  await page.reload();
  await login.locator('input[type=password]').fill('e2e-admin-pass');
  const addresses = page.waitForResponse(response => response.url().includes('/admin/address?'));
  await login.locator('button[type=submit]').click();
  expect((await addresses).status()).toBe(200);
  await expect(page).toHaveURL('/admin-portal');
  await page.reload();
  await expect(page.getByText('快速设置', { exact: true })).toBeVisible();

  await page.goto('/en/admin?test=1#tab');
  await expect(page).toHaveURL('/en/admin-portal?test=1#tab');
});
