import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

import { FRONTEND_URL } from '../../fixtures/test-helpers';

const installLocaleInitScript = async (page: Page, locales: string[], preferredLocale: string | null = null) => {
  await page.addInitScript(
    ({ locales: initialLocales, preferredLocale: initialPreferredLocale }: { locales: string[]; preferredLocale: string | null }) => {
      const localeInitStorageKey = '__localeInitDone';
      if (!window.sessionStorage.getItem(localeInitStorageKey)) {
        window.localStorage.removeItem('preferredLocale');
        if (initialPreferredLocale) {
          window.localStorage.setItem('preferredLocale', initialPreferredLocale);
        }
        window.sessionStorage.setItem(localeInitStorageKey, '1');
      }

      Object.defineProperty(window.navigator, 'language', {
        configurable: true,
        get: () => initialLocales[0],
      });
      Object.defineProperty(window.navigator, 'languages', {
        configurable: true,
        get: () => initialLocales,
      });
    },
    { locales, preferredLocale },
  );
};

const selectLanguage = async (page: Page, selectTrigger: Locator, optionLabel: string) => {
  await selectTrigger.click();
  const dropdown = page.locator('.header-locale-dropdown');
  const options = dropdown.getByRole('option');
  await expect(options.nth(0)).toHaveText('简体中文');
  await expect(options.nth(1)).toHaveText('English');
  const option = dropdown.getByRole('option', { name: optionLabel, exact: true });
  await option.scrollIntoViewIfNeeded();
  await expect(option).toBeInViewport({ ratio: 1 });
  await option.click();
};

test.describe('Locale switching', () => {
  test('keeps default route in Chinese while persisting browser language preference', async ({ page }) => {
    await installLocaleInitScript(page, ['es-ES', 'en-US']);

    await page.goto(`${FRONTEND_URL}/`);

    await expect(page).toHaveURL(`${FRONTEND_URL}/login`);
    await expect.poll(() => page.evaluate(() => window.localStorage.getItem('preferredLocale'))).toBe('es');
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe('zh');
  });

  test('mobile drawer switch updates locale route and persisted preference', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 844 });
    await installLocaleInitScript(page, ['zh-CN']);

    await page.goto(`${FRONTEND_URL}/`);

    await page.getByRole('button', { name: /菜单|Menu/i }).click();

    const drawerLocaleDropdown = page.locator('.n-drawer').getByRole('combobox', { name: /中文|English|Español|Português|日本語|Deutsch/ }).first();
    await selectLanguage(page, drawerLocaleDropdown, 'Deutsch');

    await expect(page).toHaveURL(`${FRONTEND_URL}/de/login`);
    await expect.poll(() => page.evaluate(() => window.localStorage.getItem('preferredLocale'))).toBe('de');
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe('de');
  });

  test('keeps both ends of the mobile language list reachable with all navigation entries', async ({ page }) => {
    await page.route('**/open_api/settings', route => route.fulfill({
      json: { domains: ['example.test'], disableAdminPasswordCheck: true, showGithub: true, statusUrl: 'https://status.example.test' },
    }));
    for (const [width, height] of [[392, 795], [320, 568]]) {
      await page.setViewportSize({ width, height });
      await page.goto(`${FRONTEND_URL}/en/login`);
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      const drawer = page.locator('.n-drawer');
      await expect(drawer.getByRole('link', { name: 'Status' })).toBeVisible();
      await drawer.getByRole('combobox', { name: 'English' }).click();
      const list = drawer.getByRole('listbox');
      await expect(list).toBeInViewport({ ratio: 1 });
      await expect(list.getByRole('option', { name: '简体中文' })).toBeInViewport({ ratio: 1 });
      await list.getByRole('option', { name: 'Tiếng Việt' }).click();
      await expect(page).toHaveURL(`${FRONTEND_URL}/vi/login`);
    }
  });

  test('matches a Taiwanese browser preference and switches to each new locale', async ({ page }) => {
    await installLocaleInitScript(page, ['zh-TW']);
    await page.goto(`${FRONTEND_URL}/`);
    await expect.poll(() => page.evaluate(() => window.localStorage.getItem('preferredLocale'))).toBe('zh-Hant');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh');

    await page.goto(`${FRONTEND_URL}/en/`);
    let current = 'English';
    for (const [code, label] of [['zh-Hant', '繁體中文'], ['fr', 'Français'], ['ru', 'Русский'], ['it', 'Italiano']]) {
      await selectLanguage(page, page.getByRole('combobox', { name: current, exact: true }), label);
      await expect(page).toHaveURL(`${FRONTEND_URL}/${code}/login`);
      await expect(page.locator('html')).toHaveAttribute('lang', code);
      current = label;
    }
  });

  test('keeps Vietnamese when opening the user center from the header menu', async ({ page }) => {
    await page.goto(`${FRONTEND_URL}/en/`);
    const header = page.locator('.header-extra');
    await selectLanguage(page, header.getByRole('combobox', { name: 'English', exact: true }), 'Tiếng Việt');
    await expect(page).toHaveURL(`${FRONTEND_URL}/vi/login`);

    await header.getByRole('button', { name: 'Trung tâm người dùng', exact: true }).click();
    await expect(page).toHaveURL(`${FRONTEND_URL}/vi/user/login`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    await expect(page.getByRole('button', { name: 'Đăng nhập', exact: true })).toBeVisible();
  });

  for (const { name, width } of [{ name: 'desktop', width: 1440 }, { name: 'mobile', width: 390 }]) {
    test(`can switch languages on ${name} without dismissing the announcement`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.route('**/open_api/settings', route => route.fulfill({
        json: { domains: ['example.test'], announcement: 'Site announcement<br>'.repeat(9) },
      }));
      await page.goto(`${FRONTEND_URL}/en/`);
      const announcement = page.getByTestId('site-announcement').filter({ hasText: 'Site announcement' });
      await expect(announcement).toBeVisible();

      if (name === 'mobile') await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await selectLanguage(page, page.getByRole('combobox', { name: 'English', exact: true }), '简体中文');
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
      await expect(announcement).toBeVisible();
    });

    test(`switches between English and Arabic using the visible ${name} language menu`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`${FRONTEND_URL}/en/`);
      const html = page.locator('html');
      await expect(html).toHaveAttribute('dir', 'ltr');

      if (name === 'mobile') await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await selectLanguage(page, page.getByRole('combobox', { name: 'English', exact: true }), 'العربية');
      await expect(page).toHaveURL(`${FRONTEND_URL}/ar/login`);
      await expect(html).toHaveAttribute('dir', 'rtl');

      if (name === 'mobile') await page.getByRole('button', { name: 'القائمة', exact: true }).click();
      await selectLanguage(page, page.getByRole('combobox', { name: 'العربية', exact: true }), 'English');
      await expect(page).toHaveURL(`${FRONTEND_URL}/en/login`);
      await expect(html).toHaveAttribute('dir', 'ltr');
      await expect.poll(() => page.evaluate(() => window.localStorage.getItem('preferredLocale'))).toBe('en');
    });
  }

  test('waits for a delayed locale chunk before first paint on /ja/', async ({ page }) => {
    let delayedRequests = 0;
    await page.route(/(?:locales\/source\/ja(?:\.ts)?|\/assets\/ja-[^/]+\.js)(?:\?.*)?$/, async (route) => {
      delayedRequests += 1;
      await new Promise((resolve) => setTimeout(resolve, 400));
      await route.continue();
    });

    await page.addInitScript(() => {
      (window as unknown as { __sawChineseFallback?: boolean }).__sawChineseFallback = false;
      const checkText = () => {
        const text = document.getElementById('app')?.textContent || '';
        if (text.includes('管理后台') || text.includes('外观设置')) {
          (window as unknown as { __sawChineseFallback?: boolean }).__sawChineseFallback = true;
        }
      };
      const observer = new MutationObserver(checkText);
      const startObserving = () => {
        const root = document.getElementById('app');
        if (root) {
          checkText();
          observer.observe(root, { childList: true, subtree: true, characterData: true });
        } else {
          requestAnimationFrame(startObserving);
        }
      };
      startObserving();
    });

    await page.goto(`${FRONTEND_URL}/ja/`);

    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.locator('.header-extra').getByTestId('header-user-login-button')).toBeVisible();
    expect(delayedRequests).toBeGreaterThan(0);
    const sawChineseFallback = await page.evaluate(
      () => (window as unknown as { __sawChineseFallback?: boolean }).__sawChineseFallback,
    );
    expect(sawChineseFallback).toBe(false);
  });

  test('falls back to English when a lazy locale chunk fails to load', async ({ page }) => {
    let failedRequests = 0;
    await page.route(/(?:locales\/source\/fr(?:\.ts)?|\/assets\/fr-[^/]+\.js)(?:\?.*)?$/, async (route) => {
      failedRequests += 1;
      await route.abort();
    });

    await page.addInitScript(() => {
      window.sessionStorage.setItem('assetRetry', String(Date.now()));
    });

    await page.goto(`${FRONTEND_URL}/fr/`);

    await expect.poll(() => failedRequests).toBeGreaterThan(0);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.header-extra').getByTestId('header-user-login-button')).toContainText('Login');
  });

  for (const { name, path } of [
    { name: 'plain /de/', path: '/de/' },
    { name: 'JWT redirect /de/?jwt=local-fake', path: '/de/?jwt=local-fake' },
    { name: 'canonical locale redirect /DE/', path: '/DE/' },
  ]) {
    test(`falls back to English on ${name} when initial locale chunk stays pending past timeout`, async ({ page }) => {
      let pendingRequests = 0;
      let firstRequestAt = 0;
      let releasePending: (() => void) | null = null;
      const pendingPromise = new Promise<void>((resolve) => {
        releasePending = resolve;
      });

      await page.route(/(?:locales\/source\/de(?:\.ts)?|\/assets\/de-[^/]+\.js)(?:\?.*)?$/, async (route) => {
        pendingRequests += 1;
        if (!firstRequestAt) firstRequestAt = Date.now();
        await pendingPromise;
        await route.abort().catch(() => {});
      });

      try {
        await page.goto(`${FRONTEND_URL}${path}`, { waitUntil: 'domcontentloaded' });

        await expect.poll(() => pendingRequests).toBeGreaterThan(0);
        await expect(page).toHaveURL(`${FRONTEND_URL}/de/login`, { timeout: 5_500 });
        await expect(page.locator('html')).toHaveAttribute('lang', 'en', { timeout: 5_500 });
        const userLoginButton = page.locator('.header-extra').getByTestId('header-user-login-button');
        await expect(userLoginButton).toBeVisible({ timeout: 5_500 });
        expect(Date.now() - firstRequestAt).toBeLessThan(5_500);
        await userLoginButton.click();
        await expect(page).toHaveURL(`${FRONTEND_URL}/en/user/login`, { timeout: 10_000 });
        await expect(page.getByTestId('user-login-page').getByRole('button', { name: 'Login', exact: true })).toBeVisible({ timeout: 10_000 });
      } finally {
        releasePending?.();
      }
    });
  }

  test('renders signed-in User Center after OAuth2 callback while default German locale stays pending', async ({ page }) => {
    let pendingRequests = 0;
    let releasePending: (() => void) | null = null;
    const pendingPromise = new Promise<void>((resolve) => {
      releasePending = resolve;
    });

    await page.route(`${FRONTEND_URL}/user/oauth2/callback*`, async (route) => {
      const response = await route.fetch();
      const html = (await response.text()).replace(
        '<script id="app-config" type="application/json">{}</script>',
        '<script id="app-config" type="application/json">{"DEFAULT_LANG":"de"}</script>',
      );
      await route.fulfill({ response, body: html });
    });

    await page.route(/(?:locales\/source\/de(?:\.ts)?|\/assets\/de-[^/]+\.js)(?:\?.*)?$/, async (route) => {
      pendingRequests += 1;
      await pendingPromise;
      await route.abort().catch(() => {});
    });

    await page.route('**/user_api/oauth2/callback', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ jwt: 'mock-oauth2-jwt' }),
      });
    });

    await page.route('**/user_api/settings', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user_id: 1,
          user_email: 'oauth2-pending-de@example.com',
          is_admin: false,
        }),
      });
    });

    await page.route('**/user_api/bind_address*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ results: [], count: 0 }),
      });
    });

    await page.addInitScript(() => {
      window.sessionStorage.setItem('userOauth2SessionState', 'oauth2-test-state');
      window.sessionStorage.setItem('userOauth2SessionClientID', 'oauth2-test-client');
    });

    try {
      await page.goto(`${FRONTEND_URL}/user/oauth2/callback?state=oauth2-test-state&code=oauth2-test-code`, {
        waitUntil: 'domcontentloaded',
      });

      await expect.poll(() => pendingRequests).toBeGreaterThan(0);
      await expect(page).toHaveURL(`${FRONTEND_URL}/`, { timeout: 10_000 });
      await expect(page.locator('html')).toHaveAttribute('lang', 'en', { timeout: 10_000 });
      const userMenuTrigger = page.getByTestId('header-user-menu-trigger');
      await expect(userMenuTrigger).toBeVisible({ timeout: 10_000 });
      await userMenuTrigger.click();
      await expect(page.getByTestId('header-user-menu')).toContainText('oauth2-pending-de@example.com');
    } finally {
      releasePending?.();
    }
  });
});
