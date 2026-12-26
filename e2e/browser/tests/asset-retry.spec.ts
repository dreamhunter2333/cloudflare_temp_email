import { expect, test, type Page, type Route } from '@playwright/test';

const entry = /\/(?:src\/main\.ts|assets\/index-[\w-]+\.js)$/;
const userChunk = /\/(?:src\/views\/User\.vue|assets\/User-[\w-]+\.js)$/;
const frenchLocale = /\/(?:src\/i18n\/locales\/source\/fr\.ts|assets\/fr-[\w-]+\.js)$/;
const arabicFont = (weight: number) => new RegExp(`/(?:noto-sans-arabic/${weight}|assets/${weight}-[\\w-]+)\\.css(?:\\?.*)?$`);
const ready = { contentType: 'application/javascript', body: "document.querySelector('#app').textContent = 'Ready'" };

test.beforeEach(async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/**', route => route.abort());
});

test('recovers from a missing entry without losing the current URL', async ({ page }) => {
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests === 1 ? { status: 404 } : ready));
  await page.goto('/en/admin?test=1#tab');
  await expect(page.locator('#app')).toHaveText('Ready');
  await expect(page).toHaveURL(/\/en\/admin\?test=1#tab$/);
  expect(requests).toBe(2);
});

async function failUserChunk(route: Route) {
  if (route.request().url().endsWith('.js')) return route.fulfill({ status: 404 });
  // Vite dev does not emit the production preload event.
  return route.fulfill({
    contentType: 'application/javascript',
    body: `
      const error = new Error('missing user chunk');
      window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload: error }));
      throw error;
    `,
  });
}

for (const action of ['click', 'repeat click', 'back']) {
  test(`retries a failed lazy navigation to User Center after ${action}`, async ({ page }) => {
    await page.route('**/open_api/settings', route => route.fulfill({ json: { domains: ['example.test'] } }));
    await page.route('**/user_api/open_settings', route => route.fulfill({ json: {} }));
    const release = Promise.withResolvers<void>();
    await page.route(userChunk, async route => {
      await release.promise;
      await failUserChunk(route);
    });
    await page.route('**/en/user', async route => {
      await page.unroute(userChunk);
      await route.continue();
    });
    if (action === 'back') {
      // Seed a same-document history entry without preloading the User Center module.
      await page.addInitScript(() => {
        if (location.pathname !== '/en/login') return;
        history.replaceState({ position: 0, current: '/en/user' }, '', '/en/user');
        history.pushState({ position: 1, current: '/en/login' }, '', '/en/login');
      });
    }
    await page.goto('/en/login');
    await expect(page.getByTestId('login-form')).toBeVisible();
    const userCenter = page.locator('header').getByRole('button', { name: 'User Center', exact: true });
    const requested = page.waitForRequest(userChunk);
    if (action === 'back') await page.goBack();
    else await userCenter.click();
    await requested;
    if (action === 'repeat click') await userCenter.click();
    release.resolve();
    await expect(page).toHaveURL('/en/user/login', { timeout: 10_000 });
    await expect(page.getByTestId('user-login-page')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('assetRetry')!).attempt)).toBe(1);
  });
}

for (const destination of ['current mailbox', 'another language']) {
  test(`ignores a late lazy route failure after choosing ${destination}`, async ({ page }) => {
    await page.clock.install();
    await page.route('**/open_api/settings', route => route.fulfill({ json: { domains: ['example.test'] } }));
    const release = Promise.withResolvers<void>();
    await page.route(userChunk, async route => {
      await release.promise;
      await failUserChunk(route);
    });
    await page.route('**/api/settings', route => route.fulfill({ json: { address: 'test@example.test' } }));
    await page.route('**/api/mails?*', route => route.fulfill({ json: { results: [], count: 0 } }));
    await page.goto('/en/?jwt=test');
    await expect(page).toHaveURL('/en/');
    const requested = page.waitForRequest(userChunk);
    const header = page.locator('header');
    await header.getByRole('button', { name: 'User Center', exact: true }).click();
    await requested;
    if (destination === 'current mailbox') {
      await header.getByRole('button', { name: 'Mailbox', exact: true }).click();
    } else {
      await header.getByRole('button', { name: 'English', exact: true }).click();
      await page.locator('.header-locale-dropdown').getByText('简体中文', { exact: true }).click();
      await expect(page).toHaveURL('/');
    }
    const failed = page.waitForEvent('console', message =>
      message.type() === 'error' && /missing user chunk|dynamically imported module/i.test(message.text()));
    release.resolve();
    await failed;
    await page.clock.fastForward(10_000);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(destination === 'current mailbox' ? '/en/' : '/');
    expect(await page.evaluate(() => sessionStorage.getItem('assetRetry'))).toBeNull();
  });
}

test('cancels a pending route retry while the next language is still loading', async ({ page }) => {
  await page.clock.install();
  await page.route('**/open_api/settings', route => route.fulfill({ json: { domains: ['example.test'] } }));
  await page.route(userChunk, failUserChunk);
  const loading = Promise.withResolvers<Route>();
  await page.route(frenchLocale, route => loading.resolve(route));
  await page.goto('/en/login');
  const failed = page.waitForEvent('console', message =>
    message.type() === 'error' && /missing user chunk|dynamically imported module/i.test(message.text()));
  await page.locator('header').getByRole('button', { name: 'User Center', exact: true }).click();
  await failed;
  await page.locator('header').getByRole('button', { name: 'English', exact: true }).click();
  await page.locator('.header-locale-dropdown').getByText('Français', { exact: true }).click();
  const pending = await loading.promise;
  await page.clock.fastForward(10_000);
  await pending.continue();
  await expect(page).toHaveURL('/fr/login');
  expect(await page.evaluate(() => sessionStorage.getItem('assetRetry'))).toBeNull();
});

test('retries the entry stylesheet with a fresh URL on each visit without reloading the page', async ({ page }) => {
  let scripts = 0;
  const styles: string[] = [];
  await page.route(entry, route => {
    scripts++;
    return route.fulfill(ready);
  });
  await page.route('**/assets/index-test.css*', route => {
    const url = new URL(route.request().url());
    styles.push(url.href);
    if (!url.searchParams.has('retry')) return route.fulfill({ status: 404 });
    return route.fulfill({ contentType: 'text/css', body: '#app { color: rgb(1, 2, 3) }' });
  });
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    await expect(page.addStyleTag({ url: '/assets/index-test.css' })).rejects.toThrow();
    await page.evaluate(() => window.dispatchEvent(new Event('app:routeReady')));
    await expect(page.locator('#app')).toHaveCSS('color', 'rgb(1, 2, 3)');
  }
  expect(styles).toHaveLength(4);
  expect(styles[3]).not.toBe(styles[1]);
  expect(scripts).toBe(2);
});

test('stops after three entry stylesheet retries and ignores unrelated stylesheets', async ({ page }) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
  await page.route(entry, route => route.fulfill(ready));
  let requests = 0;
  await page.route(/\/assets\/(?:400-test|index-test|index-external)\.css/, route => {
    requests++;
    return route.fulfill({ status: 404 });
  });
  await page.goto('/');
  const start = await page.evaluate(() => Date.now());
  for (const url of ['/assets/400-test.css', 'https://example.test/assets/index-external.css', '/assets/index-test.css']) {
    await expect(page.addStyleTag({ url })).rejects.toThrow();
  }
  for (const [i, delay] of [1000, 2000, 5000].entries()) {
    await page.clock.fastForward(delay - 1);
    expect(requests).toBe(3 + i);
    await Promise.all([page.waitForResponse(`**/assets/index-test.css?retry=${start}-${i + 1}`), page.clock.fastForward(1)]);
    await page.waitForLoadState('networkidle');
  }
  await page.clock.fastForward(60_000);
  expect(requests).toBe(6);
});

test('retries at 1, 3 and 8 seconds and stops after recovery', async ({ page }) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests <= 3 ? { status: 404 } : ready));
  await page.goto('/');

  for (const delay of [1000, 2000, 5000]) {
    const before = requests;
    await page.clock.fastForward(delay - 1);
    expect(requests).toBe(before);
    await Promise.all([page.waitForEvent('load'), page.clock.fastForward(1)]);
    expect(requests).toBe(before + 1);
  }
  await expect(page.locator('#app')).toHaveText('Ready');
  await page.clock.fastForward(60_000);
  expect(requests).toBe(4);
});

test('entry and Vite errors share three retries per minute', async ({ page }) => {
  await page.clock.install();
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests <= 4 ? { status: 404 } : ready));
  await page.goto('/');
  const failChunk = () => page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  await failChunk();
  for (const delay of [1000, 2000, 5000]) {
    await Promise.all([page.waitForEvent('load'), page.clock.fastForward(delay)]);
  }
  await failChunk();
  await page.clock.fastForward(60_000);
  expect(requests).toBe(4);
  await failChunk();
  await Promise.all([page.waitForEvent('load'), page.clock.fastForward(1000)]);
  await expect(page.locator('#app')).toHaveText('Ready');
  expect(requests).toBe(5);
});

test('slow module failures do not renew the retry budget across reloads', async ({ page }) => {
  const start = Date.now();
  let requests = 0;
  await page.route(entry, route => {
    requests++;
    return route.fulfill(ready);
  });
  await page.goto('/');
  // Keep real navigation timing across reloads; only advance the time of each failure.
  for (const elapsed of [0, 21_000, 41_000]) {
    await Promise.all([
      page.waitForEvent('load'),
      page.evaluate(now => {
        Date.now = () => now;
        window.dispatchEvent(new Event('vite:preloadError'));
      }, start + elapsed),
    ]);
  }
  await page.clock.install({ time: start + 61_000 });
  await page.evaluate(() => {
    window.dispatchEvent(new Event('vite:preloadError'));
    window.dispatchEvent(new Event('vite:preloadError'));
  });
  await page.clock.fastForward(10_000);
  await page.waitForLoadState('networkidle');
  expect(requests).toBe(4);
});

test('a successful fallback to English cancels the pending reload', async ({ page }) => {
  await page.clock.install();
  let requests = 0;
  await page.route(frenchLocale, route => {
    requests++;
    return route.fulfill({
      contentType: 'application/javascript',
      body: "window.dispatchEvent(new Event('vite:preloadError')); throw new Error('missing locale')",
    });
  });
  await page.route('**/open_api/settings', route => route.fulfill({ json: { domains: ['example.test'] } }));
  await page.goto('/fr/');
  await expect(page.getByRole('button', { name: 'English', exact: true })).toBeVisible();
  await page.clock.fastForward(10_000);
  await page.waitForLoadState('networkidle');
  expect(requests).toBe(1);
});

test('a manual reload can retry again after an earlier retry window expires', async ({ page }) => {
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests % 2 ? { status: 404 } : ready));
  await page.goto('/');
  await expect(page.locator('#app')).toHaveText('Ready');
  await page.addInitScript(now => { Date.now = () => now; }, Date.now() + 65_000);
  await page.reload();
  await expect(page.locator('#app')).toHaveText('Ready');
  expect(requests).toBe(4);
});

test('cancelled reloads leave the retry budget available', async ({ page }) => {
  await page.clock.install();
  let requests = 0;
  await page.route(entry, route => {
    requests++;
    return route.fulfill(ready);
  });
  await page.goto('/');
  await page.evaluate(() => {
    for (let i = 0; i < 3; i++) {
      window.dispatchEvent(new Event('vite:preloadError'));
      window.dispatchEvent(new Event('app:routeReady'));
    }
    window.dispatchEvent(new Event('vite:preloadError'));
  });
  await Promise.all([page.waitForEvent('load', { timeout: 5000 }), page.clock.fastForward(1000)]);
  expect(requests).toBe(2);
});

test('a locale error arriving after the English fallback does not reload the page', async ({ page }) => {
  await page.clock.install();
  let requests = 0;
  await page.route('**/open_api/settings', route => route.fulfill({ json: { domains: ['example.test'] } }));
  await page.route(frenchLocale, async route => {
    requests++;
    await page.getByRole('button', { name: 'English', exact: true }).waitFor();
    return route.fulfill({
      contentType: 'application/javascript',
      body: `
        const error = new Error('missing locale');
        window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload: error }));
        console.log('late locale failure');
        throw error;
      `,
    });
  });
  const failure = page.waitForEvent('console', msg => msg.text() === 'late locale failure');
  await page.goto('/fr/', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => requests).toBe(1);
  await page.clock.fastForward(3200);
  await failure;
  await page.clock.fastForward(10_000);
  await page.waitForLoadState('networkidle');
  expect(requests).toBe(1);
});

async function expectSingleCodeExchange(page: Page, lang: string, asset: RegExp, failure: string) {
  await page.addInitScript(() => {
    sessionStorage.setItem('userOauth2SessionState', 'test-state');
    sessionStorage.setItem('userOauth2SessionClientID', 'test-client');
  });
  let exchanges = 0;
  const exchange = page.waitForRequest('**/user_api/oauth2/callback');
  const loadFailure = page.waitForEvent('console', msg => msg.text().includes(failure));
  await page.route('**/open_api/settings', route => route.fulfill({ json: { domains: ['example.test'] } }));
  await page.route('**/user_api/oauth2/callback', async route => {
    exchanges++;
    await loadFailure;
    await page.clock.fastForward(1500);
    await route.fulfill({ json: { jwt: 'mock-jwt' } });
  });
  await page.route(asset, async route => {
    await exchange;
    if (route.request().resourceType() === 'stylesheet') return route.fulfill({ status: 404 });
    // Vite dev imports CSS as JS and does not emit the production preload event.
    return route.fulfill({
      contentType: 'application/javascript',
      body: `
        const error = new Error('missing locale asset');
        window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload: error }));
        throw error;
      `,
    });
  });
  await page.clock.install();
  await page.goto(`/${lang}/user/oauth2/callback?state=test-state&code=test-code`, { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/user(?:\/login)?$/, { timeout: 10_000 });
  expect(exchanges).toBe(1);
}

test('a late default locale failure does not repeat the OAuth2 code exchange', async ({ page }) => {
  await page.route('**/en/user/oauth2/callback*', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      '<script id="app-config" type="application/json">{}</script>',
      '<script id="app-config" type="application/json">{"DEFAULT_LANG":"fr"}</script>',
    );
    await route.fulfill({ response, body });
  });
  await expectSingleCodeExchange(page, 'en', frenchLocale, 'Failed to preload initial locale');
});

for (const weight of [400, 700]) {
  test(`a late Arabic ${weight} font failure does not repeat the OAuth2 code exchange`, async ({ page }) => {
    await expectSingleCodeExchange(page, 'ar', arabicFont(weight), 'Failed to load Arabic font styles');
  });
}

test('switching to Arabic does not wait for the other font after one fails', async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({ json: { domains: ['example.test'] } }));
  await page.route(arabicFont(400), route => route.abort());
  const slowFont = Promise.withResolvers<Route>();
  await page.route(arabicFont(700), route => slowFont.resolve(route));
  await page.goto('/en/');
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.locator('.header-locale-dropdown').getByText('العربية', { exact: true }).click();
  const pending = await slowFont.promise;
  try {
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  } finally {
    await pending.abort();
  }
});

test('does not reload without session storage', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Storage full', 'QuotaExceededError'); };
  });
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests === 1 ? { status: 404 } : ready));
  await page.goto('/');
  await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  await page.clock.fastForward(10_000);
  expect(requests).toBe(1);
});
