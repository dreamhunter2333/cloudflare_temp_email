import { expect, test } from '@playwright/test';
import { WORKER_URL, createTestAddress, deleteAddress } from '../../fixtures/test-helpers';
import { telegramInitData } from '../fixtures/init-data';

test('opens a bound mailbox message in the Telegram Mini App', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'telegram-mini-app-');
  const initData = telegramInitData(Date.now());
  const text = 'Telegram Mini App mail body';
  try {
    const binding = await request.post(`${WORKER_URL}/telegram/bind_address`, {
      data: { initData, jwt: mailbox.jwt },
    });
    expect(binding.ok(), await binding.text()).toBe(true);
    const seeded = await request.post(`${WORKER_URL}/__test/seed_mail`, {
      data: { address: mailbox.address, raw: `Subject: A Telegram message\r\nContent-Type: text/plain\r\n\r\n${text}` },
    });
    expect(seeded.ok()).toBe(true);
    const mails = await request.get(`${WORKER_URL}/api/mails?limit=1&offset=0`, {
      headers: { Authorization: `Bearer ${mailbox.jwt}` },
    });
    expect(mails.ok()).toBe(true);
    const { results: [mail] } = await mails.json();

    await page.addInitScript(data => {
      Object.assign(window, { Telegram: { WebApp: { initData: data } } });
    }, initData);
    await page.goto(`/telegram_mail?mail_id=${mail.id}`);
    await expect(page.getByText(`ID: ${mail.id}`, { exact: true })).toBeVisible();
    await expect(page.getByText(/^FROM:/)).toBeVisible();
    await expect(page.getByText(/^TO:/)).toHaveCount(0);
    await expect(page.frameLocator('iframe').getByText(text)).toBeVisible();
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});
