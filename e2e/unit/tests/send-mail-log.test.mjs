import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';

import { getSendErrorCode, mailFailureLog } from '../../../worker/src/mails_api/send_mail_log.ts';

const loadHandler = (path, handler, mocks) => {
  const source = readFileSync(new URL('../../../worker/src/' + path, import.meta.url), 'utf8');
  const code = stripTypeScriptTypes(source.replace(/^import .*;$/gm, '')).replace(/^export /gm, '');
  const deps = { ...mocks, mailFailureLog, getSendErrorCode, i18n, getMailDomain, isSendMailBindingEnabled: () => true };
  return Function(...Object.keys(deps), code + '\nreturn ' + handler)(...Object.values(deps));
};

const i18n = { getMessagesbyContext: () => ({ OperationFailedMsg: 'Operation failed' }) };
const getMailDomain = () => 'example.org';
const failure = Object.defineProperty(new Error('private message'), 'code', { value: 'E_ACCOUNT_SUSPENDED' });
const binding = { send: async () => { throw failure; } };

test('raw admin send logs the binding code without exposing the provider message or changing the response', async t => {
  const log = t.mock.method(console, 'error', () => {});
  const send = loadHandler('admin_api/send_mail.ts', 'sendMailByBindingAdmin', { ensureSendMailLimit: async () => {} });
  const result = await send({
    env: { SEND_MAIL: binding },
    req: { json: async () => ({ from: 'a@example.org', to: 'b@example.org', subject: 'private subject', text: 'private body' }) },
    text: (message, status) => ({ message, status }),
  });
  assert.deepEqual(result, { message: 'Operation failed', status: 400 });
  assert.deepEqual(log.mock.calls[0].arguments, [{
    message: 'Mail send failed', stage: 'admin_binding', provider: 'cloudflare',
    senderDomain: 'example.org', code: 'E_ACCOUNT_SUSPENDED',
  }]);
});

test('a successful fallback preserves earlier Cloudflare and SMTP failures in order', async t => {
  const log = t.mock.method(console, 'warn', () => {});
  t.mock.method(console, 'log', () => {});
  const send = loadHandler('mails_api/send_mail_workflow.ts', 'sendMailWorkflow', {
    CONSTANTS: {}, getJsonSetting: async () => [], getJsonObjectValue: () => null,
    getDomainMapValue: map => map?.['example.org'], getStringValue: String,
    SendMailProvider: { Smtp: 'smtp', Resend: 'resend' },
    WorkerMailer: { send: async () => { throw new Error('Invalid RCPT TO: <b@example.org> 550 denied'); } },
    Resend: class { emails = { send: async () => ({ data: {} }) }; },
  });
  const env = { SEND_MAIL: binding, SEND_MAIL_FALLBACK_PROVIDERS: JSON.stringify([
    { provider: 'smtp', smtpConfig: { 'example.org': {} } },
    { provider: 'resend', resendToken: 'test-only' },
  ]) };
  assert.equal(await send({ env }, 'a@example.org', { to_mail: 'b@example.org' }, 'example.org'), true);
  assert.deepEqual(log.mock.calls.map(call => call.arguments[0]), [
    { message: 'Mail send failed', stage: 'primary', provider: 'cloudflare', senderDomain: 'example.org', code: 'E_ACCOUNT_SUSPENDED' },
    { message: 'Mail send failed', stage: 'fallback', provider: 'smtp', senderDomain: 'example.org', code: 'SMTP_550' },
  ]);
});

test('only bounded diagnostic codes survive untrusted provider errors', () => {
  assert.equal(getSendErrorCode(new Error('Resend error: validation_error private details')), 'validation_error');
  assert.equal(getSendErrorCode({ code: 'E_BAD b@example.org' }), 'unknown');
  assert.equal(getSendErrorCode(new Error('private message')), 'unknown');
  assert.equal(getSendErrorCode(null), 'unknown');
});
