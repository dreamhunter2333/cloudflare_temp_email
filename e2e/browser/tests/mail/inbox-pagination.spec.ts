import { expect, test, type Page, type Route } from '@playwright/test';
import { sign } from 'hono/jwt';
import { FRONTEND_URL, createTestAddress, deleteAddress, seedTestMail } from '../../../fixtures/test-helpers';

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

test('Appearance switches inbox pagination modes across reloads', async ({ page }) => {
  const requests = await openInbox(page);
  const toggle = page.getByRole('switch', { name: 'Show total pages' });
  const appearance = page.getByText('Appearance', { exact: true });
  const inbox = page.getByText('Inbox', { exact: true });
  const numberedPage = page.locator('.n-pagination').getByText('2', { exact: true });
  for (const enabled of [true, false]) {
    await appearance.click();
    await expect(toggle).toBeChecked({ checked: !enabled });
    await toggle.click();
    await inbox.click();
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

test('Simple Mode keeps the page on renewal and drops pending mail after a cross-tab switch', async ({ page, context, request }) => {
  const first = await createTestAddress(request, 'simple-first');
  const second = await createTestAddress(request, 'simple-second');
  try {
    for (const subject of ['Delayed message', 'Reading page two', 'First mailbox']) {
      await seedTestMail(request, first.address, { subject });
    }
    await seedTestMail(request, second.address, { subject: 'Second mailbox' });
    await page.addInitScript(() => localStorage.setItem('useSimpleIndex', 'true'));
    await page.goto(`${FRONTEND_URL}/en/?jwt=${first.jwt}`);
    await expect(page.getByText('First mailbox', { exact: true })).toBeVisible();
    const next = page.getByRole('button', { name: 'Next', exact: true });
    await next.click();
    await expect(page.getByText('Reading page two', { exact: true })).toBeVisible();

    const peer = await context.newPage();
    await peer.goto(`${FRONTEND_URL}/en/`);
    const switchToken = (jwt: string) => peer.evaluate(token => localStorage.setItem('jwt', token), jwt);
    const now = Math.floor(Date.now() / 1000);
    const expiring = await sign({
      address: first.address, address_id: first.address_id, type: 'address_password_login',
      iat: now - 24 * 86400, exp: now + 6 * 86400,
    }, 'e2e-test-secret-key', 'HS256');
    const renewed = page.waitForResponse('**/api/settings');
    await switchToken(expiring);
    const { new_address_token } = await (await renewed).json();
    expect(new_address_token).toEqual(expect.any(String));
    await expect.poll(() => page.evaluate(() => localStorage.getItem('jwt'))).toBe(new_address_token);
    await expect(page.getByText('Reading page two', { exact: true })).toBeVisible();

    const pending = Promise.withResolvers<Route>();
    await page.route('**/api/mails?*offset=2*', route => pending.resolve(route), { times: 1 });
    await next.click();
    const oldPage = await pending.promise;
    const response = await oldPage.fetch();
    const firstPage = page.waitForRequest(req => req.url().includes('/api/mails?')
      && req.headers().authorization === `Bearer ${second.jwt}`);
    await switchToken(second.jwt);
    expect(new URL((await firstPage).url()).searchParams.get('offset')).toBe('0');
    await expect(page.locator('.address-select')).toContainText(second.address);
    const subject = page.getByText('Second mailbox', { exact: true });
    await expect(subject).toBeVisible();
    const lateResponse = page.waitForResponse('**/api/mails?*offset=2*');
    await oldPage.fulfill({ response });
    await (await lateResponse).finished();
    await expect(subject).toBeVisible();
    await expect(page.getByText('Delayed message', { exact: true })).toHaveCount(0);
  } finally {
    await Promise.all([deleteAddress(request, first.jwt), deleteAddress(request, second.jwt)]);
  }
});

test('Simple Mode recovers on the next cross-tab switch after settings fail', async ({ page, context, request }) => {
  const first = await createTestAddress(request, 'retry-first');
  const next = await createTestAddress(request, 'retry-next');
  try {
    await seedTestMail(request, first.address, { subject: 'Original private message' });
    // The independent user binding must stay available even without a cached JWT.
    await page.route('**/user_api/settings', route => route.fulfill({ json: { user_id: 1 } }));
    await page.route('**/user_api/bind_address?*', route => route.fulfill({
      json: { results: [{ id: next.address_id, name: next.address }], count: 1 },
    }));
    await page.addInitScript(() => localStorage.setItem('userJwt', 'bound-user'));
    await seedTestMail(request, next.address, { subject: 'Recovered mailbox' });
    await page.addInitScript(() => localStorage.setItem('useSimpleIndex', 'true'));
    await page.goto(`${FRONTEND_URL}/en/?jwt=${first.jwt}`);
    const original = page.getByText('Original private message', { exact: true });
    await expect(original).toBeVisible();
    const peer = await context.newPage();
    await peer.goto(`${FRONTEND_URL}/en/`);
    const switchTo = (token: string) => peer.evaluate(value => localStorage.setItem('jwt', value), token);
    await page.route('**/api/settings', route => route.request().headers().authorization === 'Bearer unavailable'
      ? route.fulfill({ status: 503, body: 'Temporarily unavailable' }) : route.continue());
    await switchTo('unavailable');
    await expect(page.getByRole('button', { name: 'Create Email Address', exact: true })).toBeVisible();
    await expect(original).toBeHidden();
    await expect(page.getByRole('button', { name: 'Exit Simple', exact: true })).toBeVisible();
    await page.locator('.address-select').click();
    await expect(page.locator('.n-base-select-option').filter({ hasText: first.address })).toBeVisible();
    await expect(page.locator('.n-base-select-option').filter({ hasText: next.address })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('LocalAddressCache'))).not.toContain('unavailable');
    await page.keyboard.press('Escape');
    await switchTo(next.jwt);
    await expect(page.getByText('Recovered mailbox', { exact: true })).toBeVisible();
    await expect(original).toBeHidden();
  } finally {
    await Promise.all([deleteAddress(request, first.jwt), deleteAddress(request, next.jwt)]);
  }
});
