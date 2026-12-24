import { expect, test, type APIRequestContext } from '@playwright/test';
import { createHmac } from 'node:crypto';
import { verify } from 'hono/jwt';

import { WORKER_URL, TEST_DOMAIN, createTestAddress, deleteAddress, seedTestMail, hashPassword } from '../../fixtures/test-helpers';

function signToken(payload: Record<string, unknown>) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', 'e2e-test-secret-key')
    .update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

for (const mode of ['default', 'password-only', 'password-disabled']) {
  test(`mailbox session issuance: ${mode}`, async ({ request }) => {
    const mailbox = await createTestAddress(request, 'password-policy');
    const headers = mode === 'default' ? {} : { 'x-test-address-password-mode': mode };
    const passwordOnly = mode === 'password-only';
    const password = hashPassword('mailbox-policy-password');
    try {
      const reset = await request.post(`${WORKER_URL}/api/address_change_password`, {
        headers: { Authorization: `Bearer ${mailbox.jwt}` }, data: { new_password: password },
      });
      expect(reset.ok()).toBe(true);
      const openSettings = await request.get(`${WORKER_URL}/open_api/settings`, { headers });
      expect(await openSettings.json()).toMatchObject({
        addressPasswordLoginOnly: passwordOnly, enableAddressPassword: mode !== 'password-disabled',
      });
      const credentialLogin = await request.post(`${WORKER_URL}/open_api/credential_login`, {
        headers, data: { credential: mailbox.jwt },
      });
      expect(credentialLogin.status()).toBe(200);
      for (const path of ['/api/settings', '/api/mails?limit=10&offset=0']) {
        const response = await request.get(`${WORKER_URL}${path}`, {
          headers: { ...headers, Authorization: `Bearer ${mailbox.jwt}` },
        });
        expect(response.status()).toBe(200);
      }
      const login = await request.post(`${WORKER_URL}/api/address_login`, {
        headers, data: { email: mailbox.address, password },
      });
      if (mode === 'password-disabled') {
        expect(login.status()).toBe(403);
        return;
      }
      expect(login.ok()).toBe(true);
      const { jwt } = await login.json();
      const settings = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { ...headers, Authorization: `Bearer ${jwt}` },
      });
      expect(settings.ok()).toBe(true);
      const mails = await request.get(`${WORKER_URL}/api/mails?limit=10&offset=0`, {
        headers: { ...headers, Authorization: `Bearer ${jwt}` },
      });
      expect(mails.ok()).toBe(true);
      const loginSettings = await settings.json();
      const loginPayload = await verify(jwt, 'e2e-test-secret-key', 'HS256');
      expect(loginSettings.address).toBe(mailbox.address);
      expect(loginSettings.new_address_token).toBeNull();
      if (passwordOnly) {
        expect(loginPayload.type).toBe('address_password_login');
        expect(Number(loginPayload.exp) - Number(loginPayload.iat)).toBe(30 * 86400);
        const newPassword = hashPassword('updated-mailbox-policy-password');
        const changePassword = await request.post(`${WORKER_URL}/api/address_change_password`, {
          headers: { ...headers, Authorization: `Bearer ${jwt}` }, data: { new_password: newPassword },
        });
        expect(changePassword.ok()).toBe(true);
        const existingSession = await request.get(`${WORKER_URL}/api/settings`, {
          headers: { ...headers, Authorization: `Bearer ${jwt}` },
        });
        expect(existingSession.ok()).toBe(true);
        const loginWithNewPassword = await request.post(`${WORKER_URL}/api/address_login`, {
          headers, data: { email: mailbox.address, password: newPassword },
        });
        expect(loginWithNewPassword.ok()).toBe(true);
      } else {
        expect(loginPayload).not.toHaveProperty('type');
        expect(loginPayload).not.toHaveProperty('iat');
        expect(loginPayload).not.toHaveProperty('exp');
      }
      const now = Math.floor(Date.now() / 1000);
      const token = signToken({ address: mailbox.address, address_id: mailbox.address_id,
        type: 'address_password_login', iat: now - 24 * 86400, exp: now + 6 * 86400 });
      const renewal = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { ...headers, Authorization: `Bearer ${token}` },
      });
      expect(renewal.ok()).toBe(true);
      const { new_address_token } = await renewal.json();
      expect(new_address_token).toEqual(expect.any(String));
      const renewed = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { ...headers, Authorization: `Bearer ${new_address_token}` },
      });
      expect(renewed.ok()).toBe(true);
    } finally {
      await deleteAddress(request, mailbox.jwt);
    }
  });
}

test('password login tokens renew below seven days; legacy credentials do not renew', async ({ request }) => {
  const mailbox = await createTestAddress(request, 'password-renewal');
  const day = 24 * 60 * 60;
  const now = Math.floor(Date.now() / 1000);
  const identity = { address: mailbox.address, address_id: mailbox.address_id };
  try {
    for (const remainingDays of [8, 6]) {
      const token = signToken({
        ...identity, type: 'address_password_login',
        iat: now - (30 - remainingDays) * day, exp: now + remainingDays * day,
      });
      const response = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(response.ok()).toBe(true);
      const settings = await response.json();
      expect(Object.keys(settings).sort()).toEqual(['address', 'enableCustomMailProcessing', 'enableMailProcessing', 'enableMailProcessingReadFromServer', 'new_address_token']);
      expect(settings.enableCustomMailProcessing).toBe(false);
      expect(settings.enableMailProcessing).toBe(false);
      expect(settings.enableMailProcessingReadFromServer).toBe(false);
      if (remainingDays > 7) {
        expect(settings.new_address_token).toBeNull();
        continue;
      }
      expect(settings.new_address_token).toEqual(expect.any(String));
      const renewed = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${settings.new_address_token}` },
      });
      expect(renewed.ok()).toBe(true);
      const renewedSettings = await renewed.json();
      expect(renewedSettings).toMatchObject({ address: mailbox.address, new_address_token: null });
      const payload = await verify(settings.new_address_token, 'e2e-test-secret-key', 'HS256');
      expect(payload).toMatchObject({ ...identity, type: 'address_password_login' });
      expect(Number(payload.exp) - Number(payload.iat)).toBe(30 * day);
    }
    const legacy = await request.get(`${WORKER_URL}/api/settings`, {
      headers: { Authorization: `Bearer ${mailbox.jwt}` },
    });
    expect(legacy.ok()).toBe(true);
    expect(await legacy.json()).toMatchObject({ address: mailbox.address, new_address_token: null });
    for (const claims of [
      { type: 'telegram_binding' },
      { type: 'unknown' },
      { type: 'address_password_login' },
      { type: 'address_password_login', iat: now - 30 * day, exp: now - 1 },
      { type: 'address_password_login', iat: now + 60, exp: now + 30 * day },
      { type: 'address_password_login', iat: now, exp: now + 31 * day },
    ]) {
      const response = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${signToken({ ...identity, ...claims })}` },
      });
      expect(response.status(), JSON.stringify(claims)).toBe(401);
      const login = await request.post(`${WORKER_URL}/open_api/credential_login`, {
        data: { credential: signToken({ ...identity, ...claims }) },
      });
      expect(login.status(), JSON.stringify(claims)).toBe(401);
    }
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

async function expectRejected(request: APIRequestContext, jwt: string) {
  for (const [method, path] of [
    ['GET', '/api/settings'],
    ['GET', '/api/send_balance'],
    ['GET', '/api/mails?limit=20&offset=0'],
    ['GET', '/api/mail/1'],
    ['GET', '/api/parsed_mails?limit=20&offset=0'],
    ['GET', '/api/parsed_mail/1'],
    ['POST', '/api/mails/1/summarize'],
    ['POST', '/api/mails/1/translate'],
    ['GET', '/api/sendbox?limit=20&offset=0'],
    ['GET', '/api/auto_reply'],
    ['POST', '/api/webhook/settings'],
    ['POST', '/api/attachment/get_url'],
    ['POST', '/api/address_change_password'],
    ['POST', '/api/request_send_mail_access'],
    ['POST', '/api/send_mail'],
    ['PATCH', '/api/mails/1/read'],
    ['DELETE', '/api/mails/1'],
    ['DELETE', '/api/sendbox/1'],
    ['DELETE', '/api/clear_inbox'],
    ['DELETE', '/api/clear_sent_items'],
    ['DELETE', '/api/delete_address'],
  ]) {
    const response = await request.fetch(`${WORKER_URL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${jwt}` },
      ...(method === 'POST' || method === 'PATCH' ? { data: {} } : {}),
    });
    expect(response.status(), `${method} ${path}`).toBe(401);
  }
  const login = await request.post(`${WORKER_URL}/open_api/credential_login`, {
    data: { credential: jwt },
  });
  expect(login.status()).toBe(401);
  const send = await request.post(`${WORKER_URL}/external/api/send_mail`, {
    headers: { 'x-lang': 'en' },
    data: { token: jwt },
  });
  expect(send.status()).toBe(400);
  expect(await send.text()).toBe('Failed to send mail Invalid address credential');
  const bind = await request.post(`${WORKER_URL}/user_api/bind_address`, {
    headers: {
      Authorization: `Bearer ${jwt}`,
      'x-user-token': signToken({ user_id: 1, exp: Math.floor(Date.now() / 1000) + 60 }),
    },
  });
  expect(bind.status()).toBe(401);
}

test('deleted credentials cannot access or delete a recreated mailbox', async ({ request }) => {
  const name = `credential${Date.now()}`;
  const create = async () => {
    const response = await request.post(`${WORKER_URL}/api/new_address`, {
      data: { name, domain: TEST_DOMAIN },
    });
    expect(response.ok()).toBe(true);
    return await response.json();
  };
  const original = await create();
  await deleteAddress(request, original.jwt);
  await expectRejected(request, original.jwt);

  const recreated = await create();
  try {
    expect(recreated.address).toBe(original.address);
    expect(recreated.address_id).not.toBe(original.address_id);
    await seedTestMail(request, recreated.address, { subject: 'New owner mail' });
    await expectRejected(request, original.jwt);
    const mails = await request.get(`${WORKER_URL}/api/mails?limit=20&offset=0`, {
      headers: { Authorization: `Bearer ${recreated.jwt}` },
    });
    expect(mails.ok()).toBe(true);
    expect((await mails.json()).count).toBe(1);
  } finally {
    await deleteAddress(request, recreated.jwt);
  }
});

test('valid numeric/string IDs work; missing, invalid and mismatched IDs are rejected', async ({ request }) => {
  const mailbox = await createTestAddress(request, 'credential-id');
  try {
    for (const address_id of [mailbox.address_id, String(mailbox.address_id)]) {
      const token = signToken({ address: mailbox.address, address_id });
      const settings = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(settings.ok()).toBe(true);
      const login = await request.post(`${WORKER_URL}/open_api/credential_login`, {
        data: { credential: token },
      });
      expect(login.ok()).toBe(true);
    }
    for (const payload of [
      { address: mailbox.address },
      ...[0, -1, 1.5, true, null, '', '1e3', {}, Number.MAX_SAFE_INTEGER + 1]
        .map(address_id => ({ address: mailbox.address, address_id })),
      { address: `other@${TEST_DOMAIN}`, address_id: mailbox.address_id },
      { address_id: mailbox.address_id },
    ]) {
      const jwt = signToken(payload);
      const response = await request.get(`${WORKER_URL}/api/mails?limit=20&offset=0`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      expect(response.status(), JSON.stringify(payload)).toBe(401);
      const login = await request.post(`${WORKER_URL}/open_api/credential_login`, {
        data: { credential: jwt },
      });
      expect(login.status(), JSON.stringify(payload)).toBe(401);
    }
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});
