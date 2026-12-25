import { expect, test, type Page } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

const address = 'mailbox@test.example.com';
const image = 'https://images.example.invalid/pixel.png';
const junk = {
  id: 2, address, source: 'blocked@test.example.com', is_junk: 1, is_unread: 1, created_at: '2026-01-01 00:00:00',
  raw: [
    'From: blocked@test.example.com', 'Subject: Blocked offer', 'Content-Type: text/html; charset=utf-8',
    '', '<p>A blocked message</p><img src="' + image + '">',
  ].join('\r\n'),
};

test.beforeEach(async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({ json: {
    domains: ['test.example.com'], disableUserSystem: true, disableAdminPasswordCheck: true, enableUserDeleteEmail: true,
  } }));
  await page.route('**/user_api/open_settings', route => route.fulfill({ json: {} }));
});

test('Junk stays separate and requires explicit consent to load remote images', async ({ page }) => {
  let images = 0;
  await page.route(image, route => { images++; return route.abort(); });
  await page.route('**/api/settings', route => route.fulfill({ json: { address } }));
  await page.route(/\/api\/mails\?/, route => {
    const params = new URL(route.request().url()).searchParams;
    return route.fulfill({ json: { results: params.get('folder') === 'junk' ? [junk] : [], hasMore: false } });
  });
  await page.goto(FRONTEND_URL + '/en/?jwt=junk-test-token');
  await expect(page.getByText('Your inbox is empty')).toBeVisible();
  await page.getByText('Junk', { exact: true }).click();
  const row = page.locator('.mail-summary-subject');
  await expect(row).toHaveText('Blocked offer');
  await expect(page.locator('.mail-content-renderer')).toHaveCount(0);
  await row.click();
  const loadImages = page.getByRole('button', { name: 'Load Images' });
  await expect(loadImages).toBeVisible();
  expect(images).toBe(0);
  await loadImages.click();
  await expect.poll(() => images).toBeGreaterThan(0);
  await page.getByText('Inbox', { exact: true }).click();
  await expect(page.getByText('Your inbox is empty')).toBeVisible();
  await expect(row).toHaveCount(0);
});

test('Telegram Junk waits for per-message consent before loading remote images', async ({ page }) => {
  let requests = 0;
  await page.route(image, route => { requests++; return route.abort(); });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.route('**/telegram/get_mail', route => route.fulfill({ json: {
    ...junk, raw: junk.raw + '<p>Long message</p>'.repeat(80),
  } }));
  await page.addInitScript(() => localStorage.setItem('autoLoadRemoteImages', 'true'));
  await page.goto(FRONTEND_URL + '/en/telegram_mail?mail_id=2');
  const load = page.getByRole('button', { name: 'Load Images' });
  await expect(load).toBeVisible();
  await expect(load).toBeInViewport();
  const reader = page.locator('.junk-reader');
  await expect.poll(() => reader.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  expect(requests).toBe(0);
  await load.click();
  await expect.poll(() => requests).toBeGreaterThan(0);
});

async function openMailboxSettings(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('adminTab', 'qucickSetup'));
  await page.route('**/admin/db_version', route => route.fulfill({ json: {} }));
  await page.route('**/admin/config/d1_storage_plan', route => route.fulfill({ json: {} }));
  await page.goto(FRONTEND_URL + '/en/admin');
  const response = page.waitForResponse(res => res.url().endsWith('/admin/account_settings'));
  await page.getByText('Global Mailbox Settings', { exact: true }).click();
  await response;
}

test('an empty settings response cannot overwrite the sender blocklist', async ({ page }) => {
  await page.route('**/admin/account_settings', route => route.fulfill({ json: {} }));
  await openMailboxSettings(page);
  await expect(page.getByText('Could not load mailbox settings. Refresh the page and try again.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
});

async function saveMailboxSettings(page: Page) {
  const posted = page.waitForRequest(req => req.url().endsWith('/admin/account_settings') && req.method() === 'POST');
  const refreshed = page.waitForResponse(res => res.url().endsWith('/admin/account_settings') && res.request().method() === 'GET');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await (await refreshed).finished();
  return (await posted).postDataJSON();
}

async function mockMailboxSettings(page: Page) {
  const settings = {
    fromBlockList: ['blocked@test.example.com'],
    emailRuleSettings: { blockReceiveUnknowAddressEmail: true, moveBlockedToJunk: false },
    junkFolderAvailable: true,
  };
  await page.route('**/admin/account_settings', route => {
    if (route.request().method() === 'POST') {
      const data = route.request().postDataJSON();
      if ('fromBlockList' in data) settings.fromBlockList = data.fromBlockList;
      Object.assign(settings.emailRuleSettings, data.emailRuleSettings);
      return route.fulfill({ json: { success: true } });
    }
    return route.fulfill({ json: settings });
  });
  await openMailboxSettings(page);
  return settings;
}

test('admin can opt in and out of Junk without rewriting the sender blocklist', async ({ page }) => {
  await mockMailboxSettings(page);
  const toggle = page.getByRole('switch', { name: 'Move blocked mail to Junk' });
  await expect(toggle).not.toBeChecked();
  for (const enabled of [true, false]) {
    await toggle.click();
    const data = await saveMailboxSettings(page);
    expect(data).not.toHaveProperty('fromBlockList');
    expect(data.emailRuleSettings).toMatchObject({ blockReceiveUnknowAddressEmail: true, moveBlockedToJunk: enabled });
    await expect(toggle).toBeChecked({ checked: enabled });
  }
});

test('saving an unrelated rule preserves another admin’s changes to Junk and sender keywords', async ({ page }) => {
  const settings = await mockMailboxSettings(page);
  const toggle = page.getByRole('switch', { name: 'Move blocked mail to Junk' });
  await expect(toggle).not.toBeChecked();
  settings.emailRuleSettings.moveBlockedToJunk = true;
  settings.fromBlockList = ['new@test.example.com'];
  await page.locator('.n-form-item').filter({ hasText: 'Block receive unknow address email' }).getByRole('switch').click();
  const data = await saveMailboxSettings(page);
  expect(data).not.toHaveProperty('fromBlockList');
  expect(data.emailRuleSettings).not.toHaveProperty('moveBlockedToJunk');
  expect(data.emailRuleSettings.blockReceiveUnknowAddressEmail).toBe(false);
  await expect(toggle).toBeChecked();
  await expect(page.getByText('new@test.example.com', { exact: true })).toBeVisible();
});

test('retrying a partial save can turn Junk back off', async ({ page }) => {
  const settings = await mockMailboxSettings(page);
  const toggle = page.getByRole('switch', { name: 'Move blocked mail to Junk' });
  await toggle.click();
  await page.locator('.n-form-item').filter({ hasText: 'Block Keywords for receive email' }).locator('.n-tag__close').click();
  await page.route('**/admin/account_settings', route => {
    Object.assign(settings.emailRuleSettings, route.request().postDataJSON().emailRuleSettings);
    return route.fulfill({ status: 503, body: 'Sender list unavailable' });
  }, { times: 1 });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText(/Sender list unavailable/)).toBeVisible();
  expect(settings.emailRuleSettings.moveBlockedToJunk).toBe(true);
  await toggle.click();
  const data = await saveMailboxSettings(page);
  expect(data.emailRuleSettings.moveBlockedToJunk).toBe(false);
  expect(data.clearFromBlockList).toBe(true);
  await expect(toggle).not.toBeChecked();
});

test('clearing and adding sender keywords leaves the Junk setting untouched', async ({ page }) => {
  await mockMailboxSettings(page);
  const field = page.locator('.n-form-item').filter({ hasText: 'Block Keywords for receive email' });
  await field.locator('.n-tag__close').click();
  const cleared = await saveMailboxSettings(page);
  expect(cleared.fromBlockList).toEqual([]);
  expect(cleared.clearFromBlockList).toBe(true);
  expect(cleared.emailRuleSettings).not.toHaveProperty('moveBlockedToJunk');
  await field.locator('.n-base-selection').click();
  const input = field.locator('.n-base-selection-input-tag__input');
  await input.fill('new@test.example.com');
  await input.press('Enter');
  await input.press('Tab');
  const added = await saveMailboxSettings(page);
  expect(added.fromBlockList).toEqual(['new@test.example.com']);
  expect(added.emailRuleSettings).not.toHaveProperty('moveBlockedToJunk');
});

test('admin Junk returns to page one when another tab changes pagination', async ({ page, context }) => {
  await page.addInitScript(() => sessionStorage.setItem('adminTab', 'mails'));
  const messages = Array.from({ length: 41 }, (_, index) => ({
    ...junk, id: index + 1, raw: `From: ${junk.source}\r\nSubject: Offer ${index + 1}\r\n\r\nBody`,
  }));
  await page.route(/\/admin\/mails\?/, route => {
    const params = new URL(route.request().url()).searchParams;
    const offset = Number(params.get('offset'));
    const end = offset + Number(params.get('limit'));
    const rows = params.get('folder') === 'junk' ? messages : [];
    const pagination = params.get('pagination') === 'simple'
      ? { hasMore: end < rows.length }
      : { count: offset === 0 ? rows.length : 0 };
    return route.fulfill({ json: { results: rows.slice(offset, end), ...pagination } });
  });
  await page.goto(FRONTEND_URL + '/en/admin');
  await page.getByText('Junk', { exact: true }).click();
  const first = page.locator('.mail-summary-subject').first();
  await expect(first).toHaveText('Offer 1');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await next.click();
  await expect(first).toHaveText('Offer 21');

  const otherTab = await context.newPage();
  await otherTab.route('**/preferences', route => route.fulfill({ contentType: 'text/html', body: '' }));
  await otherTab.goto(FRONTEND_URL + '/preferences');
  await otherTab.evaluate(() => localStorage.setItem('inboxShowTotal', 'true'));
  await expect(first).toHaveText('Offer 1');
  await page.locator('.n-pagination').getByText('3', { exact: true }).click();
  await expect(first).toHaveText('Offer 41');
  await otherTab.evaluate(() => localStorage.setItem('inboxShowTotal', 'false'));
  await expect(first).toHaveText('Offer 1');
  await expect(next).toBeEnabled();
});

test('the admin folder picker keeps the address filter when switching folders', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('adminTab', 'mails'));
  const queries: URLSearchParams[] = [];
  await page.route(/\/admin\/mails\?/, route => {
    const params = new URL(route.request().url()).searchParams;
    queries.push(params);
    if (params.get('pagination') === 'simple') {
      return route.fulfill({ json: { results: [], hasMore: false } });
    }
    const results = params.get('folder') === 'junk' && params.get('address') === address ? [junk] : [];
    return route.fulfill({ json: { results, count: results.length } });
  });
  await page.goto(FRONTEND_URL + '/en/admin');
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
  expect(queries[0].get('pagination')).toBe('simple');
  const filter = page.getByPlaceholder('Leave blank to query all addresses');
  await filter.fill('unfinished');
  await filter.fill(address);
  await filter.press('Enter');
  await page.getByText('Junk', { exact: true }).click();
  await expect(page.locator('.mail-summary-subject')).toHaveText('Blocked offer');
  expect(queries.some(query => query.get('address') === 'unfinished')).toBe(false);
  expect(queries.at(-1)?.has('pagination')).toBe(false);
  await page.getByText('Inbox', { exact: true }).click();
  await expect(page.getByText('Your inbox is empty')).toBeVisible();
  await expect(filter).toHaveValue(address);
});
