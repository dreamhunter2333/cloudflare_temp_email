import { expect, test, type APIRequestContext } from '@playwright/test';
import { sign } from 'hono/jwt';

import {
  TEST_DOMAIN,
  WORKER_URL,
  deleteAddress,
  hashPassword,
} from '../../fixtures/test-helpers';

const ADMIN_HEADERS = { 'x-admin-auth': 'e2e-admin-pass' };

function uniqueSuffix() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

async function createUser(request: APIRequestContext, prefix: string) {
  const email = `${prefix}-${uniqueSuffix()}@test.example.com`;
  const password = hashPassword('test-password-123');
  const registerRes = await request.post(`${WORKER_URL}/user_api/register`, {
    data: { email, password },
  });
  expect(registerRes.ok(), await registerRes.text()).toBe(true);

  const loginRes = await request.post(`${WORKER_URL}/user_api/login`, {
    data: { email, password },
  });
  expect(loginRes.ok(), await loginRes.text()).toBe(true);
  const { jwt } = await loginRes.json();
  const payload = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));
  return { jwt, userId: payload.user_id as number, email };
}

async function setUserRole(request: APIRequestContext, userId: number, roleText: string | null) {
  const response = await request.post(`${WORKER_URL}/admin/user_roles`, {
    headers: ADMIN_HEADERS,
    data: { user_id: userId, role_text: roleText },
  });
  expect(response.ok(), await response.text()).toBe(true);
}

async function deleteUser(request: APIRequestContext, userId: number) {
  await setUserRole(request, userId, null);
  const response = await request.delete(`${WORKER_URL}/admin/users/${userId}`, {
    headers: ADMIN_HEADERS,
  });
  expect(response.ok(), await response.text()).toBe(true);
}

async function getUserSettings(request: APIRequestContext) {
  const response = await request.get(`${WORKER_URL}/admin/user_settings`, {
    headers: ADMIN_HEADERS,
  });
  expect(response.ok(), await response.text()).toBe(true);
  return response.json();
}

async function saveUserSettings(request: APIRequestContext, settings: Record<string, unknown>) {
  const response = await request.post(`${WORKER_URL}/admin/user_settings`, {
    headers: ADMIN_HEADERS,
    data: settings,
  });
  expect(response.ok(), await response.text()).toBe(true);
}

async function enableUserSystem(request: APIRequestContext, overrides: Record<string, unknown> = {}) {
  const original = await getUserSettings(request);
  await saveUserSettings(request, {
    ...original,
    enable: true,
    enableMailVerify: false,
    maxAddressCount: 0,
    ...overrides,
  });
  return original;
}

async function getRoleAddressConfig(request: APIRequestContext) {
  const response = await request.get(`${WORKER_URL}/admin/role_address_config`, {
    headers: ADMIN_HEADERS,
  });
  expect(response.ok(), await response.text()).toBe(true);
  const body = await response.json();
  return (body.configs ?? {}) as Record<string, unknown>;
}

async function saveRoleAddressConfig(request: APIRequestContext, configs: Record<string, unknown>) {
  const response = await request.post(`${WORKER_URL}/admin/role_address_config`, {
    headers: ADMIN_HEADERS,
    data: { configs },
  });
  expect(response.ok(), await response.text()).toBe(true);
}

async function createMailbox(
  request: APIRequestContext,
  userJwt: string,
  data: Record<string, unknown>,
) {
  return await request.post(`${WORKER_URL}/user_api/mailboxes`, {
    headers: { 'x-user-token': userJwt, 'x-lang': 'en' },
    data,
  });
}

test.describe('User mailbox API', () => {
  test('requires a valid user token and rejects invalid or expired tokens', async ({ request }) => {
    const expectedMessage = 'Your token has expired, please login again';
    const missingRes = await request.post(`${WORKER_URL}/user_api/mailboxes`, {
      headers: { 'x-lang': 'en' },
      data: { name: 'no-token' },
    });
    expect(missingRes.status()).toBe(401);
    expect(await missingRes.text()).toBe(expectedMessage);

    const malformedRes = await createMailbox(request, 'not-a-jwt', { name: 'bad-token' });
    expect(malformedRes.status()).toBe(401);
    expect(await malformedRes.text()).toBe(expectedMessage);

    const now = Math.floor(Date.now() / 1000);
    const wrongSecretToken = await sign({
      user_id: 1,
      user_email: 'wrong-secret@test.example.com',
      iat: now - 60,
      exp: now + 3600,
    }, 'wrong-secret', 'HS256');
    const wrongSecretRes = await createMailbox(request, wrongSecretToken, { name: 'wrong-secret' });
    expect(wrongSecretRes.status()).toBe(401);
    expect(await wrongSecretRes.text()).toBe(expectedMessage);

    const expiredToken = await sign({
      user_id: 1,
      user_email: 'expired@test.example.com',
      iat: now - 3600,
      exp: now - 60,
    }, 'e2e-test-secret-key', 'HS256');
    const expiredRes = await createMailbox(request, expiredToken, { name: 'expired-token' });
    expect(expiredRes.status()).toBe(401);
    expect(await expiredRes.text()).toBe(expectedMessage);
  });

  test('creates an address without cf_token, auto-binds it, and isolates it from other users', async ({ request }) => {
    const originalSettings = await enableUserSystem(request);
    const createdAddresses: { jwt: string; address_id: number }[] = [];
    const userIds: number[] = [];

    try {
      const owner = await createUser(request, 'mailbox-owner');
      const other = await createUser(request, 'mailbox-other');
      userIds.push(owner.userId, other.userId);

      const name = `userbox${uniqueSuffix()}`;
      const createRes = await createMailbox(request, owner.jwt, { name });
      expect(createRes.ok(), await createRes.text()).toBe(true);
      const mailbox = await createRes.json();
      createdAddresses.push(mailbox);
      expect(mailbox.address).toBe(`tmp${name}@${TEST_DOMAIN}`);
      expect(mailbox.address_id).toBeGreaterThan(0);
      expect(typeof mailbox.jwt).toBe('string');
      expect(mailbox.jwt).toBeTruthy();

      const addressSettingsRes = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${mailbox.jwt}` },
      });
      expect(addressSettingsRes.ok(), await addressSettingsRes.text()).toBe(true);
      expect((await addressSettingsRes.json()).address).toBe(mailbox.address);

      const ownerListRes = await request.get(`${WORKER_URL}/user_api/bind_address`, {
        headers: { 'x-user-token': owner.jwt },
      });
      expect(ownerListRes.ok(), await ownerListRes.text()).toBe(true);
      const ownerList = await ownerListRes.json();
      expect(ownerList.count).toBe(1);
      expect(ownerList.results).toContainEqual(expect.objectContaining({
        id: mailbox.address_id,
        name: mailbox.address,
      }));

      const otherListRes = await request.get(`${WORKER_URL}/user_api/bind_address`, {
        headers: { 'x-user-token': other.jwt },
      });
      expect(otherListRes.ok(), await otherListRes.text()).toBe(true);
      const otherList = await otherListRes.json();
      expect(otherList.count).toBe(0);
      expect(otherList.results).toEqual([]);

      const otherSettingsRes = await request.get(
        `${WORKER_URL}/user_api/address/${mailbox.address_id}/settings`,
        { headers: { 'x-user-token': other.jwt } },
      );
      expect(otherSettingsRes.status()).toBe(400);

      const otherCredentialRes = await request.get(
        `${WORKER_URL}/user_api/bind_address_jwt/${mailbox.address_id}`,
        { headers: { 'x-user-token': other.jwt } },
      );
      expect(otherCredentialRes.status()).toBe(400);
    } finally {
      await Promise.allSettled(createdAddresses.map((item) => deleteAddress(request, item.jwt)));
      for (const userId of userIds) {
        await deleteUser(request, userId);
      }
      await saveUserSettings(request, originalSettings);
    }
  });

  test('applies role domains and prefix', async ({ request }) => {
    const originalSettings = await enableUserSystem(request);
    const createdAddresses: { jwt: string; address_id: number }[] = [];
    const userIds: number[] = [];

    try {
      const user = await createUser(request, 'mailbox-role');
      userIds.push(user.userId);
      await setUserRole(request, user.userId, 'case-role');

      const name = `rolebox${uniqueSuffix()}`;
      const createRes = await createMailbox(request, user.jwt, { name });
      expect(createRes.ok(), await createRes.text()).toBe(true);
      const mailbox = await createRes.json();
      createdAddresses.push(mailbox);
      expect(mailbox.address).toBe(`role${name}@${TEST_DOMAIN}`);

      const rejectedRes = await createMailbox(request, user.jwt, {
        name: `rolebad${uniqueSuffix()}`,
        domain: 'MANUAL.EXAMPLE.COM',
      });
      expect(rejectedRes.status()).toBe(400);
      expect(await rejectedRes.text()).toContain('Invalid domain');

      const explicitName = `roleok${uniqueSuffix()}`;
      const explicitRes = await createMailbox(request, user.jwt, {
        name: explicitName,
        domain: TEST_DOMAIN.toUpperCase(),
      });
      expect(explicitRes.ok(), await explicitRes.text()).toBe(true);
      const explicitMailbox = await explicitRes.json();
      createdAddresses.push(explicitMailbox);
      expect(explicitMailbox.address).toBe(`role${explicitName}@${TEST_DOMAIN}`);
    } finally {
      await Promise.allSettled(createdAddresses.map((item) => deleteAddress(request, item.jwt)));
      for (const userId of userIds) {
        await deleteUser(request, userId);
      }
      await saveUserSettings(request, originalSettings);
    }
  });

  test('enforces the global maxAddressCount and role override quota', async ({ request }) => {
    const originalSettings = await enableUserSystem(request, { maxAddressCount: 1 });
    const originalRoleConfig = await getRoleAddressConfig(request);
    const createdAddresses: { jwt: string; address_id: number }[] = [];
    const userIds: number[] = [];

    try {
      const globalUser = await createUser(request, 'mailbox-quota');
      userIds.push(globalUser.userId);

      const firstRes = await createMailbox(request, globalUser.jwt, {
        name: `quota${uniqueSuffix()}`,
      });
      expect(firstRes.ok(), await firstRes.text()).toBe(true);
      createdAddresses.push(await firstRes.json());

      const secondRes = await createMailbox(request, globalUser.jwt, {
        name: `quota${uniqueSuffix()}`,
      });
      expect(secondRes.status()).toBe(400);
      expect(await secondRes.text()).toContain('Max address count reached');

      const roleUser = await createUser(request, 'mailbox-role-quota');
      userIds.push(roleUser.userId);
      await setUserRole(request, roleUser.userId, 'case-role');
      await saveRoleAddressConfig(request, {
        ...originalRoleConfig,
        'case-role': { maxAddressCount: 2 },
      });

      for (const label of ['rolequota', 'rolequota']) {
        const roleRes = await createMailbox(request, roleUser.jwt, {
          name: `${label}${uniqueSuffix()}`,
        });
        expect(roleRes.ok(), await roleRes.text()).toBe(true);
        createdAddresses.push(await roleRes.json());
      }

      const roleThirdRes = await createMailbox(request, roleUser.jwt, {
        name: `rolequota${uniqueSuffix()}`,
      });
      expect(roleThirdRes.status()).toBe(400);
      expect(await roleThirdRes.text()).toContain('Max address count reached');
    } finally {
      await saveRoleAddressConfig(request, originalRoleConfig);
      await Promise.allSettled(createdAddresses.map((item) => deleteAddress(request, item.jwt)));
      for (const userId of userIds) {
        await deleteUser(request, userId);
      }
      await saveUserSettings(request, originalSettings);
    }
  });
});
