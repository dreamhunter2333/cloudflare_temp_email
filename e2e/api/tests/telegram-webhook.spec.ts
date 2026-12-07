import { expect, test, type APIResponse } from '@playwright/test';
import { WORKER_URL } from '../../fixtures/test-helpers';

const WEBHOOK_SECRET = 'e2e-webhook-secret';
const RECORD_TELEGRAM = { 'x-test-record-telegram': 'true' };
const SECRET_HEADER = 'X-Telegram-Bot-Api-Secret-Token';

function telegramCalls(response: APIResponse) {
  return JSON.parse(decodeURIComponent(response.headers()['x-test-telegram-calls']));
}

for (const [name, secret] of [['unset', undefined], ['empty', ''], ['configured', WEBHOOK_SECRET]] as const) {
  test(`registers the existing Telegram webhook URL with the secret ${name}`, async ({ request }) => {
    const response = await request.post(`${WORKER_URL}/admin/telegram/init`, {
      headers: {
        ...RECORD_TELEGRAM,
        'x-admin-auth': 'e2e-admin-pass',
        ...(secret === undefined ? {} : { 'x-test-telegram-webhook-secret': secret }),
      },
    });

    expect(response.ok()).toBe(true);
    expect(telegramCalls(response)).toEqual([
      {
        method: 'setWebhook',
        payload: {
          url: `https://${new URL(WORKER_URL).host}/telegram/webhook`,
          ...(secret ? { secret_token: secret } : {}),
        },
      },
      { method: 'setMyCommands', payload: { commands: expect.any(Array) } },
    ]);
  });
}

for (const [name, secret] of [['unset', undefined], ['empty', ''], ['configured', WEBHOOK_SECRET]] as const) {
  test(`processes a Telegram update with the secret ${name}`, async ({ request }) => {
    const response = await request.post(`${WORKER_URL}/telegram/webhook`, {
      headers: {
        ...RECORD_TELEGRAM,
        ...(secret === undefined ? {} : { 'x-test-telegram-webhook-secret': secret }),
        ...(secret ? { [SECRET_HEADER]: secret } : {}),
      },
      data: { update_id: 1 },
    });

    expect(response.ok()).toBe(true);
    expect(telegramCalls(response)).toEqual([{ method: 'getMe', payload: {} }]);
  });
}

for (const [name, header] of [['missing', undefined], ['incorrect', 'e2e-webhook-wrong_']] as const) {
  test(`rejects a Telegram update when the secret header is ${name}`, async ({ request }) => {
    const response = await request.post(`${WORKER_URL}/telegram/webhook`, {
      headers: {
        ...RECORD_TELEGRAM,
        'x-test-telegram-webhook-secret': WEBHOOK_SECRET,
        ...(header === undefined ? {} : { [SECRET_HEADER]: header }),
      },
      data: { update_id: 1 },
    });

    expect(response.status()).toBe(401);
    expect(telegramCalls(response)).toEqual([]);
  });
}
