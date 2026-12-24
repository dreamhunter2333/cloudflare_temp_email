import { expect, test, type Locator, type Page, type Route } from '@playwright/test';
import { createECDH, randomBytes } from 'node:crypto';
import { FRONTEND_URL, WORKER_URL, createTestAddress, deleteAddress, seedTestMail } from '../../../fixtures/test-helpers';
import { telegramInitData } from '../../../telegram/fixtures/init-data';

async function enablePush(toggle: Locator) {
  await toggle.click();
  await toggle.page().getByRole('dialog').getByRole('button', { name: 'Enable', exact: true }).click();
}

async function mockPush(page: Page, jwt: string) {
  const publicKey = createECDH('prime256v1').generateKeys('base64url');
  const subscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/test',
    keys: { p256dh: createECDH('prime256v1').generateKeys('base64url'), auth: randomBytes(16).toString('base64url') },
  };
  const headers = { 'x-test-web-push': publicKey, Authorization: 'Bearer ' + jwt };
  const url = WORKER_URL + '/api/web_push';
  await page.context().setExtraHTTPHeaders({ 'x-test-web-push': publicKey });
  await page.context().addInitScript(({ subscription, jwt }) => {
    if (localStorage.getItem('jwt') === null) localStorage.setItem('jwt', jwt);
    let granted = !!localStorage.asked;
    Object.defineProperty(Notification, 'permission', { get: () => granted ? 'granted' : 'default' });
    Notification.requestPermission = async () => {
      granted = true;
      localStorage.asked = Number(localStorage.asked || 0) + 1;
      return 'granted';
    };
    let current: Pick<PushSubscription, 'options' | 'unsubscribe'> & { toJSON?: () => typeof subscription } | null = {
      options: { applicationServerKey: new ArrayBuffer(65), userVisibleOnly: true },
      toJSON: () => subscription,
      unsubscribe: async () => { current = null; return true; },
    };
    Object.defineProperty(navigator.serviceWorker, 'getRegistration', { value: async () => ({
      active: true,
      pushManager: {
        subscribe: async ({ userVisibleOnly, applicationServerKey }) => {
          if (current || !userVisibleOnly || !(applicationServerKey instanceof Uint8Array) || applicationServerKey.length !== 65) {
            throw new Error('Expected a visible subscription with an uncompressed P-256 key');
          }
          current = {
            options: { applicationServerKey: applicationServerKey.buffer, userVisibleOnly },
            unsubscribe: async () => { current = null; return true; },
            toJSON: () => subscription,
          };
          localStorage.subscribed = JSON.stringify([...applicationServerKey]);
          return current;
        },
        getSubscription: async () => localStorage.subscribed ? {
          options: { applicationServerKey: new Uint8Array(JSON.parse(localStorage.subscribed)).buffer },
          toJSON: () => subscription,
          unsubscribe: async () => {
            localStorage.removeItem('subscribed');
            current = null;
            return true;
          },
        } : current,
      },
    }) });
  }, { subscription, jwt });
  return { headers, url, subscription };
}

test('disabled Web Push stays hidden without a previous binding', async ({ page, request }) => {
  const { jwt } = await createTestAddress(request, 'pushoff');
  try {
    await page.addInitScript(jwt => {
      if (localStorage.getItem('jwt') === null) localStorage.setItem('jwt', jwt);
      const getItem = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key) {
        if (key === 'webPushBindings') sessionStorage.pushRead = '1';
        return getItem.call(this, key);
      };
    }, jwt);
    const calls: string[] = [];
    page.on('request', r => { if (r.url().includes('/api/web_push')) calls.push(r.url()); });
    await page.goto(FRONTEND_URL + '/en/');
    await page.getByText('Mailbox Settings', { exact: true }).click();
    await expect(page.getByRole('button', { name: 'Credentials & Connection Methods' })).toBeVisible();
    await expect(page.getByText('New mail notifications')).toHaveCount(0);
    await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new Event('online'));
    });
    expect(await page.evaluate(() => sessionStorage.pushRead)).toBeUndefined();
    expect(await page.evaluate(() => localStorage.webPushBindings)).toBeUndefined();
    const logout = { name: 'Log Out of Mailbox', exact: true };
    await page.getByRole('button', logout).click();
    await Promise.all([page.waitForEvent('load'), page.getByRole('dialog').getByRole('button', logout).click()]);
    expect(await page.evaluate(() => localStorage.jwt)).toBe('');
    expect(calls).toEqual([]);
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('notification links open the requested mail and preserve simple mode', async ({ page, request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushlink');
  try {
    await seedTestMail(request, address, { subject: 'Notification target' });
    const headers = { Authorization: 'Bearer ' + jwt };
    const inbox = await request.get(WORKER_URL + '/api/mails?limit=1&offset=0', { headers });
    const { id } = (await inbox.json()).results[0];
    await seedTestMail(request, address, { subject: 'Newer mail' });
    await page.goto(FRONTEND_URL + '/en/user');
    await page.evaluate(token => {
      localStorage.jwt = token;
      localStorage.useSimpleIndex = 'true';
      sessionStorage.indexTab = 'accountSettings';
    }, jwt);
    await page.goto(FRONTEND_URL + '/en/?mail_id=' + id);
    await expect(page.getByText('Notification target', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Newer mail', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Simple Mode', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Exit Simple' })).toBeVisible();
    expect(new URL(page.url()).searchParams.has('mail_id')).toBe(false);
    await expect(page.getByText('Newer mail', { exact: true }).first()).toBeVisible();
    const deleted = await request.delete(WORKER_URL + '/api/mails/' + id, { headers });
    expect(deleted.ok()).toBeTruthy();
    await page.goto(FRONTEND_URL + '/en/?mail_id=' + id);
    await expect(page.getByText('Message not found in this mailbox.', { exact: false })).toBeVisible();
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('blocked local storage does not interrupt mailbox initialization', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(FRONTEND_URL + '/en/user');
  const mailbox = page.getByRole('button', { name: 'Mailbox', exact: true });
  await expect(mailbox).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); },
    });
  });
  await mailbox.click();
  await expect(page.getByRole('button', { name: 'Create Email Address', exact: true })).toBeVisible();
  await expect(page.getByText('New mail notifications')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('mail notifications require opt-in and stale devices cannot renew or unbind a replacement', async ({ page, request }) => {
  const { address, jwt } = await createTestAddress(request, 'push');
  try {
    const { headers, url, subscription } = await mockPush(page, jwt);
    const calls: string[] = [];
    page.on('request', r => { if (r.url().endsWith('/api/web_push')) calls.push(r.method()); });
    await page.goto(FRONTEND_URL + '/en/');
    await page.getByText('Mailbox Settings', { exact: true }).click();
    const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    await expect(toggle).toHaveAccessibleName('Enable');
    expect(await page.evaluate(() => localStorage.asked)).toBeUndefined();
    expect(calls).toEqual([]);
    await toggle.click();
    const prompt = page.getByRole('dialog');
    await expect(prompt).toContainText(`This device will receive new mail notifications for ${address}.`);
    await prompt.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(prompt).toBeHidden();
    expect(await page.evaluate(() => localStorage.asked)).toBeUndefined();
    expect(calls).toEqual([]);
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await expect(toggle).toBeEnabled();
    expect(await page.evaluate(() => localStorage.asked)).toBe('1');
    const old = await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a], address);
    expect(old.expiresAt - old.renewAt).toBe(30 * 86400000);
    const checked = page.waitForResponse(r => r.url().endsWith('/api/web_push/check'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(await (await checked).json()).toEqual({ active: true });
    await expect(toggle).toHaveAccessibleName('Disable');

    const invalid = { ...subscription, endpoint: 'https://fcm.googleapis.com.example.org/fcm/send/test' };
    expect((await request.post(url, { headers, data: { address, subscription: invalid } })).status()).toBe(400);
    expect((await request.post(url, { headers, data: { address, subscription, bindingId: 'invalid' } })).status()).toBe(400);
    const newer = await (await request.post(url, { headers, data: { address, subscription } })).json();
    expect(newer.bindingId).not.toBe(old.bindingId);
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(toggle).toHaveAccessibleName('Enable');
    expect(calls).toEqual(['POST']);
    expect(await page.evaluate(() => localStorage.asked)).toBe('1');
    expect((await request.delete(url, { headers, data: { address, bindingId: old.bindingId } })).ok()).toBeTruthy();
    const renew = async (bindingId: string) =>
      (await request.put(url, { headers, data: { address, bindingId, subscription } })).json();
    expect(await renew(old.bindingId)).toBeNull();
    expect((await renew(newer.bindingId)).bindingId).toBe(newer.bindingId);
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Enable');
    expect(calls).toEqual(['POST', 'POST', 'DELETE']);

    // Let D1 commit, then drop the HTTP response before the browser sees it.
    const loseResponse = async (method: string) => {
      await page.route('**/api/web_push', async route => {
        expect(route.request().method()).toBe(method);
        if (method === 'POST') expect((await readBinding()).bindingId).toBe(route.request().postDataJSON().bindingId);
        const response = await route.fetch();
        expect(response.ok()).toBeTruthy();
        expect((await response.json()).bindingId).toBe(route.request().postDataJSON().bindingId);
        await route.abort();
      }, { times: 1 });
    };
    const readBinding = () => page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a], address);
    await loseResponse('POST');
    await page.route('**/api/web_push/check', route => route.abort(), { times: 1 });
    await enablePush(toggle);
    await expect(page.getByText('Subscription unconfirmed.', { exact: false })).toBeVisible();
    await expect(toggle).toHaveAccessibleName('Disable');
    const unconfirmed = await readBinding();
    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Enable');
    const cancelled = await request.post(url + '/check', { headers, data: { address, bindingId: unconfirmed.bindingId } });
    expect(await cancelled.json()).toEqual({ active: false });

    await loseResponse('POST');
    await enablePush(toggle);
    await expect.poll(async () => (await readBinding())?.expiresAt).toBeGreaterThan(0);
    await expect(toggle).toHaveAccessibleName('Disable');
    const saved = await readBinding();

    await page.clock.setFixedTime(saved.renewAt + 1000);
    await loseResponse('PUT');
    const lost = page.waitForEvent('requestfailed', r => r.method() === 'PUT' && r.url().endsWith('/api/web_push'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await lost;
    await expect(toggle).toBeEnabled();
    await page.clock.setFixedTime(saved.expiresAt + 1000);
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect.poll(async () => (await readBinding())?.expiresAt).toBeGreaterThan(saved.expiresAt);
    expect((await readBinding()).bindingId).toBe(saved.bindingId);
    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Enable');
    const status = await request.post(url + '/check', { headers, data: { address, bindingId: saved.bindingId } });
    expect(await status.json()).toEqual({ active: false });

    await page.reload();
    await page.getByText('Mailbox Settings', { exact: true }).click();
    const attempts = calls.length;
    await page.evaluate(() => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'webPushBindings') throw new DOMException('Storage full', 'QuotaExceededError');
        setItem.call(this, key, value);
      };
    });
    await enablePush(toggle);
    await expect(page.getByText('Could not update notifications. Try again.')).toBeVisible();
    await expect(toggle).toHaveAccessibleName('Enable');
    expect(calls).toHaveLength(attempts);
  } finally {
    await deleteAddress(request, jwt);
  }
});

for (const action of ['disable', 'logout']) {
  test(`paused Web Push allows ${action} without renewing the binding`, async ({ page, request }) => {
    const { address, jwt } = await createTestAddress(request, 'pushpause');
    try {
      const { headers, url } = await mockPush(page, jwt);
      await page.goto(FRONTEND_URL + '/en/');
      const settings = page.getByText('Mailbox Settings', { exact: true });
      await settings.click();
      const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
      await enablePush(toggle);
      await expect(toggle).toHaveAccessibleName('Disable');
      await expect(toggle).toBeEnabled();
      const bindingId = await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a].bindingId, address);

      await page.context().setExtraHTTPHeaders({});
      const calls: string[] = [];
      page.on('request', r => { if (r.url().includes('/api/web_push')) calls.push(r.method()); });
      await page.reload();
      await settings.click();
      await expect(toggle).toHaveAccessibleName('Disable');
      expect(calls).toEqual([]);
      if (action === 'disable') {
        await toggle.click();
        await expect(toggle).toHaveCount(0);
        expect(await page.evaluate(() => localStorage.jwt)).toBe(jwt);
      } else {
        const logout = { name: 'Log Out of Mailbox', exact: true };
        await page.getByRole('button', logout).click();
        await Promise.all([page.waitForEvent('load'), page.getByRole('dialog').getByRole('button', logout).click()]);
        expect(await page.evaluate(() => localStorage.jwt)).toBe('');
      }
      expect(calls).toEqual(['DELETE']);
      expect(await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a], address)).toBeUndefined();
      const status = await request.post(url + '/check', { headers, data: { address, bindingId } });
      expect(await status.json()).toEqual({ active: false });
    } finally {
      await deleteAddress(request, jwt);
    }
  });
}

test('Telegram unbind waits for Web Push and revokes the current binding before clearing the session', async ({ page, request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushtg');
  const other = await createTestAddress(request, 'pushother');
  try {
    const initData = telegramInitData(Date.now());
    for (const token of [jwt, other.jwt]) {
      const bound = await request.post(WORKER_URL + '/telegram/bind_address', { data: { initData, jwt: token } });
      expect(bound.ok()).toBeTruthy();
    }
    await page.addInitScript(data => {
      Object.assign(window, { Telegram: { WebApp: { initData: data } } });
    }, initData);
    const { headers, url } = await mockPush(page, jwt);
    await page.goto(FRONTEND_URL + '/en/');
    await page.getByText('Mailbox Settings', { exact: true }).click();
    const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    const manage = page.getByRole('button', { name: 'Mailbox Management' });
    const unbind = (mailbox: string) => page.getByRole('row').filter({ hasText: mailbox })
      .getByRole('button', { name: 'Unbind Mail Address' }).click();
    const confirm = page.getByRole('button', { name: /Confirm$/ });

    // Pause registration before the local binding exists.
    const registering = Promise.withResolvers<Route>();
    await page.route('**/open_api/settings', route => registering.resolve(route), { times: 1 });
    await enablePush(toggle);
    const registration = await registering.promise;
    await page.keyboard.press('Escape');
    await manage.click();
    await unbind(address);
    await expect(confirm).toBeEnabled();
    await page.route('**/api/web_push', route => route.request().method() === 'DELETE'
      ? route.fulfill({ status: 503 }) : route.continue());
    await confirm.click();
    await registration.continue();
    await expect(page.getByText('Could not update notifications. Try again.')).toBeVisible();
    await page.unroute('**/api/web_push');
    await expect(confirm).toBeHidden();
    expect(await page.evaluate(() => localStorage.jwt)).toBe(jwt);

    const bindingId = await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a].bindingId, address);
    const check = async () => {
      const res = await request.post(url + '/check', { headers, data: { address, bindingId } });
      return res.json();
    };
    await unbind(other.address);
    await Promise.all([page.waitForEvent('load'), confirm.click()]);
    expect(await page.evaluate(() => localStorage.jwt)).toBe(jwt);
    expect(await check()).toEqual({ active: true });

    await manage.click();
    const checking = Promise.withResolvers<Route>();
    await page.route('**/api/web_push/check', route => checking.resolve(route), { times: 1 });
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    const checkRequest = await checking.promise;
    await unbind(address);
    await expect(confirm).toBeEnabled();
    const revoked = page.waitForResponse(r => r.url().endsWith('/api/web_push') && r.request().method() === 'DELETE');
    const unbound = page.waitForResponse(r => r.url().endsWith('/telegram/unbind_address'));
    const loaded = page.waitForEvent('load');
    await confirm.click();
    expect((await revoked).ok()).toBeTruthy();
    await checkRequest.continue();
    await loaded;
    expect((await unbound).ok()).toBeTruthy();
    expect(await page.evaluate(() => localStorage.jwt)).toBe('');
    expect(await check()).toEqual({ active: false });
  } finally {
    await deleteAddress(request, jwt);
    await deleteAddress(request, other.jwt);
  }
});

test('a mailbox expiring while Web Push is paused can still log out', async ({ page, request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushexpiry');
  const seedExpiry = async (expiresAt: number) => {
    const res = await request.post(WORKER_URL + '/__test/seed_mail', {
      data: { address, raw: 'Test', address_expires_at: new Date(expiresAt).toISOString() },
    });
    expect(res.ok()).toBeTruthy();
  };
  try {
    const expiresAt = Date.now() + 60000;
    await seedExpiry(expiresAt);
    await mockPush(page, jwt);
    await page.goto(FRONTEND_URL + '/en/');
    const settings = page.getByText('Mailbox Settings', { exact: true });
    await settings.click();
    const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    await enablePush(toggle);
    await expect(toggle).toBeEnabled();
    await expect(toggle).toHaveAccessibleName('Disable');
    const binding = () => page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a], address);
    expect((await binding()).expiresAt).toBe(expiresAt);
    await page.context().setExtraHTTPHeaders({});
    await page.reload();
    await settings.click();
    await expect(toggle).toHaveAccessibleName('Disable');
    await page.clock.setFixedTime(expiresAt + 1000);
    const logout = { name: 'Log Out of Mailbox', exact: true };
    await page.getByRole('button', logout).click();
    const confirm = page.getByRole('dialog').getByRole('button', logout);
    await page.route('**/api/web_push', route => route.fulfill({
      status: 401, body: 'Invalid address credential',
    }), { times: 1 });
    await confirm.click();
    await expect(page.getByText('Could not update notifications. Try again.')).toBeVisible();
    expect(await page.evaluate(() => localStorage.jwt)).toBe(jwt);
    expect((await binding()).expiresAt).toBe(expiresAt);
    await page.reload();
    await settings.click();
    await page.getByRole('button', logout).click();
    await page.route('**/api/web_push', route => route.fulfill({
      status: 401, json: { code: 'AUTH_SITE_PASSWORD_INVALID' },
    }), { times: 1 });
    await confirm.click();
    await expect(page.getByText('Could not update notifications. Try again.')).toBeVisible();
    expect(await page.evaluate(() => localStorage.jwt)).toBe(jwt);
    expect((await binding()).expiresAt).toBe(expiresAt);

    await page.reload();
    await settings.click();
    await seedExpiry(Date.now() - 1000);
    await page.getByRole('button', logout).click();
    const revoked = page.waitForResponse(r => r.url().endsWith('/api/web_push') && r.request().method() === 'DELETE');
    await Promise.all([page.waitForEvent('load'), confirm.click()]);
    expect((await revoked).status()).toBe(200);
    expect(await page.evaluate(() => localStorage.jwt)).toBe('');
    expect(await binding()).toBeUndefined();
  } finally {
    await request.delete(WORKER_URL + '/api/delete_address', {
      headers: { Authorization: 'Bearer ' + jwt, 'x-test-address-expiry-mode': 'off' },
    });
  }
});

for (const timing of ['before', 'after']) {
  test(`logout revokes a Web Push registration arriving ${timing} logout`, async ({ page, request }) => {
    const { address, jwt } = await createTestAddress(request, 'pushlate');
    try {
      const { headers, url } = await mockPush(page, jwt);
      await page.goto(FRONTEND_URL + '/en/');
      await page.getByText('Mailbox Settings', { exact: true }).click();
      const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
      // Replay the original request only after the browser has seen an inactive status.
      await page.route('**/api/web_push', route => route.abort(), { times: 1 });
      const post = page.waitForRequest(r => r.url().endsWith('/api/web_push') && r.method() === 'POST');
      const checked = page.waitForResponse(r => r.url().endsWith('/api/web_push/check'));
      await enablePush(toggle);
      const data = (await post).postDataJSON();
      expect(await (await checked).json()).toEqual({ active: false });
      await expect(page.getByText('Subscription unconfirmed.', { exact: false })).toBeVisible();
      await expect(toggle).toHaveAccessibleName('Disable');
      expect(await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a].bindingId, address)).toBe(data.bindingId);
      if (timing === 'before') expect((await request.post(url, { headers, data })).ok()).toBeTruthy();

      const logout = { name: 'Log Out of Mailbox', exact: true };
      await page.getByRole('button', logout).click();
      await Promise.all([page.waitForEvent('load'), page.getByRole('dialog').getByRole('button', logout).click()]);
      expect(await page.evaluate(() => localStorage.jwt)).toBe('');
      if (timing === 'after') expect((await request.post(url, { headers, data })).status()).toBe(409);
      const status = await request.post(url + '/check', { headers, data: { address, bindingId: data.bindingId } });
      expect(await status.json()).toEqual({ active: false });
    } finally {
      await deleteAddress(request, jwt);
    }
  });
}

test('logout from an older tab revokes a binding created in another tab', async ({ page, context, request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushtabs');
  try {
    const { headers, url } = await mockPush(page, jwt);
    await context.setExtraHTTPHeaders({});
    await page.goto(FRONTEND_URL + '/en/');
    await page.getByText('Mailbox Settings', { exact: true }).click();
    const logout = { name: 'Log Out of Mailbox', exact: true };
    await page.getByRole('button', logout).click();
    const confirm = page.getByRole('dialog').getByRole('button', logout);
    await expect(confirm).toBeVisible();

    await context.setExtraHTTPHeaders({ 'x-test-web-push': headers['x-test-web-push'] });
    const other = await context.newPage();
    await other.goto(FRONTEND_URL + '/en/');
    await other.getByText('Mailbox Settings', { exact: true }).click();
    const toggle = other.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await expect(toggle).toBeEnabled();
    const bindingId = await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a].bindingId, address);
    await Promise.all([page.waitForEvent('load'), confirm.click()]);
    expect(await page.evaluate(() => localStorage.jwt)).toBe('');
    expect(await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a], address)).toBeUndefined();
    const status = await request.post(url + '/check', { headers, data: { address, bindingId } });
    expect(await status.json()).toEqual({ active: false });
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('mailbox logout revokes its push binding before clearing the credential', async ({ page, request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushlogout');
  try {
    const { headers, url } = await mockPush(page, jwt);
    await page.goto(FRONTEND_URL + '/en/');
    await page.getByText('Mailbox Settings', { exact: true }).click();
    const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await expect(toggle).toBeEnabled();
    const bindingId = await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a].bindingId, address);
    const logout = { name: 'Log Out of Mailbox', exact: true };
    await page.getByRole('button', logout).click();
    const confirm = page.getByRole('dialog').getByRole('button', logout);
    await page.route('**/api/web_push', route => route.abort(), { times: 1 });
    await confirm.click();
    await expect(page.getByText('Could not update notifications. Try again.')).toBeVisible();
    expect(await page.evaluate(() => localStorage.jwt)).toBe(jwt);
    await Promise.all([page.waitForEvent('load'), confirm.click()]);
    expect(await page.evaluate(() => localStorage.jwt)).toBe('');
    expect(await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a], address)).toBeUndefined();
    expect(await page.evaluate(() => localStorage.subscribed)).toBeTruthy();
    const status = await request.post(url + '/check', { headers, data: { address, bindingId } });
    expect(await status.json()).toEqual({ active: false });
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('key rotation preserves a subscription still used by another mailbox', async ({ page, request }) => {
  const first = await createTestAddress(request, 'pushfirst');
  const second = await createTestAddress(request, 'pushsecond');
  try {
    const { url, headers } = await mockPush(page, first.jwt);
    const openMailbox = async (jwt: string) => {
      await page.goto(FRONTEND_URL + '/en/?jwt=' + jwt);
      await page.getByText('Mailbox Settings', { exact: true }).click();
    };
    const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    await openMailbox(first.jwt);
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await expect(toggle).toBeEnabled();
    const oldKey = await page.evaluate(() => localStorage.subscribed);
    const bindingId = await page.evaluate(a => JSON.parse(localStorage.webPushBindings)[a].bindingId, first.address);
    const nextKey = createECDH('prime256v1').generateKeys();
    await page.context().setExtraHTTPHeaders({ 'x-test-web-push': nextKey.toString('base64url') });
    await openMailbox(second.jwt);
    await enablePush(toggle);
    await expect(page.getByText('The push key changed.', { exact: false })).toBeVisible();
    await expect(toggle).toHaveAccessibleName('Enable');
    expect(await page.evaluate(() => localStorage.subscribed)).toBe(oldKey);
    const status = await request.post(url + '/check', { headers, data: { address: first.address, bindingId } });
    expect(await status.json()).toEqual({ active: true });

    await openMailbox(first.jwt);
    await expect(toggle).toHaveAccessibleName('Disable');
    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Enable');
    await openMailbox(second.jwt);
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await expect(toggle).toBeEnabled();
    expect(await page.evaluate(() => localStorage.subscribed)).toBe(JSON.stringify([...nextKey]));
  } finally {
    await deleteAddress(request, first.jwt);
    await deleteAddress(request, second.jwt);
  }
});

test('an old tab never replaces a newer shared push subscription after key rotation', async ({ page, request }) => {
  const { jwt } = await createTestAddress(request, 'pushrotate');
  try {
    await mockPush(page, jwt);
    await page.goto(FRONTEND_URL + '/en/');
    await page.getByText('Mailbox Settings', { exact: true }).click();
    const toggle = page.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await expect(toggle).toBeEnabled();

    const nextKey = createECDH('prime256v1').generateKeys();
    await page.context().setExtraHTTPHeaders({ 'x-test-web-push': nextKey.toString('base64url') });
    const sharedKey = JSON.stringify([...nextKey]);
    await page.evaluate(key => { localStorage.subscribed = key; }, sharedKey);
    const checked = page.waitForResponse(r => r.url().endsWith('/api/web_push/check'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    expect((await checked).ok()).toBeTruthy();
    await expect(toggle).toBeEnabled();
    expect(await page.evaluate(() => localStorage.subscribed)).toBe(sharedKey);

    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Enable');
    await enablePush(toggle);
    await expect(toggle).toHaveAccessibleName('Disable');
    await expect(toggle).toBeEnabled();
    expect(await page.evaluate(() => localStorage.subscribed)).toBe(sharedKey);
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('mail notifications survive closing the registering tab and concurrent opt-in', async ({ page, context, request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushtabs');
  try {
    const { headers, url } = await mockPush(page, jwt);
    const openSettings = async (tab: Page) => {
      await tab.goto(FRONTEND_URL + '/en/');
      await tab.getByText('Mailbox Settings', { exact: true }).click();
      return tab.getByRole('group', { name: 'New mail notifications' }).getByRole('button');
    };
    const other = await context.newPage();
    const first = await openSettings(page);
    const second = await openSettings(other);
    const ids: string[] = [];
    context.on('request', r => {
      if (r.method() === 'POST' && r.url().endsWith('/api/web_push')) ids.push(r.postDataJSON().bindingId);
    });

    // Queue both user actions before either tab can submit its registration.
    await page.evaluate(() => new Promise<void>(ready => {
      navigator.locks.request('webPushBindings', () => new Promise<void>(resolve => {
        window.addEventListener('release-push', () => resolve(), { once: true });
        ready();
      }));
    }));
    await Promise.all([enablePush(first), enablePush(second)]);
    await expect(first).toBeDisabled();
    await expect(second).toBeDisabled();
    await page.evaluate(() => window.dispatchEvent(new Event('release-push')));
    for (const toggle of [first, second]) {
      await expect(toggle).toBeEnabled();
      await expect(toggle).toHaveAccessibleName('Disable');
    }
    expect(ids).toHaveLength(1);
    await second.click();
    await expect(first).toHaveAccessibleName('Enable');

    // Commit in D1, then close the tab before it can handle the response.
    const committed = Promise.withResolvers<string>();
    await page.route('**/api/web_push', async route => {
      const response = await route.fetch();
      committed.resolve((await response.json()).bindingId);
    });
    await enablePush(first);
    const bindingId = await committed.promise;
    await page.close();
    await other.reload();
    await expect.poll(() => other.evaluate(a => JSON.parse(localStorage.webPushBindings)[a], address))
      .toMatchObject({ bindingId, expiresAt: expect.any(Number) });
    await other.getByText('Mailbox Settings', { exact: true }).click();
    await expect(second).toHaveAccessibleName('Disable');
    await second.click();
    await expect(second).toHaveAccessibleName('Enable');
    const status = await request.post(url + '/check', { headers, data: { address, bindingId } });
    expect(await status.json()).toEqual({ active: false });
  } finally {
    await deleteAddress(request, jwt);
  }
});
