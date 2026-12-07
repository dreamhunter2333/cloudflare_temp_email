import { createHmac } from 'node:crypto';

export function telegramInitData(userId: number, botToken = 'e2e-telegram-test-token'): string {
  const authDate = String(Math.floor(Date.now() / 1000));
  const user = JSON.stringify({ id: userId });
  const key = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hash = createHmac('sha256', key).update(`auth_date=${authDate}\nuser=${user}`).digest('hex');
  return new URLSearchParams({ auth_date: authDate, user, hash }).toString();
}
