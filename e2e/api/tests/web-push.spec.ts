import { expect, test } from '@playwright/test';
import { createDecipheriv, createECDH, generateKeyPairSync, hkdfSync, randomBytes, verify } from 'node:crypto';
import { createTestAddress, deleteAddress } from '../../fixtures/test-helpers';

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

test('only retained mail triggers Web Push and a gone endpoint stops delivery', async ({ request }) => {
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
    await subscribe(url);
    expect(await receive({ deleteOriginal: true })).toEqual([]);
    expect(await receive({ deleteOriginal: true, failDelete: true })).toMatchObject([{ url }]);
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
    const [longHtml] = await receive({
      content: 'Content-Type: text/html; charset=utf-8\r\n\r\n' + '<p>First</p>'.padEnd(8192) + '<p>Beyond preview</p>',
    });
    const preview = decryptPush(Buffer.from(longHtml.body), receiver, auth);
    expect(preview.body).toBe('Test <sender@example.com>\nFirst');
    const original = await request.get(`/api/mail/${preview.mailId}`, { headers });
    expect((await original.json()).raw).toContain('Beyond preview');
    const seed = await request.post('/__test/seed_mail', {
      data: { address, raw: 'Test', address_expires_at: '2020-01-01 00:00:00' },
    });
    expect(seed.ok()).toBeTruthy();
    expect((await request.get('/api/settings', { headers })).status()).toBe(401);
    expect(await receive()).toEqual([]);
  } finally {
    const cleanup = await request.delete('/api/delete_address', {
      headers: { ...headers, 'x-test-address-expiry-mode': 'off' },
    });
    expect(cleanup.ok()).toBeTruthy();
  }
});
