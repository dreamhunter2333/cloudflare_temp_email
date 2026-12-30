import { expect, test, type Page } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

async function mockStatistics(page: Page, initialFails = false) {
  const userTotals = { userCount: 83, activeUserCount7days: 12, activeUserCount30days: 21 };
  const mailboxTotals = { mailCount: 9, addressCount: 7, sendMailCount: 3, activeAddressCount7days: 2, activeAddressCount30days: 4 };
  const requests: (string | null)[] = [];
  let releaseInitialTotals!: () => void;
  const initialTotalsPending = new Promise<void>(resolve => { releaseInitialTotals = resolve; });

  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'statistics');
  });
  await page.route('**/admin/statistics?*', async route => {
    const params = new URL(route.request().url()).searchParams;
    expect(params.get('from')).toMatch(/^\d{4}-\d{2}-\d{2} 00:00:00$/);
    expect(params.get('to')).toMatch(/^\d{4}-\d{2}-\d{2} 00:00:00$/);
    expect(params.get('granularity')).toBe('day');
    expect(params.has('domain')).toBe(false);
    const headers = { 'access-control-allow-origin': '*' };
    const includeTotals = params.get('includeTotals');
    requests.push(includeTotals);
    const trends = { mailCount: [], addressCount: [], sendMailCount: [], userCount: [] };
    if (requests.length === 1) {
      await initialTotalsPending;
      if (initialFails) {
        await route.fulfill({ headers, status: 500, body: 'Initial totals failed' });
        return;
      }
    }
    const totals = includeTotals ? { ...mailboxTotals, ...userTotals } : undefined;
    await route.fulfill({ headers, json: { totals, trends } });
  });
  return { requests, releaseInitialTotals };
}

test('scrolls the page when the wheel is over a statistics chart', async ({ page }) => {
  const { releaseInitialTotals } = await mockStatistics(page);
  releaseInitialTotals();
  await page.setViewportSize({ width: 1220, height: 700 });
  await page.goto(`${FRONTEND_URL}/en/admin`);
  await page.locator('.trend-chart canvas').first().hover();
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 240);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
});

for (const initialFails of [false, true]) {
  const outcome = initialFails ? 'failure' : 'success';
  test(`date filtering waits for initial totals and works after ${outcome}`, async ({ page }) => {
    const { requests, releaseInitialTotals } = await mockStatistics(page, initialFails);
    const dashboard = page.locator('.dashboard');
    const timeRange = page.getByRole('button', { name: 'Time range', exact: true });

    try {
      await page.goto(`${FRONTEND_URL}/en/admin`);
      await expect.poll(() => requests).toEqual(['true']);
      await expect(timeRange).toBeDisabled();
    } finally {
      releaseInitialTotals();
    }

    await expect(dashboard).toHaveAttribute('aria-busy', 'false');
    await timeRange.click();
    await page.getByRole('button', { name: 'Last 30 days', exact: true }).click();
    await expect.poll(() => requests).toEqual(['true', initialFails ? 'true' : null]);
    await expect(dashboard.locator('.totals').getByText('83', { exact: true })).toBeVisible();
    await expect(dashboard.locator('.totals').getByText('9', { exact: true })).toBeVisible();
    await expect(dashboard.locator('.error')).toHaveCount(0);

    await page.getByRole('button', { name: 'Refresh', exact: true }).click();
    await expect.poll(() => requests.slice(2)).toEqual(['true']);
  });
}

test('keeps date picker Apply button reachable on short landscape mobile screens', async ({ page }) => {
  const { releaseInitialTotals } = await mockStatistics(page);
  releaseInitialTotals();
  await page.setViewportSize({ width: 640, height: 320 });
  await page.goto(`${FRONTEND_URL}/en/admin`);

  const dashboard = page.locator('.dashboard');
  await expect(dashboard).toHaveAttribute('aria-busy', 'false');

  const timeRange = page.getByRole('button', { name: 'Time range', exact: true });
  await timeRange.click();

  const dialog = page.getByRole('dialog', { name: 'Time range' });
  await expect(dialog).toBeVisible();

  const applyButton = dialog.getByRole('button', { name: 'Apply', exact: true });
  await expect(applyButton).toBeVisible();
  const box = await applyButton.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(320);

  await applyButton.click();
  await expect(dialog).toBeHidden();
});

test('closes date picker on page scroll while preserving inner panel scrolling', async ({ page }) => {
  const { releaseInitialTotals } = await mockStatistics(page);
  releaseInitialTotals();

  // 1. Short viewport: scrolling inside the picker panel must work without closing it
  await page.setViewportSize({ width: 640, height: 320 });
  await page.goto(`${FRONTEND_URL}/en/admin`);
  const dashboard = page.locator('.dashboard');
  await expect(dashboard).toHaveAttribute('aria-busy', 'false');
  await expect(dashboard.locator('.totals').getByText('9', { exact: true })).toBeVisible();

  // Resize the content viewport only: a 150px outer Chrome window clips the input surface.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 640, height: 150, deviceScaleFactor: 1, mobile: false });
  await page.waitForFunction(() => innerHeight === 150);
  const timeRange = page.getByRole('button', { name: 'Time range', exact: true });
  await timeRange.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const dialog = page.getByRole('dialog', { name: 'Time range' });
  const before = await page.evaluate(() => window.scrollY);
  for (const input of ['wheel', 'touch']) {
    await timeRange.click();
    await expect(dialog).toBeVisible();
    const apply = dialog.getByRole('button', { name: 'Apply' });
    await expect(apply).not.toBeInViewport({ ratio: 1 });
    const scrolled = dialog.evaluate(el => new Promise<number>(resolve => {
      el.addEventListener('scrollend', () => resolve(el.scrollTop), { once: true });
    }));
    if (input === 'wheel') {
      await dialog.hover();
      await page.mouse.wheel(0, 240);
    } else {
      const { x, y } = (await dialog.boundingBox())!;
      const point = (offset: number) => [{ x: x + 16, y: y + offset }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(98) });
      for (const offset of [78, 58, 38, 18]) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(offset) });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    expect(await scrolled).toBeGreaterThan(0);
    await expect(apply).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    await apply.click();
    await expect(dialog).toBeHidden();
  }

  // 2. Desktop viewport: scrolling the page closes the open picker
  await timeRange.click();
  await page.setViewportSize({ width: 1220, height: 700 });
  await expect(dialog).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 240));
  await expect(dialog).toBeHidden();
});
