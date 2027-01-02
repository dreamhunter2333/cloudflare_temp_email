import { expect, test, type Page, type Route } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

async function openSenderAccess(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'senderAccess');
  });
  const rows = Array.from({ length: 21 }, (_, index) => ({
    id: 220000 + index, address: `demo${index + 1}@example.invalid`,
    created_at: '2026-12-30 07:00:00', balance: 0, enabled: false, review_status: 'pending',
  }));
  await page.route('**/admin/address_sender*', route => {
    const params = new URL(route.request().url()).searchParams;
    const offset = Number(params.get('offset'));
    const address = params.get('address');
    const matches = address ? rows.filter(row => row.address === address) : rows;
    const results = matches.slice(offset, offset + Number(params.get('limit')));
    return route.fulfill({ json: { results, count: offset ? 0 : matches.length } });
  });
  await page.goto(`${FRONTEND_URL}/zh/admin-portal`);
  await expect(page.getByText('demo1@example.invalid', { exact: true })).toBeVisible();
  return page.getByPlaceholder('邮箱地址');
}

test('side ads require 1200px on regular pages and 1440px in the admin portal', async ({ page }) => {
  await page.route('**/open_api/settings', route =>
    route.fulfill({ json: { domains: ['example.test'], disableAdminPasswordCheck: false } }));
  await page.route('https://pagead2.googlesyndication.com/**', route =>
    route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route(`${FRONTEND_URL}/zh/admin-portal**`, async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      '<script id="app-config" type="application/json">{}</script>',
      '<script id="app-config" type="application/json">{"GOOGLE_AD_CLIENT":"test","GOOGLE_AD_SLOT":"test"}</script>',
    );
    await route.fulfill({ response, body });
  });

  await page.setViewportSize({ width: 768, height: 920 });
  const ads = page.locator('ins.adsbygoogle');
  await page.goto(`${FRONTEND_URL}/zh/admin-portal/login`);
  await expect(page.getByTestId('admin-login-page')).toBeVisible();
  await expect(ads).toHaveCount(0);
  expect((await page.locator('.app-main').boundingBox())!.width).toBe(768);
  await page.setViewportSize({ width: 1199, height: 920 });
  await expect(ads).toHaveCount(0);
  await page.setViewportSize({ width: 1200, height: 920 });
  await expect(ads).toHaveCount(2);

  await page.setViewportSize({ width: 1056, height: 920 });
  await openSenderAccess(page);
  await expect(ads).toHaveCount(0);
  expect(await page.locator('.ui-table-scroll').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);

  await page.setViewportSize({ width: 1440, height: 920 });
  await expect(ads).toHaveCount(2);
  await page.setViewportSize({ width: 1439, height: 920 });
  await expect(ads).toHaveCount(0);
  await page.getByRole('button', { name: '外观', exact: true }).click();
  await expect(ads).toHaveCount(2);
});

test('sender access keeps statuses visible and resets the total for an empty search', async ({ page }) => {
  await page.setViewportSize({ width: 1056, height: 920 });
  const query = await openSenderAccess(page);
  const badge = page.getByText('待审核', { exact: true }).first();
  await expect(badge).toBeVisible();
  expect(await page.locator('.ui-table-scroll').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  expect(await badge.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getClientRects().length;
  })).toBe(1);

  await query.fill('demo2@example.invalid');
  await page.getByRole('button', { name: '下一页' }).click();
  await expect(page.getByText('demo21@example.invalid')).toBeVisible();
  await expect(page.getByText('总数: 21')).toBeVisible();
  await expect(query).toHaveValue('demo2@example.invalid');
  await query.fill('missing@example.invalid');
  await page.getByRole('button', { name: '查询', exact: true }).click();
  await expect(page.getByText('总数: 0')).toBeVisible();
  await query.clear();
  await query.press('Enter');
  await expect(page.getByText('demo1@example.invalid', { exact: true })).toBeVisible();
  await expect(page.getByText('总数: 21')).toBeVisible();
});

test('sender access keeps the total when switching languages', async ({ page }) => {
  await openSenderAccess(page);
  await expect(page.getByText('总数: 21', { exact: true })).toBeVisible();
  await page.locator('header').getByRole('combobox', { name: '简体中文' }).click();
  await page.getByRole('option', { name: 'English', exact: true }).click();
  await expect(page.getByText('Total: 21', { exact: true })).toBeVisible();
});

test('sender access ignores a late response after a newer search', async ({ page }) => {
  const query = await openSenderAccess(page);
  const pending = Promise.withResolvers<Route>();
  await page.route('**/admin/address_sender*', pending.resolve, { times: 1 });
  await query.fill('demo5@example.invalid');
  await query.press('Enter');
  const first = await pending.promise;
  await query.fill('missing@example.invalid');
  await query.press('Enter');
  await expect(page.getByText('总数: 0')).toBeVisible();
  await first.fallback();
  await (await first.request().response())!.finished();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(page.getByText('总数: 0')).toBeVisible();
  await expect(page.getByText('demo5@example.invalid')).toHaveCount(0);
});

test('sender access blocks paging until the search total arrives', async ({ page }) => {
  const query = await openSenderAccess(page);
  const next = page.getByRole('button', { name: '下一页' });
  await expect(next).toBeEnabled();
  const pending = Promise.withResolvers<Route>();
  await page.route('**/admin/address_sender*', pending.resolve, { times: 1 });
  await query.fill('demo5@example.invalid');
  await query.press('Enter');
  const search = await pending.promise;
  await expect(next).toBeDisabled();
  await search.fallback();
  await expect(page.getByText('总数: 1', { exact: true })).toBeVisible();
  await expect(page.getByText('demo5@example.invalid')).toBeVisible();
  await query.clear();
  await query.press('Enter');
  await expect(next).toBeEnabled();
});

test.describe('Mobile sender access', () => {
  test.use({ viewport: { width: 320, height: 844 }, isMobile: true, hasTouch: true });

  test('sender access keeps actions open on first tap after Enter', async ({ page }) => {
    const query = await openSenderAccess(page);
    await query.fill('demo6@example.invalid');
    await query.press('Enter');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await page.getByRole('button', { name: 'Actions', exact: true }).tap();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.getByRole('menu')).toBeVisible();
    await page.locator('.ui-table-scroll').evaluate(el => { el.scrollLeft = 100; });
    await expect(page.getByRole('menu')).toBeHidden();
  });
});

test.describe('Admin Table Pagination (320px)', () => {
  test('fits both pagination arrows inside the card at 320px and loads page 2 on Next', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });

    const requestedOffsets: number[] = [];
    await page.route('**/admin/address*', route => {
      const url = new URL(route.request().url());
      const limit = Number(url.searchParams.get('limit') || 20);
      const offset = Number(url.searchParams.get('offset') || 0);
      requestedOffsets.push(offset);

      const results = Array.from({ length: limit }, (_, idx) => {
        const id = offset + idx + 1;
        return {
          id,
          name: `page-user-${id}@test.example.com`,
          created_at: '2026-01-01 00:00:00',
          updated_at: '2026-01-01 00:00:00',
          expires_at: null,
          mail_count: 0,
          send_count: 0,
        };
      });

      return route.fulfill({
        json: { results, count: 140 },
      });
    });

    await page.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'account');
    });
    await page.goto(`${FRONTEND_URL}/en/admin`);

    await expect(page.getByText('page-user-1@test.example.com', { exact: true })).toBeVisible();

    const prevButton = page.getByRole('button', { name: 'Previous page', exact: true });
    const nextButton = page.getByRole('button', { name: 'Next page', exact: true });
    await nextButton.scrollIntoViewIfNeeded();
    await expect(prevButton).toBeVisible();
    await expect(nextButton).toBeVisible();

    const tableCard = page.locator('table').locator('xpath=ancestor::div[contains(@class, "tw:rounded-xl")][1]');
    const cardBox = await tableCard.boundingBox();
    const prevBox = await prevButton.boundingBox();
    const nextBox = await nextButton.boundingBox();

    expect(cardBox).not.toBeNull();
    expect(prevBox).not.toBeNull();
    expect(nextBox).not.toBeNull();

    // Both 32px arrow buttons must sit completely inside the table card without clipping
    expect(prevBox!.y).toBe(nextBox!.y);
    expect(prevBox!.x).toBeGreaterThanOrEqual(cardBox!.x - 1);
    expect(prevBox!.x + prevBox!.width).toBeLessThanOrEqual(cardBox!.x + cardBox!.width + 1);
    expect(nextBox!.x).toBeGreaterThanOrEqual(cardBox!.x - 1);
    expect(nextBox!.x + nextBox!.width).toBeLessThanOrEqual(cardBox!.x + cardBox!.width + 1);

    await nextButton.click();
    await expect(page.getByText('page-user-21@test.example.com', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '2', exact: true })).toHaveAttribute('aria-current', 'page');
    expect(requestedOffsets).toContain(20);
    expect((await prevButton.boundingBox())?.x).toBe(prevBox!.x);
    expect((await nextButton.boundingBox())?.x).toBe(nextBox!.x);
  });

  test('keeps long page numbers visible on resize and mirrors Arabic arrows', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 740 });
    await page.route('**/admin/address_sender*', route =>
      route.fulfill({ json: { results: [], count: 200000 } }));
    await page.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'senderAccess');
    });
    await page.goto(`${FRONTEND_URL}/ar/admin`);

    const previous = page.getByRole('button', { name: 'الصفحة السابقة' });
    const next = page.getByRole('button', { name: 'الصفحة التالية' });
    const last = page.getByRole('button', { name: '10000', exact: true });
    await last.click();
    for (let i = 0; i < 3; i++) await previous.click();
    const current = page.getByRole('button', { name: '9997', exact: true });
    const neighbor = page.getByRole('button', { name: '9996', exact: true });
    await expect(neighbor).toBeVisible();

    await page.setViewportSize({ width: 320, height: 740 });
    await expect(current).toHaveAttribute('aria-current', 'page');
    await expect(last).toBeInViewport({ ratio: 0.99 });
    await expect(page.getByRole('button', { name: '1', exact: true })).toBeInViewport({ ratio: 0.99 });
    await expect(previous.locator('svg')).toHaveCSS('rotate', '180deg');
    await expect(next.locator('svg')).toHaveCSS('rotate', '180deg');

    await page.setViewportSize({ width: 390, height: 740 });
    await expect(neighbor).toBeVisible();
  });
});
