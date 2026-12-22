import { expect, test } from '@playwright/test';
import { sign } from 'hono/jwt';
import { WORKER_URL, createTestAddress, deleteAddress, seedTestMail } from '../../fixtures/test-helpers';

const privateSite = { 'x-test-site-passwords': '["site-pass"]' };
const enabled = { ...privateSite, 'x-test-allow-inbox-jwt': 'true' };
const url = (path: string) => WORKER_URL + path;

test('inbox access requires explicit opt-in and a valid, current mailbox', async ({ request }) => {
  const { jwt, address, address_id } = await createTestAddress(request, 'inbox-auth');
  const identity = { address, address_id };
  const secret = 'e2e-test-secret-key';
  const denied = async (headers: Record<string, string>) => {
    const settings = await request.get(url('/open_api/settings'), { headers });
    expect(await settings.json()).toMatchObject({ needAuth: true });
    const mails = await request.get(url('/api/mails?limit=1&offset=0'), { headers });
    expect(mails.status()).toBe(401);
    expect(await mails.json()).toMatchObject({ code: 'AUTH_SITE_PASSWORD_INVALID' });
  };
  try {
    await denied({ ...privateSite, Authorization: `Bearer ${jwt}` });
    await denied({ ...enabled, 'x-test-allow-inbox-jwt': 'false', Authorization: `Bearer ${jwt}` });
    await denied(enabled);
    const now = Math.floor(Date.now() / 1000);
    const expiring = await sign({ ...identity, type: 'address_password_login', iat: now, exp: now + 3600 }, secret);
    const session = await request.get(url('/api/settings'), {
      headers: { ...enabled, Authorization: `Bearer ${expiring}` },
    });
    expect(await session.json()).toEqual({ address });
    for (const token of [
      'invalid',
      await sign(identity, 'different-test-key'),
      await sign({ ...identity, exp: 1 }, secret),
      await sign({ ...identity, type: 'user' }, secret),
      await sign({ ...identity, address_id: address_id + 1 }, secret),
    ]) {
      await denied({ ...enabled, Authorization: `Bearer ${token}` });
    }
  } finally {
    await deleteAddress(request, jwt);
  }
  await denied({ ...enabled, Authorization: `Bearer ${jwt}` });
});

test('a private mailbox link only grants reads of its own inbox', async ({ request }) => {
  const mailbox = await createTestAddress(request, 'inbox-link');
  const other = await createTestAddress(request, 'inbox-other');
  const headers = { ...enabled, Authorization: `Bearer ${mailbox.jwt}` };
  try {
    await seedTestMail(request, mailbox.address, { subject: 'Inbox access' });
    const settings = await request.get(url('/open_api/settings'), { headers });
    expect(await settings.json()).toMatchObject({
      needAuth: false, enableMailReadStatus: false, disableUserSystem: true,
    });
    expect(await (await request.get(url('/api/settings'), { headers })).json()).toEqual({
      address: mailbox.address,
    });
    for (const prefix of ['', 'parsed_']) {
      const inbox = await request.get(url(`/api/${prefix}mails?limit=10&offset=0`), { headers });
      const { results } = await inbox.json();
      expect(results).toHaveLength(1);
      const path = url(`/api/${prefix}mail/${results[0].id}`);
      const message = await request.get(path, { headers });
      expect(await message.json()).toMatchObject({ address: mailbox.address });
      const unrelated = await request.get(path, {
        headers: { ...enabled, Authorization: `Bearer ${other.jwt}` },
      });
      expect(await unrelated.json()).toBeNull();
    }
    for (const [method, path] of [
      ['POST', '/api/new_address'], ['POST', '/api/address_login'], ['POST', '/api/send_mail'],
      ['PATCH', '/api/mails/1/read'], ['DELETE', '/api/mails/1'], ['DELETE', '/api/delete_address'],
      ['GET', '/api/sendbox'], ['GET', '/api/mails/custom-model'], ['GET', '/api/webhook/settings'],
      ['GET', '/admin/db_version'], ['GET', '/user_api/settings'], ['GET', '/health_check'],
    ]) {
      const response = await request.fetch(url(path), { method, headers });
      expect(response.status(), path).toBe(401);
      expect(await response.json()).toMatchObject({ code: 'AUTH_SITE_PASSWORD_INVALID' });
    }
    const full = await request.get(url('/api/settings'), { headers: { ...headers, 'x-custom-auth': 'site-pass' } });
    expect(await full.json()).toHaveProperty('send_balance');
  } finally {
    await deleteAddress(request, mailbox.jwt);
    await deleteAddress(request, other.jwt);
  }
});
