import { expect, test } from '@playwright/test';

const subject = 'Formatted sent mail';
const content = '<strong onclick="">Formatted preview</strong>';

for (const mobile of [false, true]) {
  test(`sanitizes the admin sent mail preview on ${mobile ? 'mobile' : 'desktop'}`, async ({ page }) => {
    if (mobile) await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'mails');
    });
    const mail = mobile
      ? { subject, content: [{ type: 'text/html', value: content }] }
      : { version: 'v2', subject, is_html: true, content };
    await page.route('**/admin/sendbox?*', route => route.fulfill({
      json: { count: 1, results: [{ id: 1, created_at: '2026-01-01 00:00:00', raw: JSON.stringify(mail) }] },
    }));

    await page.goto('/en/admin');
    await page.locator('.n-tabs-tab').getByText('Sent', { exact: true }).click();
    if (mobile) await page.getByText(subject, { exact: true }).click();

    const preview = page.locator('strong').filter({ hasText: 'Formatted preview' });
    await expect(preview).toBeVisible();
    await expect(preview).not.toHaveAttribute('onclick', /.*/);

    await page.getByRole('button', { name: 'Change View Original Code' }).click();
    await expect(preview).toHaveCount(0);
    await expect(page.locator('pre')).toContainText('onclick=');
  });
}
