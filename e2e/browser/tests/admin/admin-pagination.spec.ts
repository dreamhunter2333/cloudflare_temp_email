import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test('sender access keeps statuses visible and resets the total for an empty search', async ({ page }) => {
  await page.setViewportSize({ width: 1056, height: 920 });
  await page.addInitScript(() => {
    localStorage.setItem('adminAuth', 'e2e-admin-pass');
    sessionStorage.setItem('adminTab', 'senderAccess');
  });
  await page.route('**/admin/address_sender*', route => {
    const params = new URL(route.request().url()).searchParams;
    const offset = Number(params.get('offset'));
    const results = params.has('address') ? [] : Array.from({ length: offset ? 1 : 20 }, (_, index) => ({
      id: 220000 + offset + index, address: `demo${offset + index + 1}@example.invalid`,
      created_at: '2026-12-30 07:00:00', balance: 0, enabled: false, review_status: 'pending',
    }));
    return route.fulfill({ json: { results, count: offset || !results.length ? 0 : 21 } });
  });
  await page.goto(`${FRONTEND_URL}/zh/admin-portal`);
  const badge = page.getByText('待审核', { exact: true }).first();
  await expect(badge).toBeVisible();
  expect(await page.locator('.ui-table-scroll').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  expect(await badge.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getClientRects().length;
  })).toBe(1);

  await page.getByRole('button', { name: '下一页' }).click();
  await expect(page.getByText('demo21@example.invalid')).toBeVisible();
  await expect(page.getByText('总数: 21')).toBeVisible();
  const query = page.getByPlaceholder('邮箱地址');
  await query.fill('missing@example.invalid');
  await page.getByRole('button', { name: '查询', exact: true }).click();
  await expect(page.getByText('总数: 0')).toBeVisible();
  await query.clear();
  await query.press('Enter');
  await expect(page.getByText('demo1@example.invalid', { exact: true })).toBeVisible();
  await expect(page.getByText('总数: 21')).toBeVisible();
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
