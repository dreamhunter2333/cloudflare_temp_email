import { expect, test, type Page } from '@playwright/test';

const entry = /\/(?:src\/main\.ts|assets\/index-[\w-]+\.js)$/;
const ready = { contentType: 'application/javascript', body: "document.querySelector('#app').textContent = 'Ready'" };

test.beforeEach(async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/**', route => route.abort());
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
});

async function waitForRetry(page: Page, delay: number) {
  const loaded = page.waitForEvent('load');
  await page.clock.fastForward(delay);
  await loaded;
}

async function failChunk(page: Page) {
  await page.evaluate(() => {
    const payload = new TypeError('Failed to fetch dynamically imported module: /assets/Admin.js');
    window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }));
  });
}

test('recovers from a missing entry without losing the current URL', async ({ page }) => {
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests === 1 ? { status: 404 } : ready));
  await page.goto('/en/admin?test=1#tab');
  await waitForRetry(page, 3000);
  await expect(page.locator('#app')).toHaveText('Ready');
  await expect(page).toHaveURL(/\/en\/admin\?test=1#tab$/);
  await page.clock.fastForward(60000);
  await failChunk(page);
  await waitForRetry(page, 3000);
  expect(requests).toBe(3);
});

test('shares a four-reload limit across repeated chunk and entry failures', async ({ page }) => {
  let requests = 0;
  await page.route(entry, route => route.fulfill(++requests === 1 ? ready : { status: 404 }));
  await page.goto('/');
  await failChunk(page);
  await failChunk(page);
  for (const delay of [3000, 5000, 10000, 20000]) {
    await waitForRetry(page, delay);
  }
  await page.clock.fastForward(60000);
  expect(requests).toBe(5);
});

test('ignores external script failures and does not reload over an edit', async ({ page }) => {
  let requests = 0;
  await page.route(entry, route => {
    requests++;
    return route.fulfill(ready);
  });
  await page.goto('/');
  await page.clock.fastForward(3000);
  await failChunk(page);
  await page.evaluate(() => document.body.dispatchEvent(new Event('input', { bubbles: true })));
  await page.clock.fastForward(3000);
  expect(requests).toBe(1);
});

test('cancels a pending reload after navigation', async ({ page }) => {
  await page.route(entry, route => route.fulfill(ready));
  await page.goto('/');
  await failChunk(page);
  await page.evaluate(() => history.pushState({}, '', '/en/user'));
  await page.clock.fastForward(3000);
  await expect(page).toHaveURL(/\/en\/user$/);
  expect(await page.evaluate(() => sessionStorage.getItem('assetRetry'))).toBeNull();
});

test('does not reload if it cannot persist the retry limit', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Storage full', 'QuotaExceededError'); };
  });
  let requests = 0;
  await page.route(entry, route => {
    requests++;
    return route.fulfill({ status: 404 });
  });
  await page.goto('/');
  await page.clock.fastForward(60000);
  expect(requests).toBe(1);
});
