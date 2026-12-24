import { expect, test } from '@playwright/test';
import { createDecipheriv, createECDH, generateKeyPairSync, hkdfSync, randomBytes, verify } from 'node:crypto';
import { createTestAddress, deleteAddress, TEST_DOMAIN, WORKER_URL_ENV_OFF } from '../../fixtures/test-helpers';

function decryptPush(body: Buffer, receiver: ReturnType<typeof createECDH>, auth: Buffer) {
  const salt = body.subarray(0, 16);
  expect(body.readUInt32BE(16)).toBe(4096);
  expect(body[20]).toBe(65);
  const sender = body.subarray(21, 86);
  const info = Buffer.concat([Buffer.from('WebPush: info\0'), receiver.getPublicKey(), sender]);
  const ikm = hkdfSync('sha256', receiver.computeSecret(sender), auth, info, 32);
  const key = hkdfSync('sha256', ikm, salt, 'Content-Encoding: aes128gcm\0', 16);
  const iv = hkdfSync('sha256', ikm, salt, 'Content-Encoding: nonce\0', 12);
  const decipher = createDecipheriv('aes-128-gcm', Buffer.from(key), Buffer.from(iv));
  decipher.setAuthTag(body.subarray(-16));
  const plaintext = Buffer.concat([decipher.update(body.subarray(86, -16)), decipher.final()]);
  expect(plaintext.at(-1)).toBe(2);
  return JSON.parse(plaintext.subarray(0, -1).toString());
}

test('Web Push accepts 4096 bytes and rejects larger bodies with 413', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'pushlimit');
  const headers = { 'x-test-web-push': 'enabled', Authorization: 'Bearer ' + jwt, 'Content-Type': 'application/json' };
  try {
    const data = JSON.stringify({ address, bindingId: 'missing' }).padEnd(4096);
    expect((await request.post('/api/web_push/check', { headers, data })).status()).toBe(200);
    expect((await request.post('/api/web_push/check', { headers, data: data + ' ' })).status()).toBe(413);
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('Web Push registers, checks and delivers without address expiry enabled', async ({ request }) => {
  test.skip(!WORKER_URL_ENV_OFF, 'WORKER_URL_ENV_OFF is not configured');
  const base = WORKER_URL_ENV_OFF;
  const { address, jwt, address_id } = await createTestAddress(request, 'pushnoexpiry', TEST_DOMAIN, base);
  const vapid = createECDH('prime256v1');
  const headers = { 'x-test-web-push': vapid.generateKeys('base64url'), Authorization: 'Bearer ' + jwt };
  const subscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/noexpiry',
    keys: { p256dh: createECDH('prime256v1').generateKeys('base64url'), auth: randomBytes(16).toString('base64url') },
  };
  try {
    const res = await request.post(base + '/api/web_push', { headers, data: { address, subscription } });
    expect(res.ok()).toBe(true);
    const { bindingId } = await res.json();
    const check = await request.post(base + '/api/web_push/check', { headers, data: { address, bindingId } });
    expect(await check.json()).toEqual({ active: true });
    const mail = await request.post(base + '/__test/receive_mail', {
      headers: { ...headers, 'x-test-web-push-private': vapid.getPrivateKey('base64url') },
      data: { from: 'sender@example.com', to: address, raw: 'Subject: Test\r\n\r\nHello' },
    });
    expect(await mail.json()).toMatchObject({ success: true, pushes: [{ url: subscription.endpoint }] });
  } finally {
    await request.delete(base + '/admin/delete_address/' + address_id);
  }
});

test('the same binding ID is isolated by mailbox on renewal and removal', async ({ request }) => {
  const first = await createTestAddress(request, 'pushfirst');
  const second = await createTestAddress(request, 'pushsecond');
  const bindingId = crypto.randomUUID();
  const subscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/shared',
    keys: { p256dh: createECDH('prime256v1').generateKeys('base64url'), auth: randomBytes(16).toString('base64url') },
  };
  const options = ({ address, jwt }: typeof first) => ({
    headers: { 'x-test-web-push': 'enabled', Authorization: 'Bearer ' + jwt },
    data: { address, bindingId, subscription },
  });
  try {
    for (const mailbox of [first, second]) {
      const result = await request.post('/api/web_push', options(mailbox));
      expect(await result.json()).toMatchObject({ bindingId });
    }
    const pending = { ...options(first), data: { address: first.address, bindingId, unconfirmed: true } };
    expect((await request.delete('/api/web_push', pending)).ok()).toBeTruthy();
    const removed = await request.put('/api/web_push', options(first));
    expect(await removed.json()).toBeNull();
    const renewed = await request.put('/api/web_push', options(second));
    expect(await renewed.json()).toMatchObject({ bindingId });
    const check = await request.post('/api/web_push/check', options(first));
    expect(await check.json()).toEqual({ active: false });
    const replacement = { ...options(first), data: { ...options(first).data, bindingId: crypto.randomUUID() } };
    expect((await request.post('/api/web_push', replacement)).ok()).toBeTruthy();
    expect((await request.post('/api/web_push', options(first))).status()).toBe(409);
    expect(await (await request.post('/api/web_push/check', replacement)).json()).toEqual({ active: true });
    expect((await request.post('/api/web_push', options(second))).ok()).toBeTruthy();
  } finally {
    await deleteAddress(request, first.jwt);
    await deleteAddress(request, second.jwt);
  }
});

test('a mailbox recreated during forwarding only receives pushes for its own mail', async ({ request }) => {
  const { address, jwt, address_id } = await createTestAddress(request, 'pushowner');
  const vapid = createECDH('prime256v1');
  const headers = {
    'x-test-web-push': vapid.generateKeys('base64url'),
    'x-test-web-push-private': vapid.getPrivateKey('base64url'),
  };
  const subscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/owner',
    keys: { p256dh: createECDH('prime256v1').generateKeys('base64url'), auth: randomBytes(16).toString('base64url') },
  };
  const receive = async (recreate: boolean) => {
    const res = await request.post('/__test/receive_mail', {
      headers: { ...headers, ...(recreate ? { 'x-test-recreate-push-mailbox': '1' } : {}) },
      data: {
        from: 'sender@example.com', to: address, raw: 'Subject: Private mail\r\n\r\nMailbox contents',
        forward_address_list: ['forward@example.org'],
      },
    });
    const result = await res.json();
    expect(result).toMatchObject({ success: true, forwardedTo: ['forward@example.org'] });
    return result.pushes;
  };
  let ownerId = address_id;
  try {
    const res = await request.post('/api/web_push', {
      headers: { ...headers, Authorization: 'Bearer ' + jwt }, data: { address, subscription },
    });
    expect(res.ok()).toBe(true);
    const oldPushes = await receive(true);
    const list = await request.get('/admin/address', { params: { limit: 1, offset: 0, query: address } });
    const [owner] = (await list.json()).results;
    expect(owner.name).toBe(address);
    ownerId = owner.id;
    expect(ownerId).not.toBe(address_id);
    expect(oldPushes).toEqual([]);
    expect(await receive(false)).toMatchObject([{ url: subscription.endpoint }]);
  } finally {
    await request.delete('/admin/delete_address/' + ownerId);
  }
});

test('Web Push skips originals marked for deletion and stops delivery to gone endpoints', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'notify');
  const vapid = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const { x, y, d } = vapid.privateKey.export({ format: 'jwk' });
  const publicKey = Buffer.concat([Buffer.from([4]), Buffer.from(x!, 'base64url'), Buffer.from(y!, 'base64url')]).toString('base64url');
  const receiver = createECDH('prime256v1');
  const auth = randomBytes(16);
  const keys = { p256dh: receiver.generateKeys('base64url'), auth: auth.toString('base64url') };
  const headers = { 'x-test-web-push': publicKey, Authorization: 'Bearer ' + jwt };
  const subscribe = async (endpoint: string) => {
    const res = await request.post('/api/web_push', { headers, data: { address, subscription: { endpoint, keys } } });
    expect(res.ok()).toBeTruthy();
    return (await res.json()).bindingId;
  };
  const receive = async ({ deleteOriginal = false, failDelete = false, content = 'Subject: Push test\r\n\r\nTest message' } = {}) => {
    const from = 'sender@example.com';
    const res = await request.post('/__test/receive_mail', {
      headers: {
        'x-test-web-push': publicKey,
        'x-test-web-push-private': d!,
        ...(failDelete ? { 'x-test-forward-failure': 'delete' } : {}),
      },
      data: {
        from, to: address, raw: `From: Test <${from}>\r\nTo: ${address}\r\n${content}`, extract_mode: 'local',
        subdomain_forward_address_list: deleteOriginal ? [{ forward: 'forward@example.org', deleteOriginal }] : [],
      },
    });
    expect(res.ok()).toBeTruthy();
    const result = await res.json();
    expect(result.success).toBe(true);
    if (deleteOriginal) expect(result.forwardedTo).toEqual(['forward@example.org']);
    return result.pushes;
  };
  try {
    expect(await receive()).toEqual([]);
    const url = 'https://fcm.googleapis.com/fcm/send/test';
    const paused = {
      headers: { Authorization: headers.Authorization },
      data: { address, bindingId: await subscribe(url), subscription: { endpoint: url, keys } },
    };
    expect((await request.post('/api/web_push', paused)).status()).toBe(404);
    expect((await request.put('/api/web_push', paused)).status()).toBe(404);
    expect((await request.post('/api/web_push/check', paused)).status()).toBe(404);
    const wrongMailbox = { ...paused, data: { ...paused.data, address: 'other@example.com' } };
    expect((await request.delete('/api/web_push', wrongMailbox)).status()).toBe(409);
    expect((await request.delete('/api/web_push', paused)).ok()).toBeTruthy();
    const restored = await request.post('/api/web_push/check', { headers, data: paused.data });
    expect(await restored.json()).toEqual({ active: false });

    await subscribe(url);
    expect(await receive({ deleteOriginal: true })).toEqual([]);
    expect(await receive({
      deleteOriginal: true, failDelete: true, content: 'Subject: Delete failed\r\n\r\nStill stored',
    })).toEqual([]);
    const retained = await request.get('/api/mails?limit=1&offset=0', { headers });
    expect((await retained.json()).results[0].raw).toContain('Still stored');
    const pushes = await receive();
    expect(pushes).toMatchObject([{ url, method: 'POST', redirect: 'manual', encoding: 'aes128gcm', ttl: '3600' }]);
    const [, token, key] = pushes[0].authorization.match(/^vapid t=([^,]+), k=(.+)$/);
    expect(key).toBe(publicKey);
    const [header, payload, signature] = token.split('.');
    expect(JSON.parse(Buffer.from(header, 'base64url').toString()).alg).toBe('ES256');
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
    expect(claims).toMatchObject({ aud: new URL(url).origin, sub: 'mailto:test@example.com' });
    expect(claims.exp).toBeGreaterThan(Date.now() / 1000);
    expect(verify('sha256', Buffer.from(header + '.' + payload), {
      key: vapid.publicKey, dsaEncoding: 'ieee-p1363',
    }, Buffer.from(signature, 'base64url'))).toBe(true);
    const latest = await request.get('/api/mails?limit=1&offset=0', { headers });
    expect(decryptPush(Buffer.from(pushes[0].body), receiver, auth)).toEqual({
      mailId: (await latest.json()).results[0].id, title: 'Push test', body: 'Test <sender@example.com>\nTest message',
    });

    const expired = 'https://fcm.googleapis.com/fcm/send/expired';
    const bindingId = await subscribe(expired);
    const check = async () => (await request.post('/api/web_push/check', { headers, data: { address, bindingId } })).json();
    expect(await check()).toEqual({ active: true });
    expect(await receive()).toMatchObject([{ url: expired }]);
    expect(await check()).toEqual({ active: false });
    expect(await receive()).toEqual([]);
    const inbox = await request.get('/api/mails?limit=10&offset=0', { headers });
    expect((await inbox.json()).results).toHaveLength(5);

    await subscribe(url);
    const [code] = await receive({ content: 'Subject: Sign in\r\n\r\nYour verification code is 482913' });
    expect(code).toMatchObject({ url });
    expect(decryptPush(Buffer.from(code.body), receiver, auth)).toMatchObject({
      title: 'Sign in', body: '482913\nTest <sender@example.com>',
    });
    const [html] = await receive({ content: 'Content-Type: text/html; charset=utf-8\r\n\r\n<p>' + '你'.repeat(140) + '</p>' });
    expect(decryptPush(Buffer.from(html.body), receiver, auth)).toMatchObject({
      title: '', body: 'Test <sender@example.com>\n' + '你'.repeat(99) + '…',
    });
    const [shortHtml] = await receive({
      content: 'Content-Type: text/html; charset=utf-8\r\n\r\n' +
        `<p>Visible</p><img alt="price > 10" src="x"><span title='a < b > c'>Body &amp; text</span>`,
    });
    expect(decryptPush(Buffer.from(shortHtml.body), receiver, auth).body).toBe('Test <sender@example.com>\nVisible Body & text');
    const [markupInAttributes] = await receive({
      content: 'Content-Type: text/html; charset=utf-8\r\n\r\n' +
        `<head><title>Hidden</title></head><!-- hidden --><img alt="<!--"><p>Visible</p><span title='<style>'>Body</span>`,
    });
    expect(decryptPush(Buffer.from(markupInAttributes.body), receiver, auth).body).toBe('Test <sender@example.com>\nVisible Body');
    const [comparisons] = await receive({
      content: 'Content-Type: text/html; charset=utf-8\r\n\r\n<p>1 < 2 and 3 > 2 &amp; 4 &lt; 5 &gt; 3</p>',
    });
    expect(decryptPush(Buffer.from(comparisons.body), receiver, auth).body).toBe('Test <sender@example.com>\n1 < 2 and 3 > 2 & 4 < 5 > 3');
    const [longHtml] = await receive({
      content: 'Content-Type: text/html; charset=utf-8\r\n\r\n' + '<p>First</p>'.padEnd(8192) + '<p>Beyond preview</p>',
    });
    const preview = decryptPush(Buffer.from(longHtml.body), receiver, auth);
    expect(preview.body).toBe('Test <sender@example.com>\nFirst');
    const original = await request.get(`/api/mail/${preview.mailId}`, { headers });
    expect((await original.json()).raw).toContain('Beyond preview');
    for (const attrs of ['', 'alt="price > 10"', "alt='price < 10'"]) {
      const [image] = await receive({
        content: 'Content-Type: text/html; charset=utf-8\r\n\r\n' +
          `<p>Visible</p><img ${attrs} src="https://example.com/${'a'.repeat(8192)}">`,
      });
      expect(decryptPush(Buffer.from(image.body), receiver, auth).body).toBe('Test <sender@example.com>\nVisible');
    }
    for (const tag of ['style', 'head', 'script', 'svg']) {
      const [truncated] = await receive({
        content: 'Content-Type: text/html; charset=utf-8\r\n\r\n' +
          `<p>Visible</p><${tag}>${'hidden'.repeat(1500)}</${tag}>`,
      });
      expect(decryptPush(Buffer.from(truncated.body), receiver, auth).body).toBe('Test <sender@example.com>\nVisible');
    }
    const activeId = await subscribe(url);
    const seed = await request.post('/__test/seed_mail', {
      data: { address, raw: 'Test', address_expires_at: '2020-01-01 00:00:00' },
    });
    expect(seed.ok()).toBeTruthy();
    expect((await request.get('/api/settings', { headers })).status()).toBe(401);
    expect(await receive()).toEqual([]);
    const data = { address, bindingId: activeId, subscription: { endpoint: url, keys } };
    expect((await request.post('/api/web_push', { headers, data })).status()).toBe(401);
    expect((await request.put('/api/web_push', { headers, data })).status()).toBe(401);
    expect((await request.post('/api/web_push/check', { headers, data })).status()).toBe(401);
    expect((await request.delete('/api/web_push', { data })).status()).toBe(401);
    expect((await request.delete('/api/web_push', wrongMailbox)).status()).toBe(409);
    const checkBinding = async () => {
      const res = await request.post('/api/web_push/check', {
        headers: { ...headers, 'x-test-address-expiry-mode': 'off' }, data,
      });
      return res.json();
    };
    expect((await request.delete('/api/web_push', paused)).ok()).toBeTruthy();
    expect(await checkBinding()).toEqual({ active: true });
    expect((await request.delete('/api/web_push', { headers: paused.headers, data })).ok()).toBeTruthy();
    expect(await checkBinding()).toEqual({ active: false });
  } finally {
    const cleanup = await request.delete('/api/delete_address', {
      headers: { ...headers, 'x-test-address-expiry-mode': 'off' },
    });
    expect(cleanup.ok()).toBeTruthy();
  }
});
