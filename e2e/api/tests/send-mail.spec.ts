import { test, expect } from '@playwright/test';
import {
  createTestAddress,
  deleteAddress,
  deleteAllMailpitMessages,
  onMailpitMessage,
  WORKER_URL,
  MAILPIT_API,
} from '../../fixtures/test-helpers';

test.describe('Send Mail via SMTP', () => {
  test.beforeEach(async ({ request }) => {
    await deleteAllMailpitMessages(request);
  });

  test('outbound review blocks before delivery and charging only when enabled', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'send-review');
    const headers = { Authorization: `Bearer ${jwt}`, 'x-lang': 'en' };
    const send = (content: string, enabled = 'true', extra = {}) => request.post(`${WORKER_URL}/api/send_mail`, {
      headers: { ...headers, 'x-test-send-review': enabled, ...extra },
      data: { to_mail: 'recipient@test.example.com', subject: 'Review', content, isAdmin: true },
    });
    const balance = async () => (await (await request.get(`${WORKER_URL}/api/send_balance`, { headers })).json()).send_balance;
    try {
      const blocked = await send('flagged');
      expect(blocked.status()).toBe(400);
      expect(await blocked.text()).toBe('This email contains sensitive information. Please edit it before sending.');
      const zh = await send('flagged', 'true', { 'x-lang': 'zh' });
      expect(await zh.text()).toBe('邮件包含敏感信息，请修改后再发送。');
      expect((await send('x'.repeat(24001))).status()).toBe(400);
      for (const content of ['invalid', 'failure']) {
        expect((await send(content)).status()).toBe(503);
      }
      expect((await send('ok', 'true', { 'x-test-rate-limited-key': `send-review|${address}` })).status()).toBe(503);
      const deliveries = async () => {
        const response = await request.get(`${MAILPIT_API}/v1/messages`);
        return (await response.json()).messages.filter((m: { From: { Address: string } }) => m.From.Address === address);
      };
      expect(await deliveries()).toHaveLength(0);
      expect(await balance()).toBe(10);
      const sent = await request.get(`${WORKER_URL}/api/sendbox?limit=20&offset=0`, { headers });
      expect((await sent.json()).results).toHaveLength(0);
      expect((await send('ok')).ok()).toBe(true);
      expect((await send('flagged', 'false')).ok()).toBe(true);
      const sendHtml = (content: string) => request.post(`${WORKER_URL}/api/send_mail`, {
        headers: { ...headers, 'x-test-send-review': 'true' },
        data: {
          to_mail: 'recipient@test.example.com', subject: 'HTML review', is_html: true,
          content,
        },
      });
      expect((await sendHtml('<img src="data:image/png;base64,AAAA" alt="image.png">')).status()).toBe(400);
      expect((await sendHtml('<img src="data:image/png;base64,AAAA')).status()).toBe(400);
      expect((await sendHtml('<p>&nbsp;&#32;&#x20;</p>')).status()).toBe(400);
      const html = await sendHtml(`Before<a href="https://example.invalid/"><IMG title="a > b" src="data:image/png;base64,${'A'.repeat(32000)}"></a>After`);
      expect(html.ok(), await html.text()).toBe(true);
      await expect.poll(async () => (await deliveries()).length).toBe(3);
      expect(await balance()).toBe(7);
    } finally {
      await deleteAddress(request, jwt);
    }
  });

  test('send HTML email and verify in Mailpit', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'sender-test');
    const subject = `E2E Test ${Date.now()}`;
    const htmlContent = '<h1>Hello</h1><p>This is an <b>E2E test</b> email.</p>';

    // Start listening for the message BEFORE sending
    const listener = onMailpitMessage((m) => m.Subject === subject);
    await listener.ready;

    // Send mail via worker API
    const sendRes = await request.post(`${WORKER_URL}/api/send_mail`, {
      headers: { Authorization: `Bearer ${jwt}` },
      data: {
        from_name: 'E2E Sender',
        to_name: 'E2E Recipient',
        to_mail: 'recipient@test.example.com',
        subject,
        content: htmlContent,
        is_html: true,
      },
    });
    expect(sendRes.ok()).toBe(true);

    // Wait for Mailpit WebSocket "new" event — no polling
    const mail = await listener.message;
    expect(mail.From.Address).toBe(address);
    expect(mail.To[0].Address).toBe('recipient@test.example.com');

    // Balance should auto-initialize to 10 and then decrement to 9 after sending.
    const settingsRes = await request.get(`${WORKER_URL}/api/send_balance`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    expect(settingsRes.ok()).toBe(true);
    const settings = await settingsRes.json();
    expect(settings.send_balance).toBe(9);

    // Cleanup
    await deleteAddress(request, jwt);
  });

  test('external sending stores mail fields without bearer credentials', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'external-sender');
    const mail = {
      from_name: 'External sender', to_name: 'Recipient', to_mail: 'recipient@test.example.com',
      subject: `External ${Date.now()}`, content: 'External message', is_html: false,
    };
    try {
      const listener = onMailpitMessage(message => message.Subject === mail.subject);
      await listener.ready;
      const response = await request.post(`${WORKER_URL}/external/api/send_mail`, {
        data: { ...mail, token: jwt, extra_credential: 'must-not-be-stored' },
      });
      expect(response.ok(), await response.text()).toBe(true);
      expect((await listener.message).From.Address).toBe(address);
      const sendbox = await request.get(`${WORKER_URL}/api/sendbox?limit=20&offset=0`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      expect(sendbox.ok()).toBe(true);
      const { results } = await sendbox.json();
      expect(results).toHaveLength(1);
      const stored = JSON.parse(results[0].raw);
      expect(stored).toMatchObject(mail);
      expect(stored).not.toHaveProperty('token');
      expect(stored).not.toHaveProperty('extra_credential');
    } finally {
      await deleteAddress(request, jwt);
    }
  });
});
