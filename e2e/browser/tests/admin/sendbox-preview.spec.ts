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
    if (mobile) {
      await page.getByTestId('admin-mobile-nav-trigger').click();
    }
    await page.getByRole('button', { name: 'Sent', exact: true }).click();
    if (mobile) await page.getByText(subject, { exact: true }).click();

    const preview = page.locator('strong').filter({ hasText: 'Formatted preview' });
    await expect(preview).toBeVisible();
    await expect(preview).not.toHaveAttribute('onclick', /.*/);

    await page.getByRole('button', { name: 'Change View Original Code' }).click();
    await expect(preview).toHaveCount(0);
    await expect(page.locator('pre')).toContainText('onclick=');
  });
}

test('View SendBox shortcut from mailbox list opens Sent with the selected address filter', async ({ page }) => {
  const mailboxName = 'sender-shortcut@test.example.com';
  const requestedSendboxAddresses: (string | null)[] = [];

  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'account');
  });
  await page.route('**/admin/address?*', route => route.fulfill({
    json: {
      count: 1,
      results: [{
        id: 42,
        name: mailboxName,
        created_at: '2026-01-01 00:00:00',
        updated_at: '2026-01-01 00:00:00',
        mail_count: 1,
        send_count: 2,
      }],
    },
  }));
  await page.route('**/admin/sendbox?*', route => {
    requestedSendboxAddresses.push(new URL(route.request().url()).searchParams.get('address'));
    return route.fulfill({
      json: {
        count: 1,
        results: [{
          id: 99,
          address: mailboxName,
          created_at: '2026-01-01 00:00:00',
          raw: JSON.stringify({ version: 'v2', subject: 'Shortcut sent mail', is_html: false, content: 'Hello' }),
        }],
      },
    });
  });

  await page.goto('/en/admin');
  await expect(page.getByText(mailboxName, { exact: true })).toBeVisible({ timeout: 10_000 });

  await page.getByRole('button', { name: /View SendBox/ }).click();

  await expect.poll(() => requestedSendboxAddresses).toContain(mailboxName);
  await expect(page.getByRole('button', { name: 'Sent', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.sendbox-list-scroll').getByText('Shortcut sent mail', { exact: true })).toBeVisible();
});
