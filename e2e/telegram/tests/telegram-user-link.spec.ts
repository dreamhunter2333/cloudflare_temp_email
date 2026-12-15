import { expect, test, type APIRequestContext } from '@playwright/test';
import {
  TEST_DOMAIN,
  WORKER_URL,
  createTestAddress,
  deleteAddress,
} from '../../fixtures/test-helpers';
import { ADMIN_HEADERS, mockBot } from '../fixtures/mock-bot';

function uniqueSuffix() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function uniqueTelegramUserId() {
  return Date.now() * 100 + Math.floor(Math.random() * 100);
}

async function createSiteUser(request: APIRequestContext) {
  const email = `tg-link-${uniqueSuffix()}@test.example.com`;
  const password = 'tg-link-password';
  const createRes = await request.post(`${WORKER_URL}/admin/users`, {
    headers: ADMIN_HEADERS,
    data: { email, password },
  });
  expect(createRes.ok(), await createRes.text()).toBe(true);

  const listRes = await request.get(`${WORKER_URL}/admin/users`, {
    headers: ADMIN_HEADERS,
    params: { limit: '10', offset: '0', query: email },
  });
  expect(listRes.ok(), await listRes.text()).toBe(true);
  const user = (await listRes.json()).results.find(
    (row: { user_email: string }) => row.user_email === email,
  );
  expect(user).toBeTruthy();

  const loginRes = await request.post(`${WORKER_URL}/user_api/login`, {
    data: { email, password },
  });
  expect(loginRes.ok(), await loginRes.text()).toBe(true);
  const { jwt } = await loginRes.json();
  return { jwt, userId: user.id as number, email };
}

async function deleteSiteUser(request: APIRequestContext, userId: number) {
  await request.post(`${WORKER_URL}/admin/user_roles`, {
    headers: ADMIN_HEADERS,
    data: { user_id: userId, role_text: null },
  });
  const response = await request.delete(`${WORKER_URL}/admin/users/${userId}`, {
    headers: ADMIN_HEADERS,
  });
  expect(response.ok(), await response.text()).toBe(true);
}

test.describe('Telegram linked site account', () => {
  test('links with /login, lists and creates site addresses, returns them in the Mini App, and unlinks with /logout', async ({ request }) => {
    const bot = mockBot(request);
    const tgUserId = uniqueTelegramUserId();
    const user = { id: tgUserId, is_bot: false, first_name: 'Test', language_code: 'en' };
    const chat = { id: tgUserId, type: 'private', first_name: user.first_name };
    const initData = bot.initData(tgUserId);
    const headers = { ...bot.headers, ...ADMIN_HEADERS };
    const settingsUrl = `${WORKER_URL}/admin/telegram/settings`;
    const originalSettings = await (await request.get(settingsUrl, { headers })).json();
    const createdJwts: string[] = [];
    let siteUserId: number | undefined;
    let updateId = 0;

    async function command(text: string) {
      const before = (await bot.state()).calls.length;
      const id = ++updateId;
      const delivery = await bot.deliver({
        update_id: id,
        message: {
          message_id: id,
          date: 0,
          from: user,
          chat,
          text,
          entities: [{ type: 'bot_command', offset: 0, length: text.split(' ')[0].length }],
        },
      });
      expect(delivery.status, delivery.body).toBe(200);
      const calls = (await bot.state()).calls.slice(before);
      const message = calls.find((call) => call.method === 'sendMessage');
      expect(message).toBeDefined();
      expect(message!.payload.chat_id).toBe(tgUserId);
      return message!.payload;
    }

    async function miniAppBindings() {
      const response = await request.post(`${WORKER_URL}/telegram/get_bind_address`, {
        headers: bot.headers,
        data: { initData },
      });
      expect(response.ok(), await response.text()).toBe(true);
      return await response.json() as { address: string; jwt: string }[];
    }

    async function pushOwner(address: string) {
      const response = await request.get(`${WORKER_URL}/__test/telegram_binding`, {
        headers: bot.headers,
        params: { address },
      });
      expect(response.ok(), await response.text()).toBe(true);
      return await response.json() as string | null;
    }

    async function siteBindings(userJwt: string) {
      const response = await request.get(`${WORKER_URL}/user_api/bind_address`, {
        headers: { 'x-user-token': userJwt },
      });
      expect(response.ok(), await response.text()).toBe(true);
      return await response.json() as {
        count: number;
        results: { id: number; name: string }[];
      };
    }

    try {
      expect((await bot.register()).ok()).toBe(true);
      expect((await request.post(settingsUrl, {
        headers,
        data: {
          ...originalSettings,
          enableAllowList: true,
          allowList: [String(tgUserId)],
          miniAppUrl: 'https://mini.example.test',
        },
      })).ok()).toBe(true);

      const siteUser = await createSiteUser(request);
      siteUserId = siteUser.userId;
      const initialName = `tgsite${uniqueSuffix()}`;
      const initialRes = await request.post(`${WORKER_URL}/user_api/mailboxes`, {
        headers: { 'x-user-token': siteUser.jwt },
        data: { name: initialName },
      });
      expect(initialRes.ok(), await initialRes.text()).toBe(true);
      const initialMailbox = await initialRes.json();
      createdJwts.push(initialMailbox.jwt);
      expect(initialMailbox.address).toBe(`tmp${initialName}@${TEST_DOMAIN}`);

      expect((await command('/lang en')).text).toContain('English');
      expect((await command('/address')).text).not.toContain(initialMailbox.address);
      expect(await pushOwner(initialMailbox.address)).toBeNull();

      expect((await command('/login')).text).toContain('Please link your account first');
      expect((await command('/login not-a-valid-token')).text).toContain('Login failed:');
      expect(await pushOwner(initialMailbox.address)).toBeNull();

      const loginReply = await command(`/login ${siteUser.jwt}`);
      expect(loginReply.text).toContain('Account linked:');
      expect(loginReply.text).toContain(siteUser.email);
      expect(await pushOwner(initialMailbox.address)).toBe(String(tgUserId));

      const addressReply = await command('/address');
      expect(addressReply.text).toContain('Address list:');
      expect(addressReply.text).toContain(initialMailbox.address);

      const newName = `tgnew${uniqueSuffix()}`;
      const createReply = await command(`/new ${newName}@${TEST_DOMAIN}`);
      const createdAddress = `tmp${newName}@${TEST_DOMAIN}`;
      expect(createReply.text).toContain('Address created successfully:');
      expect(createReply.text).toContain(createdAddress);

      const bindings = await miniAppBindings();
      expect(bindings.map((item) => item.address)).toEqual(
        expect.arrayContaining([initialMailbox.address, createdAddress]),
      );
      const createdBinding = bindings.find((item) => item.address === createdAddress);
      expect(createdBinding).toBeDefined();
      createdJwts.push(createdBinding!.jwt);
      expect(await pushOwner(createdAddress)).toBe(String(tgUserId));

      const createdSettingsRes = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${createdBinding!.jwt}` },
      });
      expect(createdSettingsRes.ok(), await createdSettingsRes.text()).toBe(true);
      expect((await createdSettingsRes.json()).address).toBe(createdAddress);

      const userBindings = await siteBindings(siteUser.jwt);
      expect(userBindings.count).toBe(2);
      expect(userBindings.results.map((item) => item.name)).toEqual(
        expect.arrayContaining([initialMailbox.address, createdAddress]),
      );

      const miniName = `tgmini${uniqueSuffix()}`;
      const miniCreateRes = await request.post(`${WORKER_URL}/telegram/new_address`, {
        headers: bot.headers,
        data: { initData, address: `${miniName}@${TEST_DOMAIN}` },
      });
      expect(miniCreateRes.ok(), await miniCreateRes.text()).toBe(true);
      const miniMailbox = await miniCreateRes.json();
      createdJwts.push(miniMailbox.jwt);
      const miniAddress = `tmp${miniName}@${TEST_DOMAIN}`;
      expect(miniMailbox.address).toBe(miniAddress);
      expect(await pushOwner(miniAddress)).toBe(String(tgUserId));
      expect((await miniAppBindings()).map((item) => item.address)).toEqual(
        expect.arrayContaining([initialMailbox.address, createdAddress, miniAddress]),
      );
      expect((await siteBindings(siteUser.jwt)).count).toBe(3);

      const logoutReply = await command('/logout');
      expect(logoutReply.text).toContain('Account unlinked');
      expect(await pushOwner(initialMailbox.address)).toBeNull();
      expect(await pushOwner(createdAddress)).toBeNull();
      expect(await pushOwner(miniAddress)).toBeNull();
      expect(await miniAppBindings()).toEqual([]);
      const afterLogoutAddresses = await command('/address');
      expect(afterLogoutAddresses.text).not.toContain(initialMailbox.address);
      expect(afterLogoutAddresses.text).not.toContain(createdAddress);
      expect(afterLogoutAddresses.text).not.toContain(miniAddress);
      expect((await siteBindings(siteUser.jwt)).count).toBe(3);

      const legacyName = `tglegacy${uniqueSuffix()}`;
      const legacyReply = await command(`/new ${legacyName}@${TEST_DOMAIN}`);
      const legacyAddress = `tmp${legacyName}@${TEST_DOMAIN}`;
      expect(legacyReply.text).toContain('Address created successfully:');
      expect(legacyReply.text).toContain(legacyAddress);
      expect(await pushOwner(legacyAddress)).toBe(String(tgUserId));
      const legacyBindings = await miniAppBindings();
      expect(legacyBindings.map((item) => item.address)).toEqual([legacyAddress]);
      createdJwts.push(legacyBindings[0].jwt);
      const legacySiteBindings = await siteBindings(siteUser.jwt);
      expect(legacySiteBindings.count).toBe(3);
      expect(legacySiteBindings.results.map((item) => item.name)).not.toContain(legacyAddress);
    } finally {
      await request.post(settingsUrl, { headers, data: originalSettings });
      await Promise.allSettled(createdJwts.map((jwt) => deleteAddress(request, jwt)));
      if (siteUserId !== undefined) {
        await deleteSiteUser(request, siteUserId);
      }
    }
  });

  test('binds and unbinds existing addresses for a linked account via bot and Mini App', async ({ request }) => {
    const bot = mockBot(request);
    const tgUserId = uniqueTelegramUserId();
    const user = { id: tgUserId, is_bot: false, first_name: 'Test', language_code: 'en' };
    const chat = { id: tgUserId, type: 'private', first_name: user.first_name };
    const initData = bot.initData(tgUserId);
    const headers = { ...bot.headers, ...ADMIN_HEADERS };
    const settingsUrl = `${WORKER_URL}/admin/telegram/settings`;
    const originalSettings = await (await request.get(settingsUrl, { headers })).json();
    const createdJwts: string[] = [];
    let siteUserId: number | undefined;
    let updateId = 0;

    async function command(text: string) {
      const before = (await bot.state()).calls.length;
      const id = ++updateId;
      const delivery = await bot.deliver({
        update_id: id,
        message: {
          message_id: id,
          date: 0,
          from: user,
          chat,
          text,
          entities: [{ type: 'bot_command', offset: 0, length: text.split(' ')[0].length }],
        },
      });
      expect(delivery.status, delivery.body).toBe(200);
      const calls = (await bot.state()).calls.slice(before);
      const message = calls.find((call) => call.method === 'sendMessage');
      expect(message).toBeDefined();
      return message!.payload;
    }

    async function pushOwner(address: string) {
      const response = await request.get(`${WORKER_URL}/__test/telegram_binding`, {
        headers: bot.headers,
        params: { address },
      });
      expect(response.ok(), await response.text()).toBe(true);
      return await response.json() as string | null;
    }

    async function siteBindings(userJwt: string) {
      const response = await request.get(`${WORKER_URL}/user_api/bind_address`, {
        headers: { 'x-user-token': userJwt },
      });
      expect(response.ok(), await response.text()).toBe(true);
      return await response.json() as { count: number; results: { name: string }[] };
    }

    try {
      expect((await bot.register()).ok()).toBe(true);
      expect((await request.post(settingsUrl, {
        headers,
        data: {
          ...originalSettings,
          enableAllowList: true,
          allowList: [String(tgUserId)],
          miniAppUrl: 'https://mini.example.test',
        },
      })).ok()).toBe(true);

      const siteUser = await createSiteUser(request);
      siteUserId = siteUser.userId;
      expect((await command('/lang en')).text).toContain('English');
      expect((await command(`/login ${siteUser.jwt}`)).text).toContain('Account linked:');

      const botAddress = await createTestAddress(request, 'tg-link-bind-');
      createdJwts.push(botAddress.jwt);
      expect((await command(`/bind ${botAddress.jwt}`)).text).toContain('Binding successful:');
      expect(await pushOwner(botAddress.address)).toBe(String(tgUserId));
      expect((await siteBindings(siteUser.jwt)).count).toBe(1);
      expect((await command('/address')).text).toContain(botAddress.address);
      expect((await command(`/unbind ${botAddress.address}`)).text).toContain('Unbinding successful');
      expect(await pushOwner(botAddress.address)).toBeNull();
      expect((await siteBindings(siteUser.jwt)).count).toBe(0);

      const miniAddress = await createTestAddress(request, 'tg-link-mini-');
      createdJwts.push(miniAddress.jwt);
      const bindRes = await request.post(`${WORKER_URL}/telegram/bind_address`, {
        headers: bot.headers,
        data: { initData, jwt: miniAddress.jwt },
      });
      expect(bindRes.ok(), await bindRes.text()).toBe(true);
      expect(await pushOwner(miniAddress.address)).toBe(String(tgUserId));
      expect((await siteBindings(siteUser.jwt)).results.map((item) => item.name)).toContain(miniAddress.address);

      const miniBindingsRes = await request.post(`${WORKER_URL}/telegram/get_bind_address`, {
        headers: bot.headers,
        data: { initData },
      });
      expect(miniBindingsRes.ok(), await miniBindingsRes.text()).toBe(true);
      expect((await miniBindingsRes.json()).map((item: { address: string }) => item.address)).toContain(miniAddress.address);

      const unbindRes = await request.post(`${WORKER_URL}/telegram/unbind_address`, {
        headers: bot.headers,
        data: { initData, address: miniAddress.address },
      });
      expect(unbindRes.ok(), await unbindRes.text()).toBe(true);
      expect(await pushOwner(miniAddress.address)).toBeNull();
      expect((await siteBindings(siteUser.jwt)).count).toBe(0);
    } finally {
      await request.post(settingsUrl, { headers, data: originalSettings });
      await Promise.allSettled(createdJwts.map((jwt) => deleteAddress(request, jwt)));
      if (siteUserId !== undefined) {
        await deleteSiteUser(request, siteUserId);
      }
    }
  });
});
