import { expect, test } from '@playwright/test';

const entry = /\/(?:src\/main\.ts|assets\/index-[\w-]+\.js)$/;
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

test('entry and Vite errors share one reload per minute', async ({ page }) => {
  await page.clock.install();
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests === 1 ? { status: 404 } : ready));
  await page.goto('/');
  await expect(page.locator('#app')).toHaveText('Ready');
  const failChunk = () => page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  await failChunk();
  await page.clock.fastForward(60_000);
  expect(requests).toBe(2);
  await Promise.all([page.waitForEvent('load'), failChunk()]);
  expect(requests).toBe(3);
});

test('does not reload without session storage', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Storage full', 'QuotaExceededError'); };
  });
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests === 1 ? { status: 404 } : ready));
  await page.goto('/');
  await page.evaluate(() => window.dispatchEvent(new Event('vite:preloadError')));
  await page.waitForLoadState('networkidle');
  expect(requests).toBe(1);
});
