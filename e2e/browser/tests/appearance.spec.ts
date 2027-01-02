import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../fixtures/test-helpers';

test('persists the UTC switch across reloads and viewport changes', async ({ page }) => {
  await page.goto(`${FRONTEND_URL}/en/appearance`);
  const toggle = page.getByRole('switch', { name: 'Use UTC Date' });
  await toggle.click();
  await expect(toggle).toBeChecked();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  await expect(toggle).toBeChecked();
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
});

test('keeps the admin badge visible with a custom site name', async ({ page }) => {
  const title = 'Custom Mail Dashboard';
  await page.route('**/open_api/settings', route => route.fulfill({ json: { title, domains: ['example.com'] } }));
  await page.goto(`${FRONTEND_URL}/en/admin-portal/login`);
  const brand = page.getByRole('button', { name: title, exact: true });
  const badge = brand.getByText('Admin Console', { exact: true });
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    await expect(brand.getByText(title, { exact: true })).toBeVisible();
    await expect(badge).toBeInViewport({ ratio: 1 });
    expect(await badge.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

for (const [locale, light, dark] of [['fr', 'Clair', 'Sombre'], ['it', 'Chiaro', 'Scuro'], ['ru', 'Светлая', 'Тёмная']]) {
  test(`header and appearance use the same theme labels (${locale})`, async ({ page }) => {
    await page.goto(`${FRONTEND_URL}/${locale}/appearance`);
    const shortcut = page.getByTestId('header-theme-trigger');
    for (const label of [light, dark]) {
      await shortcut.click();
      await expect(shortcut).toHaveText(label);
      await expect(page.getByRole('button', { name: label, exact: true, pressed: true })).toBeVisible();
    }
  });
}

test('collapses status and language before desktop navigation labels', async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({
    json: { domains: ['example.test'], disableAdminPasswordCheck: true, statusUrl: 'https://status.example.test' },
  }));
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto(`${FRONTEND_URL}/en/login`);
  const header = page.locator('.header-extra');
  const status = header.getByRole('link', { name: 'Status' });
  const language = header.getByRole('combobox', { name: 'English' });
  await expect(status).toBeVisible();
  await expect(status.getByText('Status')).toBeHidden();
  await expect(language.getByText('English')).toBeHidden();
  for (const label of ['Mailbox', 'User Center', 'Admin Console']) {
    await expect(header.getByRole('navigation').getByText(label, { exact: true })).toBeInViewport({ ratio: 1 });
  }
  await language.click();
  await expect(header.getByRole('option', { name: 'English' }).getByText('English')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(status.getByText('Status')).toBeVisible();
  await expect(language.getByText('English')).toBeVisible();
});

test('keeps the selected theme when header labels and appearance controls collapse', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${FRONTEND_URL}/en/appearance`);
  const header = page.locator('.header-extra');
  const appearance = header.getByRole('button', { name: 'Appearance' });
  const modes = page.getByRole('group', { name: 'Theme Mode' });
  await expect(appearance.getByText('Appearance')).toBeVisible();
  const shortcut = header.getByTestId('header-theme-trigger');
  await expect(shortcut).toHaveText('Auto');
  await modes.getByRole('button', { name: 'Light' }).click();
  await expect(shortcut).toHaveText('Light');
  await shortcut.click();
  await expect(shortcut).toHaveText('Dark');
  await expect(shortcut).toHaveAccessibleName('Theme: Dark');

  await page.setViewportSize({ width: 768, height: 800 });
  await expect(header.getByRole('navigation')).toBeVisible();
  await expect(appearance).toBeInViewport();
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(appearance).toHaveCount(0);
  await shortcut.click();
  await expect(shortcut).toHaveAccessibleName('Theme: Auto');
  await shortcut.click();
  await expect(shortcut).toHaveAccessibleName('Theme: Light');
  await page.goto(`${FRONTEND_URL}/en/support`);
  await header.getByRole('button', { name: 'Menu' }).click();
  await page.getByRole('button', { name: 'Appearance', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/appearance$/);
  const theme = page.getByRole('combobox', { name: 'Theme Mode' });
  await expect(theme).toHaveText('Light');
  await expect(theme.locator('.lucide-sun')).toBeVisible();
  await theme.click();
  await expect(page.getByRole('option', { name: 'Dark' }).locator('.lucide-moon')).toBeVisible();
  await page.getByRole('option', { name: 'Dark' }).click();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(modes.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true');
  await expect(appearance.getByText('Appearance')).toBeVisible();
});
