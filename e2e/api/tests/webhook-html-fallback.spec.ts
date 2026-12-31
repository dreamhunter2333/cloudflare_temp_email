import { test, expect } from '@playwright/test';
import http from 'node:http';
import { lookup } from 'node:dns/promises';
import type { AddressInfo } from 'node:net';
import { WORKER_URL, createTestAddress, deleteAddress, seedTestMail } from '../../fixtures/test-helpers';

// HTML-only verification mail: the plain text part is missing, so Webhook
// payloads fall back to the shared htmlToText of the HTML body.
const CODE = '验证码 1234';
const LINK = 'https://example.com/verify?t=1';
const HTML_ONLY = `<p>${CODE} <a href="${LINK}">Verify</a></p>`;

// The receiver listens in the test process, so the worker (possibly another
// container) has to reach it: prefer an explicit host, else "e2e-runner" when
// that name resolves (Docker Compose network), else localhost.
async function receiverHost(): Promise<string> {
  if (process.env.E2E_RECEIVER_HOST) return process.env.E2E_RECEIVER_HOST;
  try {
    await lookup('e2e-runner');
    return 'e2e-runner';
  } catch {
    return 'localhost';
  }
}

async function startReceiver() {
  const payloads: any[] = [];
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      try {
        payloads.push(JSON.parse(Buffer.concat(chunks).toString()));
        res.writeHead(200).end();
      } catch {
        res.writeHead(400).end();
      }
    });
  });
  await new Promise<void>(resolve => server.listen(0, '0.0.0.0', resolve));
  const port = (server.address() as AddressInfo).port;
  return { server, payloads, url: `http://${await receiverHost()}:${port}` };
}

test('Webhook test sends fall back to HTML for HTML-only and blank-text mail', async ({ request }) => {
  const mailbox = await createTestAddress(request, 'webhookhtml');
  const headers = { Authorization: `Bearer ${mailbox.jwt}` };
  const { server, payloads, url } = await startReceiver();
  const settings = {
    enabled: true, url, method: 'POST',
    headers: '{"Content-Type":"application/json"}',
    body: '{"id":"${id}","text":"${parsedText}","html":"${parsedHtml}"}',
  };
  try {
    await seedTestMail(request, mailbox.address, { subject: 'HTML only', html: HTML_ONLY, text: null });
    await seedTestMail(request, mailbox.address, { subject: 'Blank text', html: HTML_ONLY, text: '  \n  ' });
    await seedTestMail(request, mailbox.address, { subject: 'Multipart', html: '<p>html body</p>', text: 'plain text body' });
    const list = await (await request.get(`${WORKER_URL}/api/mails?limit=10&offset=0`, { headers })).json();
    const idOf = (subject: string) => String(list.results.find((mail: any) => mail.raw.includes(`Subject: ${subject}`)).id);

    for (const endpoint of ['/api/webhook/test', '/admin/mail_webhook/test']) {
      for (const subject of ['HTML only', 'Blank text']) {
        const before = payloads.length;
        const response = await request.post(`${WORKER_URL}${endpoint}`, {
          headers, data: { ...settings, mail_id: Number(idOf(subject)) },
        });
        expect(response.ok(), await response.text()).toBe(true);
        await expect.poll(() => payloads.length).toBe(before + 1);
        const payload = payloads[before];
        expect(payload.id).toBe(idOf(subject));
        expect(payload.text).toContain(CODE);
        expect(payload.text).toContain('Verify');
        expect(payload.text).not.toContain(LINK);
        expect(payload.text).not.toContain('test parsed text');
      }

      const before = payloads.length;
      const response = await request.post(`${WORKER_URL}${endpoint}`, {
        headers, data: { ...settings, mail_id: Number(idOf('Multipart')) },
      });
      expect(response.ok(), await response.text()).toBe(true);
      await expect.poll(() => payloads.length).toBe(before + 1);
      expect(payloads[before].text).toBe('plain text body');
    }
  } finally {
    server.close();
    await deleteAddress(request, mailbox.jwt);
  }
});

test('Incoming HTML-only mail reaches admin and mailbox webhooks with the HTML body text', async ({ request }) => {
  const mailbox = await createTestAddress(request, 'webhookhtml2');
  const headers = { Authorization: `Bearer ${mailbox.jwt}` };
  const { server, payloads, url } = await startReceiver();
  const adminEndpoint = `${WORKER_URL}/admin/mail_webhook/settings`;
  const previousAdmin = await (await request.get(adminEndpoint)).json();
  const settings = {
    enabled: true, method: 'POST',
    headers: '{"Content-Type":"application/json"}',
    body: '{"subject":"${subject}","text":"${parsedText}"}',
  };
  try {
    const saveAdmin = await request.post(adminEndpoint, { data: { ...settings, url: `${url}/admin` } });
    expect(saveAdmin.ok(), await saveAdmin.text()).toBe(true);
    const saveUser = await request.post(`${WORKER_URL}/api/webhook/settings`, {
      headers, data: { ...settings, url: `${url}/user` },
    });
    expect(saveUser.ok(), await saveUser.text()).toBe(true);

    const from = 'html-only@test.example.com';
    const subject = `HTML only ${Date.now()}`;
    const raw = [
      `From: ${from}`,
      `To: ${mailbox.address}`,
      `Subject: ${subject}`,
      `Message-ID: <html-only-${Date.now()}@test>`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=utf-8`,
      ``,
      HTML_ONLY,
    ].join('\r\n');
    const received = await request.post(`${WORKER_URL}/__test/receive_mail`, {
      data: { from, to: mailbox.address, raw },
    });
    expect(received.ok(), await received.text()).toBe(true);

    await expect.poll(() => payloads.length).toBe(2);
    for (const payload of payloads) {
      expect(payload.subject).toBe(subject);
      expect(payload.text).toContain(CODE);
      expect(payload.text).toContain('Verify');
      expect(payload.text).not.toContain(LINK);
    }
  } finally {
    await request.post(adminEndpoint, { data: previousAdmin });
    server.close();
    await deleteAddress(request, mailbox.jwt);
  }
});
