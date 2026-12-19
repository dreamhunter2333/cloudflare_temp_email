import { expect, test, type Page } from '@playwright/test';
import { createECDH, randomBytes } from 'node:crypto';
import { FRONTEND_URL, WORKER_URL, createTestAddress, deleteAddress } from '../../../fixtures/test-helpers';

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
    localStorage.setItem('jwt', jwt);
    let granted = !!localStorage.asked;
    Object.defineProperty(Notification, 'permission', { get: () => granted ? 'granted' : 'default' });
    Notification.requestPermission = async () => {
      granted = true;
      localStorage.asked = Number(localStorage.asked || 0) + 1;
      return 'granted';
    };
    let current: Pick<PushSubscription, 'options' | 'unsubscribe'> & { toJSON?: () => typeof subscription } | null = {
      options: { applicationServerKey: new ArrayBuffer(65), userVisibleOnly: true },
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
          localStorage.subscribed = '1';
          return current;
        },
        getSubscription: async () => localStorage.subscribed ? { toJSON: () => subscription } : current,
      },
    }) });
  }, { subscription, jwt });
  return { headers, url, subscription };
}

test('disabled Web Push leaves existing browser bindings untouched', async ({ page, request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushoff');
  try {
    const bindings = JSON.stringify({ [address]: { bindingId: 'previous' } });
    await page.addInitScript(({ jwt, bindings }) => {
      localStorage.setItem('jwt', jwt);
      localStorage.setItem('webPushBindings', bindings);
      const getItem = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key) {
        if (key === 'webPushBindings') sessionStorage.pushRead = '1';
        return getItem.call(this, key);
      };
    }, { jwt, bindings });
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
    expect(await page.evaluate(() => localStorage.webPushBindings)).toBe(bindings);
    expect(calls).toEqual([]);
  } finally {
    await deleteAddress(request, jwt);
  }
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
    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Disable');
    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Enable');
    expect(calls).toEqual(['POST', 'POST', 'DELETE']);

    await page.route('**/api/web_push', route => route.abort(), { times: 1 });
    const rejected = page.waitForResponse(r => r.url().endsWith('/api/web_push/check'));
    await toggle.click();
    expect(await (await rejected).json()).toEqual({ active: false });
    await expect(toggle).toBeEnabled();
    await expect(toggle).toHaveAccessibleName('Enable');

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
    await toggle.click();
    await expect(page.getByText('Subscription unconfirmed.', { exact: false })).toBeVisible();
    await expect(toggle).toHaveAccessibleName('Disable');
    const unconfirmed = await readBinding();
    await toggle.click();
    await expect(toggle).toHaveAccessibleName('Enable');
    const cancelled = await request.post(url + '/check', { headers, data: { address, bindingId: unconfirmed.bindingId } });
    expect(await cancelled.json()).toEqual({ active: false });

    await loseResponse('POST');
    await toggle.click();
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
    await toggle.click();
    await expect(page.getByText('Could not update notifications. Try again.')).toBeVisible();
    await expect(toggle).toHaveAccessibleName('Enable');
    expect(calls).toHaveLength(attempts);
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
    await Promise.all([first.click(), second.click()]);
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
    await first.click();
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
