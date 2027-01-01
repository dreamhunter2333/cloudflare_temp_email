import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';

// Real SSRF validator (not mocked), same module the Worker ships.
import { validateOutboundUrl } from '../../../worker/src/utils/ssrf.ts';
// Real body formatter: a non-string body throws here if not skipped first.
import { formatWebhookBody } from '../../../worker/src/utils/webhook.ts';

const loadTsModule = async (relativePath, mocks = {}) => {
  const fileUrl = new URL(relativePath, import.meta.url);
  const raw = readFileSync(fileUrl, 'utf8');
  const strippedImports = raw.replace(/^\s*import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  const js = stripTypeScriptTypes(strippedImports);
  const key = `__mock_${Math.random().toString(36).slice(2)}`;
  globalThis[key] = mocks;
  const mockDecl = Object.keys(mocks).length > 0
    ? `const { ${Object.keys(mocks).join(', ')} } = globalThis.${key};\n`
    : '';
  try {
    return await import(`data:text/javascript;base64,${Buffer.from(`${mockDecl}${js}`).toString('base64')}`);
  } finally {
    delete globalThis[key];
  }
};

const CONSTANTS = {
  WEBHOOK_KV_ADMIN_MAIL_SETTINGS_KEY: 'admin-mail-webhook',
  WEBHOOK_KV_SETTINGS_KEY: 'webhook-settings',
  WEBHOOK_KV_USER_SETTINGS_KEY: 'user-webhook',
};

const webhookTextCalls = { htmlToText: [] };

const loadCommon = (parsedEmail, calls = { htmlToText: [] }) =>
  loadTsModule('../../../worker/src/common.ts', {
    CONSTANTS,
    formatWebhookBody,
    getBooleanValue: () => true,
    getWebhookAttachments: async () => [],
    commonParseMail: async () => parsedEmail,
    validateOutboundUrl,
    htmlToText: (html) => { calls.htmlToText.push(html); return 'converted html'; },
  });

const common = await loadCommon({
  sender: 'sender@example.com', subject: 'subject',
  text: 'text', html: 'html', attachments: [], headers: [],
}, webhookTextCalls);

const mail = {
  id: '1', from: 'sender@example.com', to: 'mailbox@example.com',
  subject: 'subject', raw: 'raw', parsedText: 'text', parsedHtml: 'html',
  aiExtract: null, aiExtractType: '', aiExtractResult: '', aiExtractResultText: '',
};
const settingsFor = (url) => ({
  enabled: true, url, method: 'POST',
  headers: JSON.stringify({ 'Content-Type': 'application/json' }), body: '{}',
});
const originalFetch = globalThis.fetch;
const withFetch = (t, impl) => {
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = impl;
};

test('sendWebhook returns a failure instead of throwing when fetch rejects', async (t) => {
  withFetch(t, async () => { throw new Error('request failed'); });
  const result = await common.sendWebhook(settingsFor('https://example.com/hook'), mail);
  assert.equal(result.success, false);
  assert.match(result.message || '', /request failed/);
});

test('sendWebhook does not follow redirects', async (t) => {
  const calls = [];
  withFetch(t, async (url, init) => {
    calls.push({ url, init });
    return new Response(null, { status: 302, headers: { Location: 'http://127.0.0.1/admin' } });
  });
  const result = await common.sendWebhook(settingsFor('https://example.com/hook'), mail);
  assert.equal(result.success, false);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.redirect, 'manual');
});

test('sendWebhook rejects a private URL before fetching', async (t) => {
  let fetched = false;
  withFetch(t, async () => { fetched = true; return new Response('ok'); });
  const result = await common.sendWebhook(settingsFor('http://169.254.169.254/latest/meta-data/'), mail);
  assert.equal(result.success, false);
  assert.equal(fetched, false);
});

test('a failed admin delivery does not suppress mailbox delivery', async (t) => {
  const urls = [];
  withFetch(t, async (url) => {
    urls.push(url);
    if (url.includes('admin.example.com')) throw new Error('admin down');
    return new Response('ok');
  });
  const kv = {
    get: async (key) => {
      if (key === CONSTANTS.WEBHOOK_KV_ADMIN_MAIL_SETTINGS_KEY) return settingsFor('https://admin.example.com/hook');
      if (key.startsWith(CONSTANTS.WEBHOOK_KV_USER_SETTINGS_KEY)) return settingsFor('https://mailbox.example.com/hook');
      return null;
    },
  };
  const c = { env: { KV: kv, ENABLE_WEBHOOK: 'true', FRONTEND_URL: 'https://mail.example.com' } };
  await common.triggerWebhook(c, 'mailbox@example.com', { rawEmail: 'raw' }, undefined);
  assert.deepEqual(urls, ['https://admin.example.com/hook', 'https://mailbox.example.com/hook']);
});

for (const [name, body] of [['missing', undefined], ['array', []]]) {
  test(`a malformed admin body (${name}) is skipped, mailbox still receives once`, async (t) => {
    const urls = [];
    withFetch(t, async (url) => { urls.push(url); return new Response('ok'); });
    const admin = settingsFor('https://admin.example.com/hook');
    if (body === undefined) delete admin.body; else admin.body = body;
    const kv = {
      get: async (key) => {
        if (key === CONSTANTS.WEBHOOK_KV_ADMIN_MAIL_SETTINGS_KEY) return admin;
        if (key.startsWith(CONSTANTS.WEBHOOK_KV_USER_SETTINGS_KEY)) return settingsFor('https://mailbox.example.com/hook');
        return null;
      },
    };
    const c = { env: { KV: kv, ENABLE_WEBHOOK: 'true', FRONTEND_URL: 'https://mail.example.com' } };
    await common.triggerWebhook(c, 'mailbox@example.com', { rawEmail: 'raw' }, undefined);
    assert.deepEqual(urls, ['https://mailbox.example.com/hook']);
  });
}

// Save handlers: a legacy blocked URL can be turned off, re-enabling is rejected.
const handlerMocks = {
  CONSTANTS,
  WebhookSettings: class {},
  sendWebhook: common.sendWebhook,
  compileWebhookFilter: common.compileWebhookFilter,
  resolveWebhookParsedText: common.resolveWebhookParsedText,
  commonParseMail: async () => null,
  resolveRawEmail: async () => '',
  getWebhookAttachments: async () => [],
  validateOutboundUrl,
  i18n: { getMessagesbyContext: () => ({
    InvalidRequestBodyMsg: 'bad request',
    InvalidWebhookFilterMsg: 'bad filter',
    WebhookNotAllowedForUserMsg: 'not allowed',
  }) },
};
const adminApi = (await loadTsModule('../../../worker/src/admin_api/mail_webhook_settings.ts', handlerMocks)).default;
const mailboxApi = (await loadTsModule('../../../worker/src/mails_api/webhook_settings.ts', handlerMocks)).default;

const saveContext = (settings, puts) => ({
  req: { json: async () => settings },
  env: { KV: { get: async () => null, put: async (k, v) => puts.push([k, v]) } },
  get: () => ({ address: 'mailbox@example.com' }),
  text: (body, status) => ({ body, status }),
  json: (body) => ({ body, status: 200 }),
});

for (const [name, api] of [['admin', adminApi], ['mailbox', mailboxApi]]) {
  test(`${name} settings: disabling a legacy blocked URL saves, re-enabling is rejected`, async () => {
    const legacy = { ...settingsFor('http://127.0.0.1:8080/admin'), enabled: false };
    const puts = [];
    const off = await api.saveWebhookSettings(saveContext(legacy, puts));
    assert.equal(off.status, 200);
    assert.equal(puts.length, 1);

    const on = await api.saveWebhookSettings(saveContext({ ...legacy, enabled: true }, puts));
    assert.equal(on.status, 400);
    assert.equal(puts.length, 1);
  });
}


const mailSettings = (url, body) => ({ ...settingsFor(url), body });
const adminKv = (body) => ({
  get: async (key) => key === CONSTANTS.WEBHOOK_KV_ADMIN_MAIL_SETTINGS_KEY
    ? mailSettings('https://admin.example.com/hook', body) : null,
});
const webhookContext = (body) => ({
  env: { KV: adminKv(body), ENABLE_WEBHOOK: 'true', FRONTEND_URL: 'https://mail.example.com' },
});

test('triggerWebhook converts HTML once when text is blank and the template uses ${parsedText}', async (t) => {
  const calls = { htmlToText: [] };
  const blank = await loadCommon({
    sender: 'sender@example.com', subject: 'subject',
    text: '   ', html: '<p>HTML only</p>', attachments: [], headers: [],
  }, calls);
  const bodies = [];
  withFetch(t, async (url, init) => { bodies.push(JSON.parse(init.body)); return new Response('ok'); });
  await blank.triggerWebhook(webhookContext('{"text":"${parsedText}"}'), 'mailbox@example.com', { rawEmail: 'raw' }, undefined);
  assert.deepEqual(calls.htmlToText, ['<p>HTML only</p>']);
  assert.equal(bodies.length, 1);
  assert.equal(bodies[0].text, 'converted html');
});

test('triggerWebhook skips the HTML conversion when the template omits ${parsedText}', async (t) => {
  const calls = { htmlToText: [] };
  const blank = await loadCommon({
    sender: 'sender@example.com', subject: 'subject',
    text: '   ', html: '<p>HTML only</p>', attachments: [], headers: [],
  }, calls);
  const bodies = [];
  withFetch(t, async (url, init) => { bodies.push(JSON.parse(init.body)); return new Response('ok'); });
  await blank.triggerWebhook(webhookContext('{"subject":"${subject}"}'), 'mailbox@example.com', { rawEmail: 'raw' }, undefined);
  assert.equal(calls.htmlToText.length, 0);
  assert.equal(bodies.length, 1);
  assert.equal(bodies[0].subject, 'subject');
  assert.equal('text' in bodies[0], false);
});

test('triggerWebhook keeps a non-blank plain text part as is', async (t) => {
  const calls = { htmlToText: [] };
  const plain = await loadCommon({
    sender: 'sender@example.com', subject: 'subject',
    text: 'plain body', html: '<p>HTML only</p>', attachments: [], headers: [],
  }, calls);
  const bodies = [];
  withFetch(t, async (url, init) => { bodies.push(JSON.parse(init.body)); return new Response('ok'); });
  await plain.triggerWebhook(webhookContext('{"text":"${parsedText}"}'), 'mailbox@example.com', { rawEmail: 'raw' }, undefined);
  assert.equal(calls.htmlToText.length, 0);
  assert.equal(bodies[0].text, 'plain body');
});
