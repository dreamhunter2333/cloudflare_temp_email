import { randomUUID } from 'node:crypto';
import { expect, type APIRequestContext } from '@playwright/test';
import { WORKER_URL } from '../../fixtures/test-helpers';
import { telegramInitData } from './init-data';

const MOCK_URL = process.env.TELEGRAM_MOCK_URL!;
export const ADMIN_HEADERS = { 'x-admin-auth': 'e2e-admin-pass' };

export type BotCall = { method: string; payload: Record<string, unknown> };
export type BotState = {
  calls: BotCall[];
  webhook: { url: string; secret_token?: string };
  commands: { command: string }[];
};

export function mockBot(request: APIRequestContext, secret?: string) {
  const token = `e2e-tg-${randomUUID()}`;
  const headers = {
    'x-test-telegram-session': token,
    ...(secret === undefined ? {} : { 'x-test-telegram-webhook-secret': secret }),
  };
  const mockUrl = `${MOCK_URL}/__test/${token}`;
  return {
    headers,
    register: () => request.post(`${WORKER_URL}/admin/telegram/init`, {
      headers: { ...headers, ...ADMIN_HEADERS },
    }),
    async state(): Promise<BotState> {
      const response = await request.get(mockUrl);
      expect(response.ok()).toBe(true);
      return response.json();
    },
    async deliver(update: object, secretHeader?: string | null) {
      const response = await request.post(`${mockUrl}/update`, {
        data: { update, configuredSecret: secret, secretHeader },
      });
      expect(response.ok(), await response.text()).toBe(true);
      return response.json();
    },
    initData: (userId: number) => telegramInitData(userId, token),
  };
}
