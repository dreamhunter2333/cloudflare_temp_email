import { expect, test, type APIRequestContext } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { createTestAddress, deleteAddress, TEST_DOMAIN, WORKER_URL, WORKER_URL_ENV_OFF } from '../../fixtures/test-helpers';

const endpoint = (id: number | string, action: string = 'summarize') => `${WORKER_URL}/api/mails/${id}/${action}`;
const resultHeaders = { 'x-test-mail-processing-provider': 'workers-ai', 'x-lang': 'en' };
const auth = (jwt: string) => ({ Authorization: `Bearer ${jwt}` });

test('browser-configured models have an independent default-off flag', async ({ request }) => {
  const mailbox = await createTestAddress(request, 'custom-settings-');
  const getSettings = async (overrides = {}) => {
    const response = await request.get(`${WORKER_URL}/api/settings`, { headers: { ...auth(mailbox.jwt), ...overrides } });
    expect(response.ok()).toBe(true);
    return response.json();
  };
  const custom = { 'x-test-custom-mail-processing': 'true' };
  try {
    expect(await getSettings()).toMatchObject({ enableMailProcessing: false, enableCustomMailProcessing: false });
    expect(await getSettings(custom)).toMatchObject({ enableMailProcessing: false, enableCustomMailProcessing: true });
    expect(await getSettings(resultHeaders)).toMatchObject({
      enableMailProcessing: true, enableCustomMailProcessing: false,
    });
    expect(await getSettings({ ...custom, ...resultHeaders })).toMatchObject({
      enableMailProcessing: true, enableCustomMailProcessing: true,
    });
    const blocked = { ...resultHeaders, 'x-test-ai-allowlist': '{"enableAllowList":true,"allowList":[]}' };
    expect(await getSettings({ ...custom, ...blocked })).toMatchObject({
      enableMailProcessing: false, enableCustomMailProcessing: true,
    });
    expect((await request.post(endpoint(1), {
      headers: { ...custom, ...blocked, ...auth(mailbox.jwt) },
      data: { subject: 'Fake mail', text: 'Synthetic body' },
    })).status()).toBe(403);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

async function seedMail(
  request: APIRequestContext, address: string, jwt: string, mime: string, body: string,
  subject = 'An update', workerUrl = WORKER_URL,
) {
  const response = await request.post(`${workerUrl}/__test/seed_mail`, { data: {
    address, raw: `Subject: ${subject}\r\nContent-Type: ${mime}; charset=utf-8\r\n\r\n${body}`,
  } });
  expect(response.ok()).toBe(true);
  const inbox = await request.get(`${workerUrl}/api/mails?limit=1&offset=0`, { headers: auth(jwt) });
  expect(inbox.ok()).toBe(true);
  return (await inbox.json()).results[0];
}

test('custom proxy accepts public HTTPS model hosts and preserves mailbox authorization', async ({ request }) => {
  const owner = await createTestAddress(request, 'proxy-owner-');
  const other = await createTestAddress(request, 'proxy-other-');
  const origin = 'https://mail-processing.e2e.invalid';
  const publicBase = origin + '/v1';
  const enableProxy = {
    'x-test-https': 'true',
    'x-test-custom-mail-processing': 'true',
    'x-lang': 'en',
  };
  const headers = { ...enableProxy, ...auth(owner.jwt) };
  const key = 'e2e-mail-processing-key';
  const data = { action: 'summarize', protocol: 'openai-chat', baseUrl: publicBase, model: 'e2e-mail-model', apiKey: key, subject: 'Sample order', text: '' };
  try {
    const mail = await seedMail(request, owner.address, owner.jwt, 'text/plain', 'Original body');
    const url = endpoint(mail.id, 'custom-model');
    const checkBase = (baseUrl: string, headers: Record<string, string>) =>
      request.get(`${WORKER_URL}/api/mails/custom-model`, { headers, params: { baseUrl } });
    const preflight = await checkBase(publicBase, headers);
    expect(preflight.headers()['cache-control']).toBe('no-store');
    expect(await preflight.json()).toEqual({ allowed: true });
    expect(await (await checkBase('https://api.another.example.com/v2', headers)).json()).toEqual({ allowed: true });
    expect((await checkBase(publicBase, enableProxy)).status()).toBe(401);
    expect(await (await checkBase(publicBase, { ...headers, 'x-test-https': 'false' })).json()).toEqual({ allowed: false });
    expect(await (await checkBase(publicBase, { ...headers, 'x-test-custom-mail-processing': 'false' })).json()).toEqual({ allowed: false });
    const allowlisted = {
      ...headers, ...resultHeaders,
      'x-test-ai-allowlist': JSON.stringify({ enableAllowList: true, allowList: [owner.address] }),
    };
    expect(await (await checkBase(publicBase, allowlisted)).json()).toEqual({ allowed: true });
    for (const protocol of ['openai-chat', 'openai-responses', 'claude-messages']) {
      const summary = await request.post(url, { headers, data: { ...data, protocol } });
      expect(summary.status(), await summary.text()).toBe(200);
      expect(summary.headers()['cache-control']).toBe('no-store');
      expect(await summary.json()).toEqual({ text: 'Summary (en): Sample order' });
    }
    const html = '<a href="https://example.test/order">View order</a>';
    const translation = await request.post(url, {
      headers,
      data: { ...data, action: 'translate', text: undefined, html },
    });
    expect(translation.status(), await translation.text()).toBe(200);
    expect(await translation.json()).toEqual({
      subject: 'Translation (en): Sample order',
      html: '<a href="https://example.test/order">Translation (en): View order</a>',
    });
    expect((await request.post(url, { headers: enableProxy, data })).status()).toBe(401);
    expect((await request.post(url, { headers: { ...enableProxy, ...auth(other.jwt) }, data })).status()).toBe(404);
    expect((await request.post(url, { headers: { ...headers, 'x-test-https': 'false' }, data })).status()).toBe(403);
    expect((await request.post(url, { headers: { ...headers, 'x-test-custom-mail-processing': 'false' }, data })).status()).toBe(403);
    expect((await request.post(url, { headers: allowlisted, data })).status()).toBe(200);
    for (const baseUrl of [publicBase + '?x=1', publicBase.replace('https:', 'http:'),
      'https://localhost/', 'https://model.internal/', 'https://model.lan/', 'https://model.home.arpa/',
      'https://127.0.0.1/', 'https://[::1]/', 'https://8.8.8.8/', 'https://user:pass@model.example.com/']) {
      expect(await (await checkBase(baseUrl, headers)).json()).toEqual({ allowed: false });
      expect((await request.post(url, { headers, data: { ...data, baseUrl } })).status()).toBe(403);
    }
    const redirected = await request.post(url, { headers, data: { ...data, baseUrl: origin + '/redirect' } });
    expect(redirected.status()).toBe(502);
    const malformed = await request.post(url, { headers: { ...headers, 'content-type': 'application/json' }, data: Buffer.from(`{"apiKey":"${key}" broken`) });
    expect(malformed.status()).toBe(400);
    expect(await malformed.text()).not.toContain(key);
    const original = await request.get(`${WORKER_URL}/api/mails?limit=1&offset=0`, { headers: auth(owner.jwt) });
    expect((await original.json()).results[0]).toEqual(mail);
  } finally {
    await Promise.all([deleteAddress(request, owner.jwt), deleteAddress(request, other.jwt)]);
  }
});

test('custom model proxy works with only the custom processing switch and no public-fetch flag', async ({ request }) => {
  test.skip(!WORKER_URL_ENV_OFF, 'WORKER_URL_ENV_OFF is not configured');
  const { jwt, address, address_id } = await createTestAddress(request, 'proxy-no-public-fetch-', TEST_DOMAIN, WORKER_URL_ENV_OFF);
  const headers = { ...auth(jwt), 'x-test-https': 'true', 'x-test-custom-mail-processing': 'true', 'x-lang': 'en' };
  const baseUrl = 'https://mail-processing.e2e.invalid/v1';
  try {
    const settings = await request.get(`${WORKER_URL_ENV_OFF}/api/settings`, { headers });
    expect(await settings.json()).toMatchObject({ enableCustomMailProcessing: true });
    const check = await request.get(`${WORKER_URL_ENV_OFF}/api/mails/custom-model`, { headers, params: { baseUrl } });
    expect(await check.json()).toEqual({ allowed: true });
    const mail = await seedMail(request, address, jwt, 'text/plain', 'Synthetic body', 'A test message', WORKER_URL_ENV_OFF);
    const url = `${WORKER_URL_ENV_OFF}/api/mails/${mail.id}/custom-model`;
    const data = {
      protocol: 'openai-chat', baseUrl, model: 'e2e-mail-model',
      apiKey: 'e2e-mail-processing-key', subject: 'A test message', text: 'Synthetic body',
    };
    const summary = await request.post(url, { headers, data: { ...data, action: 'summarize' } });
    expect(await summary.json()).toEqual({ text: 'Summary (en): Subject: A test message\n\nSynthetic body' });
    const translation = await request.post(url, { headers, data: { ...data, action: 'translate' } });
    expect(await translation.json()).toEqual({
      subject: 'Translation (en): A test message', text: 'Translation (en): Synthetic body',
    });
  } finally {
    const deleted = await request.delete(`${WORKER_URL_ENV_OFF}/admin/delete_address/${address_id}`);
    expect(deleted.ok()).toBe(true);
  }
});

for (const provider of ['workers-ai', 'openai-chat', 'openai-responses', 'claude-messages']) {
  test(`${provider} processes only the requested mail and leaves the original unchanged`, async ({ request }) => {
    const { address, jwt } = await createTestAddress(request, 'process-');
    try {
      const mail = await seedMail(request, address, jwt, 'text/plain', 'Stored body', 'Stored subject');
      const headers = { ...auth(jwt), 'x-test-mail-processing-provider': provider, 'x-lang': 'zh' };
      const data = { subject: 'An update', text: 'Package arrived.' };
      const summary = await request.post(endpoint(mail.id), { headers, data });
      expect(summary.status(), await summary.text()).toBe(200);
      expect(summary.headers()['cache-control']).toBe('no-store');
      expect(await summary.json()).toEqual({ text: 'Summary (zh): Subject: An update\n\nPackage arrived.' });

      const translation = await request.post(endpoint(mail.id, 'translate'), { headers, data });
      expect(translation.status(), await translation.text()).toBe(200);
      expect(await translation.json()).toEqual({ subject: 'Translation (zh): An update', text: 'Translation (zh): Package arrived.' });
      const html = '<a href="https://example.test/order">View order</a>';
      const layout = await request.post(endpoint(mail.id, 'translate'), { headers, data: { subject: data.subject, html } });
      expect(layout.status(), await layout.text()).toBe(200);
      expect(await layout.json()).toEqual({
        subject: 'Translation (zh): An update',
        html: '<a href="https://example.test/order">Translation (zh): View order</a>',
      });
      const original = await request.get(`${WORKER_URL}/api/mails?limit=1&offset=0`, { headers: auth(jwt) });
      expect((await original.json()).results[0]).toEqual(mail);
    } finally {
      await deleteAddress(request, jwt);
    }
  });
}

test('requires an enabled feature, configured provider, and mailbox ownership', async ({ request }) => {
  const owner = await createTestAddress(request, 'process-owner-');
  const other = await createTestAddress(request, 'process-other-');
  try {
    const mail = await seedMail(request, owner.address, owner.jwt, 'text/plain', 'Private email');
    const url = endpoint(mail.id);
    const data = { subject: 'An update', text: 'Private email' };
    const settings = await request.get(`${WORKER_URL}/api/settings`, { headers: auth(owner.jwt) });
    expect((await settings.json()).enableMailProcessing).toBe(false);
    const enabledSettings = await request.get(`${WORKER_URL}/api/settings`, { headers: { ...resultHeaders, ...auth(owner.jwt) } });
    expect(await enabledSettings.json()).toMatchObject({ enableMailProcessing: true, enableMailProcessingReadFromServer: false });
    const disabledHeaders = { ...resultHeaders, ...auth(owner.jwt), 'x-test-mail-processing-enabled': 'false' };
    const disabled = await request.get(`${WORKER_URL}/api/settings`, { headers: disabledHeaders });
    expect(disabled.status()).toBe(200);
    expect((await disabled.json()).enableMailProcessing).toBe(false);
    expect((await request.post(url, { headers: disabledHeaders, data })).status()).toBe(403);
    expect((await request.post(url, { headers: auth(owner.jwt), data })).status()).toBe(403);
    expect((await request.post(url, { headers: resultHeaders, data })).status()).toBe(401);
    for (const action of ['summarize', 'translate']) {
      expect((await request.post(endpoint(mail.id, action), {
        headers: { ...resultHeaders, ...auth(other.jwt) }, data,
      })).status()).toBe(404);
    }
    const headers = { ...resultHeaders, ...auth(owner.jwt) };
    expect((await request.post(endpoint('invalid-id'), { headers, data })).status()).toBe(400);
    expect((await request.post(url, { headers, data: { subject: data.subject } })).status()).toBe(400);
    expect((await request.post(url, { headers, data: { ...data, text: ['invalid'] } })).status()).toBe(400);
    for (const malformed of ['', '{']) {
      const response = await request.post(url, {
        headers: { ...resultHeaders, ...auth(owner.jwt), 'content-type': 'application/json' }, data: Buffer.from(malformed),
      });
      expect(response.status()).toBe(500);
      expect((await response.json()).code).toBe('INTERNAL_SERVER_ERROR');
    }
  } finally {
    await deleteAddress(request, owner.jwt);
    await deleteAddress(request, other.jwt);
  }
});

test('mail processing does not consume the shared address creation quota', async ({ request }) => {
  const owner = await createTestAddress(request, 'process-quota-');
  const settingsUrl = `${WORKER_URL}/admin/ip_blacklist/settings`;
  const adminHeaders = { 'x-admin-auth': 'e2e-admin-pass' };
  const settings = await (await request.get(settingsUrl, { headers: adminHeaders })).json();
  const ip = `2001:db8::${randomBytes(2).toString('hex')}:${randomBytes(2).toString('hex')}`;
  let createdJwt: string | undefined;
  try {
    const mail = await seedMail(request, owner.address, owner.jwt, 'text/plain', 'An update');
    const saved = await request.post(settingsUrl, {
      headers: adminHeaders, data: { ...settings, enableDailyLimit: true, dailyRequestLimit: 1 },
    });
    expect(saved.ok()).toBe(true);

    const data = { subject: 'An update', text: 'A message' };
    const headers = { ...resultHeaders, ...auth(owner.jwt), 'cf-connecting-ip': ip };
    const disabled = await request.post(endpoint(mail.id), {
      headers: { ...headers, 'x-test-mail-processing-enabled': 'false' }, data,
    });
    expect(disabled.status()).toBe(403);
    expect((await request.post(endpoint(mail.id), { headers, data })).status()).toBe(200);

    const createAddress = (name: string) => request.post(`${WORKER_URL}/api/new_address`, {
      headers: { 'cf-connecting-ip': ip }, data: { name, domain: TEST_DOMAIN },
    });
    const name = `process-quota-${randomBytes(6).toString('hex')}`;
    const created = await createAddress(name);
    expect(created.status(), await created.text()).toBe(200);
    createdJwt = (await created.json()).jwt;
    expect((await createAddress(`${name}-2`)).status()).toBe(429);
  } finally {
    await request.post(settingsUrl, { headers: adminHeaders, data: settings });
    await deleteAddress(request, owner.jwt);
    if (createdJwt) await deleteAddress(request, createdJwt);
  }
});

test('accepts HTML only for translation and rejects an invalid model response', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'process-html');
  try {
    const mail = await seedMail(request, address, jwt, 'text/plain', 'Stored body');
    const url = endpoint(mail.id, 'translate');
    const headers = { ...auth(jwt), ...resultHeaders };
    const subject = 'An update';
    for (const html of [[], null, { body: 'One' }]) {
      expect((await request.post(url, { headers, data: { subject, html } })).status()).toBe(400);
    }
    expect((await request.post(url, { headers, data: { subject, text: 'One', html: '<p>One</p>' } })).status()).toBe(400);
    expect((await request.post(endpoint(mail.id), { headers, data: { subject, html: '<p>One</p>' } })).status()).toBe(400);
    expect((await request.post(url, { headers, data: { subject, html: ' ' } })).status()).toBe(422);
    const response = await request.post(url, {
      headers, data: { subject, html: '<p>fixture-invalid-html-output</p>' },
    });
    expect(response.status(), await response.text()).toBe(502);
    const empty = await request.post(url, { headers, data: { subject, html: '<p>fixture-empty-html-output</p>' } });
    expect(empty.status(), await empty.text()).toBe(200);
    expect(await empty.json()).toEqual({ subject: '', html: '' });
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('validates browser-provided content before the optional rate limiter', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'process-limit');
  try {
    const mail = await seedMail(request, address, jwt, 'text/plain', 'Stored text');
    const headers = {
      ...resultHeaders, ...auth(jwt),
      'x-test-rate-limited-key': '/api/mails/:mail_id/summarize|192.0.2.1',
      'cf-connecting-ip': '192.0.2.1',
    };
    for (const [data, status] of [
      [{ subject: '', text: '' }, 422],
      [{ subject: '', text: 'a'.repeat(24_001) }, 413],
      [{ subject: '', text: 'Valid text' }, 429],
    ] as const) {
      const response = await request.post(endpoint(mail.id), { headers, data });
      expect(response.status(), await response.text()).toBe(status);
    }
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('server-read mode parses owned mail and shares the input limit with client mode', async ({ request }) => {
  const owner = await createTestAddress(request, 'server-mail');
  const other = await createTestAddress(request, 'server-other');
  const clientHeaders = { ...resultHeaders, ...auth(owner.jwt) };
  const serverHeaders = { ...clientHeaders, 'x-test-mail-processing-read-from-server': 'true' };
  try {
    const settings = await request.get(`${WORKER_URL}/api/settings`, { headers: serverHeaders });
    expect(await settings.json()).toMatchObject({ enableMailProcessing: true, enableMailProcessingReadFromServer: true });

    const mail = await seedMail(request, owner.address, owner.jwt, 'text/plain', 'Stored pickup instructions', 'Original subject');
    const summary = await request.post(endpoint(mail.id), {
      headers: serverHeaders, data: { subject: 'Ignored', text: 'Ignored' },
    });
    expect(summary.status()).toBe(200);
    expect(await summary.json()).toEqual({ text: 'Summary (en): Subject: Original subject\n\nStored pickup instructions' });
    const plain = await request.post(endpoint(mail.id, 'translate'), {
      headers: serverHeaders, data: { format: 'text', targetLanguage: 'ja' },
    });
    expect(await plain.json()).toEqual({ subject: 'Translation (ja): Original subject', text: 'Translation (ja): Stored pickup instructions' });
    const fallback = await request.post(endpoint(mail.id, 'translate'), {
      headers: serverHeaders, data: { format: 'html' },
    });
    expect(await fallback.json()).toEqual({ subject: 'Translation (en): Original subject', text: 'Translation (en): Stored pickup instructions' });
    for (const action of ['summarize', 'translate']) {
      const response = await request.post(endpoint(mail.id, action), {
        headers: { ...serverHeaders, ...auth(other.jwt) }, data: {},
      });
      expect(response.status()).toBe(404);
    }

    const html = '<table style="color: #175e54"><tr><td>'
      + '<a href="https://example.test/pickup?ref=12&amp;slot=3">Open details</a></td></tr></table>'
      + '<p>Some long content. </p>'.repeat(510);
    expect(html.length).toBeGreaterThan(12_000);
    const stored = await seedMail(request, owner.address, owner.jwt, 'text/html', html, 'HTML pickup');
    const url = endpoint(stored.id, 'translate');
    const standard = await request.post(url, { headers: serverHeaders, data: { format: 'html' } });
    expect(standard.status(), await standard.text()).toBe(200);
    const result = await standard.json();
    expect(result.html).toContain('<a href="https://example.test/pickup?ref=12&amp;slot=3">Translation (en): Open details</a>');
    expect(result.html).toContain('<table style="color: #175e54">');
    const textOnly = await request.post(url, { headers: serverHeaders, data: { format: 'text' } });
    expect(await textOnly.json()).toEqual({ subject: 'Translation (en): HTML pickup', text: '' });
    for (const [headers, data] of [[serverHeaders, { format: 'html' }], [clientHeaders, { subject: 'HTML pickup', html }]] as const) {
      const limited = await request.post(url, {
        headers: { ...headers, 'x-test-mail-processing-max-input-length': '12000' }, data,
      });
      expect(limited.status()).toBe(413);
      const larger = await request.post(url, {
        headers: { ...headers, 'x-test-mail-processing-max-input-length': '24000' }, data,
      });
      expect(larger.status(), await larger.text()).toBe(200);
    }
  } finally {
    await deleteAddress(request, owner.jwt);
    await deleteAddress(request, other.jwt);
  }
});

test('all providers use the existing AI allowlist, including wildcard entries', async ({ request }) => {
  const allowed = await createTestAddress(request, 'processallowed');
  const denied = await createTestAddress(request, 'processdenied');
  const allowlist = JSON.stringify({ enableAllowList: true, allowList: [allowed.address.replace(/\w{12}@/, '*@')] });
  try {
    for (const mailbox of [allowed, denied]) {
      const mail = await seedMail(request, mailbox.address, mailbox.jwt, 'text/plain', 'A private update.');
      const canProcess = mailbox === allowed;
      for (const provider of ['workers-ai', 'openai-chat', 'openai-responses', 'claude-messages']) {
        const headers = { ...auth(mailbox.jwt), 'x-test-mail-processing-provider': provider, 'x-test-ai-allowlist': allowlist };
        const capability = await request.get(`${WORKER_URL}/api/settings`, { headers });
        expect(capability.ok()).toBe(true);
        expect((await capability.json()).enableMailProcessing).toBe(canProcess);
        for (const action of ['summarize', 'translate']) {
          const response = await request.post(endpoint(mail.id, action), { headers, data: { subject: 'An update', text: 'A private update.' } });
          expect(response.status(), await response.text()).toBe(canProcess ? 200 : 403);
        }
      }
    }
  } finally {
    await deleteAddress(request, allowed.jwt);
    await deleteAddress(request, denied.jwt);
  }
});

test('rejects empty or oversized mail, provider errors, and truncated Workers AI output', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'process-invalid-');
  const headers = { ...resultHeaders, ...auth(jwt) };
  try {
    const mail = await seedMail(request, address, jwt, 'text/plain', 'Stored body');
    const url = endpoint(mail.id, 'translate');
    for (const [body, status] of [
      ['', 422], ['a'.repeat(24_001), 413], ['fixture-provider-failure', 502], ['fixture-token-limit', 502],
      ['fixture-invalid-translation', 502], ['a'.repeat(100_000), 413],
    ] as const) {
      const response = await request.post(url, { headers, data: { subject: body ? 'An update' : '', text: body } });
      expect(response.status(), await response.text()).toBe(status);
      expect(await response.text()).not.toContain('Fixture provider failed');
      expect(await response.text()).not.toContain('Truncated result');
    }
    const response = await request.post(url, { headers, data: { subject: 'An update', text: '' } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ subject: 'Translation (en): An update', text: '' });
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('Workers AI rejects truncated summaries and accepts a normal stop', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'process-summary-');
  const headers = { ...resultHeaders, ...auth(jwt) };
  try {
    const mail = await seedMail(request, address, jwt, 'text/plain', 'Stored body');
    for (const body of ['fixture-token-limit', 'fixture-finish-length']) {
      const response = await request.post(endpoint(mail.id), { headers, data: { subject: 'An update', text: body } });
      expect(response.status(), await response.text()).toBe(502);
      expect(await response.text()).not.toContain('Truncated result');
    }
    const response = await request.post(endpoint(mail.id), {
      headers, data: { subject: 'An update', text: 'fixture-finish-stop' },
    });
    expect(response.status(), await response.text()).toBe(200);
    expect(await response.json()).toEqual({ text: 'Complete summary' });
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('keeps the generic failure response for incomplete model output and timeout', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'html-limits');
  try {
    const mail = await seedMail(request, address, jwt, 'text/html', '<p>fixture-token-limit</p>');
    const translate = endpoint(mail.id, 'translate');
    for (const provider of ['workers-ai', 'openai-chat', 'openai-responses', 'claude-messages']) {
      const headers = { ...resultHeaders, ...auth(jwt), 'x-test-mail-processing-provider': provider };
      const truncated = await request.post(translate, {
        headers: { ...headers, 'x-test-mail-processing-read-from-server': 'true' }, data: { format: 'html' },
      });
      expect(truncated.status()).toBe(502);
      const message = 'The AI service could not process this email. Try again later.';
      expect(await truncated.text()).toBe(message);
      for (const url of [translate, endpoint(mail.id)]) {
        const text = await request.post(url, { headers, data: { subject: 'Test', text: 'fixture-token-limit' } });
        expect(text.status()).toBe(502);
        expect(await text.text()).toBe(message);
      }
    }

    const headers = { ...resultHeaders, ...auth(jwt), 'x-test-mail-processing-provider': 'openai-responses' };
    const timeout = await request.post(translate, { headers, data: { subject: 'Test', html: '<p>fixture-provider-timeout</p>' } });
    expect(timeout.status()).toBe(502);
    expect(await timeout.text()).toBe('The AI service could not process this email. Try again later.');
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('uses the requested language and the configured Worker prompts', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'process-links');
  try {
    const mail = await seedMail(request, address, jwt, 'text/plain', 'Stored body');
    const data = { subject: 'An update', text: 'Confirm the update.' };
    const headers = { ...auth(jwt), ...resultHeaders,
      'x-test-summary-prompt': 'Highlight deadlines.', 'x-test-translation-prompt': 'Use a formal tone.' };
    const summary = await request.post(endpoint(mail.id), { headers, data });
    expect(summary.status(), await summary.text()).toBe(200);
    expect((await summary.json()).text).toMatch(/^Summary \(en\):/);
    const translation = await request.post(endpoint(mail.id, 'translate'), { headers, data: { ...data, targetLanguage: 'ja' } });
    expect(translation.status(), await translation.text()).toBe(200);
    const { subject, text } = await translation.json();
    expect(subject).toBe('Translation (ja): An update');
    expect(text).toBe('Translation (ja): Confirm the update.');
    const invalid = await request.post(endpoint(mail.id, 'translate'), { headers, data: { ...data, targetLanguage: 'invalid' } });
    expect(invalid.status()).toBe(400);
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('unreadable or invalid allowlist settings disable new AI actions without breaking mailbox settings', async ({ request }) => {
  const { address, jwt } = await createTestAddress(request, 'process-list-error');
  try {
    const mail = await seedMail(request, address, jwt, 'text/plain', 'A test message.');
    const baseUrl = 'https://mail-processing.e2e.invalid/v1';
    const headers = {
      ...resultHeaders, ...auth(jwt),
      'x-test-https': 'true',
      'x-test-custom-mail-processing': 'true',
    };
    const url = `${WORKER_URL}/api/settings`;
    const normal = await (await request.get(url, { headers })).json();
    expect(normal.enableMailProcessing).toBe(true);
    const disabled = await request.get(url, {
      headers: { ...headers, 'x-test-ai-allowlist': '{"enableAllowList":false,"allowList":[]}' },
    });
    expect((await disabled.json()).enableMailProcessing).toBe(true);
    const proxy = (headers: Record<string, string>) => request.post(endpoint(mail.id, 'custom-model'), {
      headers, data: {
        action: 'summarize', protocol: 'openai-chat', baseUrl, model: 'e2e-mail-model',
        apiKey: 'e2e-mail-processing-key', subject: 'An update', text: 'A test message.',
      },
    });
    const outsideAllowlist = { ...headers, 'x-test-ai-allowlist': '{"enableAllowList":true,"allowList":[]}' };
    expect(await (await request.get(url, { headers: outsideAllowlist })).json()).toMatchObject({
      enableMailProcessing: false, enableCustomMailProcessing: true,
    });
    expect((await proxy(outsideAllowlist)).status()).toBe(200);
    for (const [name, value] of [
      ['x-test-fail-ai-allowlist', 'read'],
      ['x-test-fail-ai-allowlist', 'json'],
      ['x-test-ai-allowlist', '{"allowList":[]}'],
      ['x-test-ai-allowlist', 'null'],
      ['x-test-ai-allowlist', '{"enableAllowList":true,"allowList":[123]}'],
    ]) {
      const failingHeaders = { ...headers, [name]: value };
      const settings = await request.get(url, { headers: failingHeaders });
      expect(settings.status(), await settings.text()).toBe(200);
      expect(await settings.json()).toEqual({
        address, send_balance: normal.send_balance, new_address_token: null, enableMailProcessing: false,
        enableMailProcessingReadFromServer: false, enableCustomMailProcessing: false,
      });
      const action = await request.post(endpoint(mail.id), {
        headers: failingHeaders, data: { subject: 'An update', text: 'A test message.' },
      });
      expect(action.status()).toBe(403);
      expect((await proxy(failingHeaders)).status()).toBe(403);
    }
  } finally {
    await deleteAddress(request, jwt);
  }
});
