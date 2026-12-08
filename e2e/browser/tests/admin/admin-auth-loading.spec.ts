import { expect, test } from '@playwright/test';

import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const testWindow = window as Window & { __adminPasswordRendered?: boolean };
    testWindow.__adminPasswordRendered = false;

    const detectAdminPassword = () => {
      const textNodes = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
      while (textNodes.nextNode()) {
        if (textNodes.currentNode.textContent?.trim() === '管理员密码') {
          testWindow.__adminPasswordRendered = true;
          return;
        }
      }
    };

    new MutationObserver(detectAdminPassword).observe(document, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
});

test('waits for access settings before showing the Admin password dialog', async ({ page }) => {
  let releaseSettings!: () => void;
  const settingsPending = new Promise<void>((resolve) => {
    releaseSettings = resolve;
  });
  let markSettingsRequested!: () => void;
  const settingsRequested = new Promise<void>((resolve) => {
    markSettingsRequested = resolve;
  });

  await page.route('**/open_api/settings', async (route) => {
    markSettingsRequested();
    await settingsPending;
    await route.continue();
  });

  await page.goto(`${FRONTEND_URL}/zh/admin`);
  await settingsRequested;

  try {
    await expect(page.getByText('管理员密码', { exact: true })).toHaveCount(0);
  } finally {
    releaseSettings();
  }

  await expect(page.getByText('快速设置', { exact: true })).toBeVisible();
  await expect(page.getByText('管理员密码', { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => (
    window as Window & { __adminPasswordRendered?: boolean }
  ).__adminPasswordRendered)).toBe(false);
});

for (const isAdmin of [true, false]) {
  test(`waits for the user role on Admin reload (${isAdmin ? 'admin' : 'non-admin'})`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('userJwt', 'test-user-token');
    });
    const publicSettings = Promise.withResolvers<void>();
    const userSettings = Promise.withResolvers<void>();

    await page.route('**/open_api/settings', async (route) => {
      await publicSettings.promise;
      await route.fulfill({ json: { domains: ['test.example.com'], disableAdminPasswordCheck: false } });
    });
    await page.route('**/user_api/settings', async (route) => {
      await userSettings.promise;
      await route.fulfill({ json: { user_id: 1, is_admin: isAdmin, access_token: 'test-access-token' } });
    });
    await page.route(/\/admin\/address\?/, route => route.fulfill({ json: { results: [], count: 0 } }));

    const roleRequest = page.waitForRequest('**/user_api/settings');
    const password = page.getByText('管理员密码', { exact: true });
    try {
      await page.goto(`${FRONTEND_URL}/zh/admin`);
      await expect(page.getByRole('heading', { level: 3 })).toBeVisible();
      publicSettings.resolve();
      expect((await roleRequest).headers()['x-user-token']).toBe('test-user-token');
      await page.evaluate(() => new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }));
      await expect(password).toHaveCount(0);
    } finally {
      publicSettings.resolve();
      userSettings.resolve();
    }

    if (isAdmin) {
      await expect(page.getByText('快速设置', { exact: true })).toBeVisible();
      expect(await page.evaluate(() => (
        window as Window & { __adminPasswordRendered?: boolean }
      ).__adminPasswordRendered)).toBe(false);
    } else {
      await expect(password).toBeVisible();
    }
  });
}
