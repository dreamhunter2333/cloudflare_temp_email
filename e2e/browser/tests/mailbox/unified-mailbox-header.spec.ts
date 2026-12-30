import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test.describe('Unified Mailbox & User Header', () => {
  test('hides right-side user login button when backend disables user system and places Admin on the right', async ({ page }) => {
    await page.route('**/open_api/settings', route => route.fulfill({
      json: {
        domains: ['example.test'],
        disableUserSystem: true,
        disableAdminPasswordCheck: true,
        statusUrl: 'https://status.example.test',
      },
    }));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${FRONTEND_URL}/en/login`);

    const header = page.locator('header');
    await expect(header.getByRole('navigation')).toHaveCount(0);
    await expect(header.getByTestId('header-user-login-button')).toHaveCount(0);
    await expect(header.getByTestId('header-user-menu-trigger')).toHaveCount(0);

    const adminBtn = header.getByTestId('header-admin-button');
    const statusLink = header.getByRole('link', { name: 'Status' });
    await expect(adminBtn).toBeVisible();
    await expect(statusLink).toBeVisible();

    const adminBox = await adminBtn.boundingBox();
    const statusBox = await statusLink.boundingBox();
    expect(adminBox).not.toBeNull();
    expect(statusBox).not.toBeNull();
    // Admin button sits in the right-side utility group next to Status
    expect(adminBox!.x).toBeGreaterThan(640);
    expect(Math.abs((adminBox!.x + adminBox!.width) - statusBox!.x)).toBeLessThan(60);
  });

  test('merges All Mailboxes and single mailbox views with modern placement-aware tabs and right-side user menu', async ({ page }) => {
    await page.route('**/open_api/settings', route => route.fulfill({
      json: { domains: ['example.test'], enableSendMail: true },
    }));
    await page.route('**/user_api/open_settings', route => route.fulfill({ json: { enable: true } }));
    await page.route('**/user_api/settings', route => route.fulfill({
      json: { user_id: 1, user_email: 'alice@example.test', is_admin: false, user_role: { role: 'vip' } },
    }));
    await page.route('**/user_api/bind_address*', route => route.fulfill({
      json: { results: [{ id: 1, name: 'alice@example.test' }], count: 1 },
    }));
    await page.route('**/user_api/mails*', route => route.fulfill({ json: { results: [], count: 0 } }));
    await page.route('**/api/settings', route => route.fulfill({ json: { address: 'alice@example.test' } }));
    await page.route('**/api/mails*', route => route.fulfill({ json: { results: [], count: 0 } }));

    await page.addInitScript(() => {
      localStorage.setItem('userJwt', 'mock-user-jwt');
      localStorage.setItem('jwt', 'mock-address-jwt');
      localStorage.setItem('globalTabplacement', 'left');
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${FRONTEND_URL}/en/`);

    // Left vertical tablist from globalTabplacement='left'
    const tablist = page.getByRole('tablist');
    await expect(tablist).toHaveAttribute('aria-orientation', 'vertical');
    await expect(page.getByRole('tab', { name: 'Mailbox Settings', exact: true })).toBeVisible();

    // Switch to "All Mailboxes" scope via modern AddressSelect
    await page.getByTestId('address-scope-trigger').click();
    await page.getByTestId('address-scope-all').click();
    await expect(page.getByRole('tab', { name: 'Mailbox Settings', exact: true })).toHaveCount(0);
    await expect(page.getByRole('tab', { name: 'Inbox', exact: true })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'User Settings', exact: true })).toBeVisible();

    // Open top-right User Menu -> switches inline to User Settings view (no modal/drawer)
    await page.getByTestId('header-user-menu-trigger').click();
    await expect(page.getByTestId('header-user-menu')).toContainText('alice@example.test');
    await page.getByTestId('user-menu-settings').click();
    await expect(page.getByRole('tab', { name: 'User Settings', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('button', { name: 'Create Passkey' })).toBeVisible();
  });
});
