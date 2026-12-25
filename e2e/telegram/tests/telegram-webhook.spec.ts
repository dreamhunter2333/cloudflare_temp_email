import { randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { WORKER_URL, TEST_DOMAIN, createTestAddress, deleteAddress } from '../../fixtures/test-helpers';
import { telegramInitData } from '../fixtures/init-data';

const MOCK_URL = process.env.TELEGRAM_MOCK_URL!;
const WEBHOOK_SECRET = 'e2e-webhook-secret';
const ADMIN_HEADERS = { 'x-admin-auth': 'e2e-admin-pass' };

type BotCall = { method: string; payload: Record<string, unknown> };
type BotState = { calls: BotCall[]; webhook: { url: string; secret_token?: string }; commands: { command: string }[] };

function mockBot(request: APIRequestContext, secret?: string) {
  const token = `e2e-tg-${randomUUID()}`;
  const headers = {
    'x-test-telegram-session': token,
    ...(secret === undefined ? {} : { 'x-test-telegram-webhook-secret': secret }),
  };
  const mockUrl = `${MOCK_URL}/__test/${token}`;
  return {
    headers,
    register: () => request.post(`${WORKER_URL}/admin/telegram/init`, { headers: { ...headers, ...ADMIN_HEADERS } }),
    failRegistrationTransport: () => request.post(`${mockUrl}/disconnect`),
    failSendMessage: (chatId: string) => request.post(`${mockUrl}/fail-send`, { data: { chatId } }),
    async state(): Promise<BotState> {
      const response = await request.get(mockUrl);
      expect(response.ok()).toBe(true);
      return response.json();
    },
    async deliver(update: object, secretHeader?: string | null) {
      const response = await request.post(`${mockUrl}/update`, { data: { update, configuredSecret: secret, secretHeader } });
      expect(response.ok(), await response.text()).toBe(true);
      return response.json();
    },
    initData: (userId: number) => telegramInitData(userId, token),
  };
}

for (const [name, secret] of [['unset', undefined], ['empty', ''], ['configured', WEBHOOK_SECRET]] as const) {
  test(`registers and receives updates with the Webhook secret ${name}`, async ({ request }) => {
    const bot = mockBot(request, secret);
    const registered = await bot.register();
    expect(registered.ok(), await registered.text()).toBe(true);
    const state = await bot.state();
    expect(state.calls.map(call => call.method)).toEqual(['setWebhook', 'setMyCommands']);
    expect(state.webhook).toEqual({
      url: `https://${new URL(WORKER_URL).host}/telegram/webhook`,
      ...(secret ? { secret_token: secret } : {}),
    });
    const status = await request.get(`${WORKER_URL}/admin/telegram/status`, { headers: { ...bot.headers, ...ADMIN_HEADERS } });
    expect(status.ok()).toBe(true);
    expect(await status.json()).toEqual({
      info: { url: state.webhook.url, has_custom_certificate: false, pending_update_count: 0 },
      commands: state.commands,
    });
    expect((await bot.deliver({ update_id: 1 })).status).toBe(200);
    expect((await bot.state()).calls.at(-1)?.method).toBe('getMe');
  });
}

test('rejects deliveries with a missing or incorrect secret before calling Telegram', async ({ request }) => {
  const bot = mockBot(request, WEBHOOK_SECRET);
  expect((await bot.register()).ok()).toBe(true);
  const { calls } = await bot.state();
  expect((await bot.deliver({ update_id: 1 }, null)).status).toBe(401);
  expect((await bot.deliver({ update_id: 2 }, 'e2e-webhook-wrong_')).status).toBe(401);
  expect((await bot.state()).calls).toEqual(calls);
});

for (const [action, before, after] of [['block', 'member', 'kicked'], ['unblock', 'kicked', 'member']]) {
  test(`acknowledges a private ${action} without calling Telegram`, async ({ request }) => {
    const bot = mockBot(request, WEBHOOK_SECRET);
    expect((await bot.register()).ok()).toBe(true);
    const chat = { id: 123, type: 'private' };
    const user = { id: 1, is_bot: true, first_name: 'Test Bot' };
    const update = {
      update_id: 1,
      my_chat_member: {
        chat, from: { id: chat.id, is_bot: false, first_name: 'Test' }, date: 1,
        old_chat_member: { user, status: before },
        new_chat_member: { user, status: after },
      },
    };
    if (action === 'block') expect((await bot.failSendMessage(String(chat.id))).ok()).toBe(true);
    const { calls } = await bot.state();
    expect((await bot.deliver(update, 'wrong-secret')).status).toBe(401);
    expect(await bot.deliver(update)).toEqual({ status: 200, body: '' });
    expect((await bot.state()).calls).toEqual(calls);
  });
}

test('reports a network failure when the mock Telegram connection drops', async ({ request }) => {
  const bot = mockBot(request, WEBHOOK_SECRET);
  expect((await bot.failRegistrationTransport()).ok()).toBe(true);
  const response = await bot.register();
  expect(response.status()).toBe(500);
  expect(await response.json()).toMatchObject({ message: 'Error Telegram webhook registration failed (network request failed)' });
});

test('returns only the Telegram error code when webhook registration is rejected', async ({ request }) => {
  const bot = mockBot(request, 'invalid secret');
  const response = await bot.register();
  expect(response.status()).toBe(500);
  expect(await response.json()).toMatchObject({ message: 'Error Telegram webhook registration failed (Telegram error 400)' });
  expect((await bot.state()).calls.map(call => call.method)).toEqual(['setWebhook']);
});

test('runs Bot commands and opens the same mail in the Mini App API', async ({ request }) => {
  const bot = mockBot(request, WEBHOOK_SECRET);
  expect((await bot.register()).ok()).toBe(true);
  const userId = Date.now();
  const user = { id: userId, is_bot: false, first_name: 'Test', language_code: 'en' };
  const chat = { id: userId, type: 'private', first_name: user.first_name };
  const initData = bot.initData(userId);
  const existing = await createTestAddress(request, 'telegram-command-');
  const headers = { ...bot.headers, ...ADMIN_HEADERS };
  const settingsUrl = `${WORKER_URL}/admin/telegram/settings`;
  const originalSettings = await (await request.get(settingsUrl, { headers })).json();
  let updateId = 0;
  let createdJwt: string | undefined;

  async function command(text: string) {
    const before = (await bot.state()).calls.length;
    const id = ++updateId;
    const delivery = await bot.deliver({
      update_id: id,
      message: {
        message_id: id, date: 0, from: user, chat, text,
        entities: [{ type: 'bot_command', offset: 0, length: text.split(' ')[0].length }],
      },
    });
    expect(delivery.status).toBe(200);
    const calls = (await bot.state()).calls.slice(before);
    const message = calls.find(call => call.method === 'sendMessage');
    expect(message).toBeDefined();
    expect(message!.payload.chat_id).toBe(userId);
    return message!.payload;
  }

  async function boundAddresses() {
    const response = await request.post(`${WORKER_URL}/telegram/get_bind_address`, {
      headers: bot.headers, data: { initData },
    });
    expect(response.ok()).toBe(true);
    return response.json();
  }

  try {
    expect((await request.post(settingsUrl, { headers, data: {
      ...originalSettings, enableAllowList: true, allowList: [], miniAppUrl: 'https://mini.example.test',
    } })).ok()).toBe(true);
    expect((await command('/start')).text).toContain('权限');
    expect((await request.post(settingsUrl, { headers, data: {
      ...originalSettings, enableAllowList: true, allowList: [String(userId)], miniAppUrl: 'https://mini.example.test',
    } })).ok()).toBe(true);
    expect((await command('/start')).text).toContain('/mails');
    expect((await command('/lang en')).text).toContain('English');
    expect((await command('/bind ' + existing.jwt)).text).toContain(existing.address);
    expect((await command('/address')).text).toContain(existing.address);
    expect((await command('/lang zh')).text).toContain('中文');
    expect((await command('/address')).text).toContain('地址');
    expect((await command('/lang pt-br')).text).toContain('Português (Brasil)');
    expect((await command('/address')).text).toContain('Lista de endereços:');
    expect((await command('/lang ar')).text).toContain('العربية');
    expect((await command('/address')).text).toContain('قائمة العناوين:');
    expect((await command('/lang en')).text).toContain('English');

    for (const subject of ['Earlier Telegram mail', 'Latest Telegram mail']) {
      const seeded = await request.post(`${WORKER_URL}/__test/seed_mail`, {
        data: { address: existing.address, raw: `Subject: ${subject}\r\nContent-Type: text/plain\r\n\r\n${subject} body` },
      });
      expect(seeded.ok()).toBe(true);
    }
    const latest = await command('/mails ' + existing.address);
    expect(latest.text).toContain('Latest Telegram mail');
    const buttons = (latest.reply_markup as { inline_keyboard: { web_app?: { url: string }; callback_data?: string }[][] }).inline_keyboard.flat();
    const mailUrl = new URL(buttons.find(button => button.web_app)!.web_app!.url);
    expect(mailUrl.pathname).toBe('/telegram_mail');
    const mailId = mailUrl.searchParams.get('mail_id');
    const viewed = await request.post(`${WORKER_URL}/telegram/get_mail`, {
      headers: bot.headers, data: { initData, mailId },
    });
    expect(viewed.ok()).toBe(true);
    expect(await viewed.json()).toMatchObject({ raw: expect.stringContaining('Latest Telegram mail') });

    const nextButton = buttons.find(button => button.callback_data);
    expect(nextButton).toBeDefined();
    const beforeCallback = (await bot.state()).calls.length;
    const callback = await bot.deliver({
      update_id: ++updateId,
      callback_query: { id: 'next-mail', from: user, chat_instance: 'chat', data: nextButton!.callback_data,
        message: { message_id: 1, date: 0, chat, from: { id: 1, is_bot: true, first_name: 'Test Bot' } } },
    });
    expect(callback.status).toBe(200);
    const callbackCalls = (await bot.state()).calls.slice(beforeCallback);
    expect(callbackCalls, JSON.stringify(callback)).toEqual(expect.arrayContaining([
      expect.objectContaining({ method: 'editMessageText', payload: expect.objectContaining({ text: expect.stringContaining('Earlier Telegram mail') }) }),
      expect.objectContaining({ method: 'answerCallbackQuery' }),
    ]));
    expect((await command('/unbind ' + existing.address)).text).toContain('Unbinding successful');
    expect(await boundAddresses()).toEqual([]);

    await command(`/new tg${randomUUID().slice(0, 8)}@${TEST_DOMAIN}`);
    const [created] = await boundAddresses();
    expect(created).toBeDefined();
    createdJwt = created.jwt;
    const details = await request.get(`${WORKER_URL}/__test/telegram_binding`, {
      headers: bot.headers,
      params: { address: created.address },
    });
    expect(await details.json()).toBe(String(userId));
    expect((await command('/delete ' + created.address)).text).toContain('Deleted successfully');
    createdJwt = undefined;
    expect(await boundAddresses()).toEqual([]);
    expect((await command('/cleaninvalidaddress')).text).toContain('Invalid addresses cleaned');
  } finally {
    await request.post(settingsUrl, { headers, data: originalSettings });
    await deleteAddress(request, existing.jwt);
    if (createdJwt) await deleteAddress(request, createdJwt);
  }
});

async function checkMailPush(request: APIRequestContext, failFirstChat: boolean) {
  const bot = mockBot(request, WEBHOOK_SECRET);
  const mailbox = await createTestAddress(request, 'telegram-push-');
  const owner = Date.now();
  const globalChat = owner + 1;
  const failedChat = String(owner + 2);
  const globalMailPushList = failFirstChat ? [failedChat, String(globalChat)] : [String(globalChat)];
  const headers = { ...bot.headers, ...ADMIN_HEADERS };
  const settingsUrl = `${WORKER_URL}/admin/telegram/settings`;
  const originalSettings = await (await request.get(settingsUrl, { headers })).json();
  try {
    if (failFirstChat) expect((await bot.failSendMessage(failedChat)).ok()).toBe(true);
    const bound = await request.post(`${WORKER_URL}/telegram/bind_address`, {
      headers: bot.headers, data: { initData: bot.initData(owner), jwt: mailbox.jwt },
    });
    expect(bound.ok(), await bound.text()).toBe(true);
    expect((await request.post(settingsUrl, { headers, data: {
      ...originalSettings, enableGlobalMailPush: true, globalMailPushList,
    } })).ok()).toBe(true);
    const sharedSettings = await request.get(settingsUrl, { headers: ADMIN_HEADERS });
    expect(sharedSettings.ok()).toBe(true);
    expect((await sharedSettings.json()).globalMailPushList).not.toContain(String(globalChat));
    const raw = [
      'From: sender@outside.example', `To: ${mailbox.address}`, 'Subject: Telegram attachment',
      'MIME-Version: 1.0', 'Content-Type: multipart/mixed; boundary="telegram-tests"', '',
      '--telegram-tests', 'Content-Type: text/plain', '', 'Telegram push body',
      '--telegram-tests', 'Content-Type: text/plain; name="example.txt"',
      'Content-Disposition: attachment; filename="example.txt"', '', 'Attachment text',
      '--telegram-tests--', '',
    ].join('\r\n');
    const received = await request.post(`${WORKER_URL}/__test/receive_mail`, {
      headers: bot.headers, data: { from: 'sender@outside.example', to: mailbox.address, raw },
    });
    expect(received.ok()).toBe(true);
    const { calls } = await bot.state();
    if (failFirstChat) {
      expect(calls.filter(call => String(call.payload.chat_id) === failedChat).map(call => call.method)).toEqual(['sendMessage']);
    }
    for (const chatId of [owner, globalChat]) {
      expect(calls).toEqual(expect.arrayContaining([
        { method: 'sendMessage', payload: expect.objectContaining({ chat_id: String(chatId), text: expect.stringContaining('Telegram push body') }) },
        { method: 'sendMediaGroup', payload: expect.objectContaining({
          chat_id: String(chatId), file0: { name: 'example.txt', content: 'Attachment text' },
          media: [expect.objectContaining({ type: 'document', media: 'attach://file0' })],
        }) },
      ]));
    }
  } finally {
    await request.post(settingsUrl, { headers, data: originalSettings });
    await deleteAddress(request, mailbox.jwt);
  }
}

test('pushes mail and its attachments to the bound user and global chat', async ({ request }) => {
  await checkMailPush(request, false);
});

test('a failed Telegram send does not stop pushes or attachments to later recipients', async ({ request }) => {
  await checkMailPush(request, true);
});
