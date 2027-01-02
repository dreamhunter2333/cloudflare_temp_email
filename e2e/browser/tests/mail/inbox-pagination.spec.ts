import { expect, test, type Page } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

async function openInbox(page: Page, legacyWorker = false) {
  const address = 'paging@test.example.com';
  const mails = Array.from({ length: 21 }, (_, index) => ({
    id: 21 - index, address, source: 'sender@test.example.com', created_at: '2026-01-01 00:00:00',
    raw: `From: sender@test.example.com\r\nSubject: Message ${21 - index}\r\n\r\nTest body`,
  }));
  const requests: { limit: number; offset: number; simple: boolean }[] = [];
  await page.route('**/open_api/settings', route =>
    route.fulfill({ json: { domains: ['test.example.com'], disableUserSystem: true } }));
  await page.route('**/user_api/open_settings', route => route.fulfill({ json: {} }));
  await page.route('**/api/settings', route => route.fulfill({ json: { address } }));
  await page.route(/\/api\/mails\?/, route => {
    const params = new URL(route.request().url()).searchParams;
    const limit = Number(params.get('limit')), offset = Number(params.get('offset'));
    const simple = params.get('pagination') === 'simple';
    requests.push({ limit, offset, simple });
    const pagination = simple && !legacyWorker
      ? { hasMore: offset + limit < mails.length }
      : { count: offset === 0 ? mails.length : 0 };
    return route.fulfill({ json: { results: mails.slice(offset, offset + limit), ...pagination } });
  });
  await page.goto(`${FRONTEND_URL}/en/?jwt=paging-test-token`);
  await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 21');
  return requests;
}

test('changing the inbox page size resets the offset and keeps simple pagination', async ({ page }) => {
  const requests = await openInbox(page);
  await page.getByRole('button', { name: 'Next', exact: true }).first().click();
  await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 1');
  const size = page.getByRole('combobox', { name: 'Page size' });
  await size.click();
  await page.getByRole('option', { name: '50 / page', exact: true }).click();
  await expect(size).toHaveText('50 / page');
  await expect(page.locator('.mail-summary-subject')).toHaveCount(21);
  expect(requests.at(-1)).toEqual({ limit: 50, offset: 0, simple: true });
  await page.setViewportSize({ width: 375, height: 844 });
  await expect(size).toBeHidden();
});

test('Appearance switches inbox pagination modes across reloads', async ({ page }) => {
  const requests = await openInbox(page);
  const toggle = page.getByRole('switch', { name: 'Show total pages' });
  const appearance = page.getByRole('button', { name: 'Appearance', exact: true });
  const numberedPage = page.locator('.n-pagination').getByText('2', { exact: true });
  for (const enabled of [true, false]) {
    await appearance.click();
    await expect(page).toHaveURL(/\/en\/appearance$/);
    await expect(toggle).toBeChecked({ checked: !enabled });
    await toggle.click();
    await page.getByRole('main').getByRole('button', { name: 'Mailbox', exact: true }).click();
    await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 21');
    await expect(numberedPage).toBeVisible({ visible: enabled });
    const pageTwo = enabled ? numberedPage : page.getByRole('button', { name: 'Next', exact: true }).first();
    await pageTwo.click();
    await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 1');
    await page.getByRole('button', { name: 'Refresh', exact: true }).click();
    await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 21');
    expect(requests.slice(-2)).toEqual([20, 0].map(offset => ({ limit: 20, offset, simple: !enabled })));
    await page.reload();
    await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 21');
    await expect(numberedPage).toBeVisible({ visible: enabled });
    expect(requests.at(-1)).toEqual({ limit: 20, offset: 0, simple: !enabled });
  }
});

test('manual and automatic refresh each request the first inbox page once', async ({ page }) => {
  await page.clock.install();
  const requests = await openInbox(page);
  const next = page.getByRole('button', { name: 'Next', exact: true }).first();
  const firstSubject = page.locator('.mail-summary-subject').first();
  await next.click();
  await expect(firstSubject).toHaveText('Message 1');
  await expect(next).toBeDisabled();
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(firstSubject).toHaveText('Message 21');
  await next.click();
  await expect(firstSubject).toHaveText('Message 1');
  await page.getByRole('switch').filter({ hasText: 'Auto Refresh' }).click();
  await page.clock.runFor(61_000);
  await expect(firstSubject).toHaveText('Message 21');
  expect(requests.map(request => request.offset)).toEqual([0, 20, 0, 20, 0]);
  expect(requests.every(request => request.simple && request.limit === 20)).toBe(true);
});

test('a Worker returning count keeps numbered pagination usable', async ({ page }) => {
  const requests = await openInbox(page, true);
  expect(requests[0].simple).toBe(true);
  const numberedPage = page.locator('.n-pagination').getByText('2', { exact: true });
  await expect(numberedPage).toBeVisible();
  await numberedPage.click();
  await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 1');
  await page.locator('.n-pagination').getByText('1', { exact: true }).click();
  await expect(page.locator('.mail-summary-subject').first()).toHaveText('Message 21');
  expect(requests.map(request => request.offset)).toEqual([0, 20, 0]);
});

test('Simple Mode navigates one email at a time without requesting a total', async ({ page }) => {
  await page.clock.install();
  const requests = await openInbox(page);
  await page.getByRole('button', { name: 'Simple Mode', exact: true }).click();
  const previous = page.getByRole('button', { name: 'Previous', exact: true });
  await expect(previous).toBeDisabled();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Message 20', { exact: true })).toBeVisible();
  await page.clock.runFor(61_000);
  await expect(page.getByText('Message 20', { exact: true })).toBeVisible();
  await previous.click();
  await expect(page.getByText('Message 21', { exact: true })).toBeVisible();
  expect(requests.slice(1)).toEqual([0, 1, 0].map(offset => ({ limit: 1, offset, simple: true })));
});
