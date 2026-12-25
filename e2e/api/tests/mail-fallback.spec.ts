import { expect, test, type APIRequestContext } from '@playwright/test';
import {
  createTestAddress, deleteAddress, getAddressSender, onMailpitMessage, requestSendAccess, TEST_DOMAIN,
} from '../../fixtures/test-helpers';

const limited = { provider: 'resend', resendToken: 're_test_limited' };
const working = { provider: 'resend', resendToken: 're_test_ok' };
const smtp = { provider: 'smtp', smtpConfig: 'mailpit' };
const mail = {
  from_name: '', to_mail: 'recipient@example.test', to_name: 'Recipient',
  subject: 'Fallback test', content: 'Test message', is_html: false,
};

function delivery(mode: string, backups?: unknown[] | string) {
  return {
    'x-test-mail-delivery': mode,
    ...(backups === undefined ? {} : {
      'x-test-mail-backups': typeof backups === 'string' ? backups : JSON.stringify(backups),
    }),
  };
}

async function sent(request: APIRequestContext, jwt: string) {
  const response = await request.get('/api/sendbox?limit=10&offset=0', {
    headers: { Authorization: `Bearer ${jwt}` },
  });
  expect(response.ok()).toBe(true);
  return (await response.json()).results;
}

test.describe('Mail provider fallback', () => {
  for (const scenario of [
    { name: 'primary success stops the chain', mode: 'ok', backups: [working], calls: ['binding'], ok: true },
    { name: 'Cloudflare quota selects the first working token', mode: 'limited',
      backups: [limited, limited, working, smtp], calls: ['binding', 'resend-limited', 'resend-ok'], ok: true },
    { name: 'Resend matches the sender domain, ignoring case and surrounding spaces', mode: 'limited',
      backups: [{ ...limited, domains: ['example.test'] }, { ...working, domains: ['other.test', ' TEST.EXAMPLE.COM '] }],
      calls: ['binding', 'resend-ok'], ok: true },
    { name: 'a skipped domain leaves the token available for a later match', mode: 'limited',
      backups: [{ ...working, domains: ['other.test'] }, limited, { ...working, domains: [TEST_DOMAIN] }],
      calls: ['binding', 'resend-limited', 'resend-ok'], ok: true },
    { name: 'a parent domain does not match a subdomain', mode: 'limited',
      backups: [{ ...working, domains: ['example.com'] }], calls: ['binding'], ok: false },
    { name: 'empty or malformed domain filters skip Resend', mode: 'limited',
      backups: [{ ...working, domains: [] }, { ...working, domains: null }, { ...working, domains: TEST_DOMAIN }],
      calls: ['binding'], ok: false },
    { name: 'primary Resend uses a distinct backup token', mode: 'resend',
      backups: [limited, working], calls: ['resend-limited', 'resend-ok'], ok: true },
    { name: 'a non-JSON Resend 503 allows the next provider', mode: 'limited',
      backups: [{ provider: 'resend', resendToken: 're_test_503' }, working],
      calls: ['binding', 'resend-503', 'resend-ok'], ok: true },
    { name: 'a non-JSON Resend 403 also tries the next provider', mode: 'limited',
      backups: [{ provider: 'resend', resendToken: 're_test_403' }, working],
      calls: ['binding', 'resend-403', 'resend-ok'], ok: true },
    { name: 'Cloudflare rejection uses the next provider', mode: 'denied', backups: [working],
      calls: ['binding', 'resend-ok'], ok: true },
    { name: 'no secret preserves the original failure', mode: 'limited', calls: ['binding'], ok: false },
    { name: 'invalid JSON preserves the original failure', mode: 'limited', backups: '{', calls: ['binding'], ok: false },
    { name: 'unusable entries are skipped', mode: 'limited',
      backups: [null, {}, { provider: 'smtp', smtpConfig: {} }, working], calls: ['binding', 'resend-ok'], ok: true },
    { name: 'all providers fail without a debit', mode: 'limited',
      backups: [limited], calls: ['binding', 'resend-limited'], ok: false },
  ]) {
    test(scenario.name, async ({ request }) => {
      const { address, jwt } = await createTestAddress(request, 'fallback');
      try {
        const result = await request.post('/api/send_mail', {
          headers: { Authorization: `Bearer ${jwt}`, ...delivery(scenario.mode, scenario.backups) },
          data: mail,
        });
        expect(result.status(), await result.text()).toBe(scenario.ok ? 200 : 400);
        const expected = scenario.calls.map(call => call === 'binding' ? 'binding:' + address : call);
        expect(JSON.parse(result.headers()['x-test-mail-attempts'])).toEqual(expected);
        expect((await getAddressSender(request, address)).balance).toBe(scenario.ok ? 9 : 10);
        expect(await sent(request, jwt)).toHaveLength(scenario.ok ? 1 : 0);
      } finally {
        await deleteAddress(request, jwt);
      }
    });
  }

  test('verified delivery is free and a successful paid backup debits once', async ({ request }) => {
    const { address, jwt } = await createTestAddress(request, 'verified');
    const settings = await (await request.get('/admin/account_settings')).json();
    try {
      const saved = await request.post('/admin/account_settings', {
        headers: delivery('ok'), data: { ...settings, verifiedAddressList: [mail.to_mail] },
      });
      expect(saved.ok(), await saved.text()).toBe(true);
      for (const mode of ['ok', 'limited']) {
        const result = await request.post('/api/send_mail', {
          headers: { Authorization: `Bearer ${jwt}`, ...delivery(mode, [working]) }, data: mail,
        });
        expect(result.ok(), await result.text()).toBe(true);
        expect(JSON.parse(result.headers()['x-test-mail-attempts'])).toEqual(
          mode === 'ok' ? ['verified:' + address] : ['verified:' + address, 'resend-ok'],
        );
        expect((await getAddressSender(request, address)).balance).toBe(mode === 'ok' ? 10 : 9);
      }
      expect(await sent(request, jwt)).toHaveLength(2);
    } finally {
      const restored = await request.post('/admin/account_settings', { headers: delivery('ok'), data: settings });
      await deleteAddress(request, jwt);
      expect(restored.ok()).toBe(true);
    }
  });

  test('Cloudflare and Resend fail before SMTP delivers once', async ({ request }) => {
    const { address, jwt } = await createTestAddress(request, 'smtpbackup');
    try {
      const listener = onMailpitMessage(message => message.From.Address === address);
      await listener.ready;
      const result = await request.post('/api/send_mail', {
        headers: { Authorization: `Bearer ${jwt}`, ...delivery('limited', [limited, smtp, working]) },
        data: mail,
      });
      expect(result.ok(), await result.text()).toBe(true);
      expect(JSON.parse(result.headers()['x-test-mail-attempts'])).toEqual(['binding:' + address, 'resend-limited']);
      expect((await listener.message).To).toMatchObject([{ Address: mail.to_mail, Name: mail.to_name }]);
      expect((await getAddressSender(request, address)).balance).toBe(9);
      expect(await sent(request, jwt)).toHaveLength(1);
    } finally {
      await deleteAddress(request, jwt);
    }
  });
});

test.describe('Verification sender fallback', () => {
  let settings: Record<string, unknown>;
  test.beforeEach(async ({ request }) => {
    settings = await (await request.get('/admin/user_settings')).json();
  });
  test.afterEach(async ({ request }) => {
    const restored = await request.post('/admin/user_settings', { data: settings });
    expect(restored.ok()).toBe(true);
  });

  test('validates the optional list separately from the primary sender', async ({ request }) => {
    const primary = { enable: true, enableMailVerify: true, verifyMailSender: 'verify@' + TEST_DOMAIN };
    for (const fallbackEmailSenders of [undefined, [], ['backup@' + TEST_DOMAIN]]) {
      const saved = await request.post('/admin/user_settings', { data: { ...primary, fallbackEmailSenders } });
      expect(saved.ok()).toBe(true);
      const result = await request.get('/admin/user_settings');
      expect(await result.json()).toMatchObject({ ...primary, fallbackEmailSenders: fallbackEmailSenders ?? [] });
    }
    for (const fallbackEmailSenders of ['invalid', ['bad@other.example'], ['"backup@' + TEST_DOMAIN], [null]]) {
      const result = await request.post('/admin/user_settings', { data: { ...primary, fallbackEmailSenders } });
      expect(result.status()).toBe(400);
    }
    const disabled = await request.post('/admin/user_settings', {
      data: { ...primary, enableMailVerify: false, fallbackEmailSenders: ['old@other.example'] },
    });
    expect(disabled.ok()).toBe(true);
  });

  test('Resend checks the domain of each verification sender', async ({ request }) => {
    const main = await createTestAddress(request, 'verify', 'manual.example.com');
    const backup = await createTestAddress(request, 'backup');
    try {
      const saved = await request.post('/admin/user_settings', {
        data: { enable: true, enableMailVerify: true, verifyMailSender: main.address,
          fallbackEmailSenders: [backup.address] },
      });
      expect(saved.ok()).toBe(true);
      const result = await request.post('/user_api/verify_code', {
        headers: delivery('limited', [{ ...working, domains: [TEST_DOMAIN] }]),
        data: { email: `domains-${Date.now()}@example.test` },
      });
      expect(result.ok(), await result.text()).toBe(true);
      expect(JSON.parse(result.headers()['x-test-mail-attempts'])).toEqual([
        'binding:' + main.address, 'binding:' + backup.address, 'resend-ok',
      ]);
      expect(await sent(request, main.jwt)).toHaveLength(0);
      expect(await sent(request, backup.jwt)).toHaveLength(1);
    } finally {
      await deleteAddress(request, main.jwt);
      await deleteAddress(request, backup.jwt);
    }
  });

  test('failed attempts try every sender and leave no archive or cooldown', async ({ request }) => {
    const main = await createTestAddress(request, 'verify');
    const backup = await createTestAddress(request, 'backup');
    const email = `retry-${Date.now()}@example.test`;
    try {
      const saved = await request.post('/admin/user_settings', {
        data: { enable: true, enableMailVerify: true, verifyMailSender: main.address,
          fallbackEmailSenders: [backup.address] },
      });
      expect(saved.ok()).toBe(true);
      const send = (mode: string) => request.post('/user_api/verify_code', {
        headers: delivery(mode, [limited]), data: { email },
      });
      const failed = await send('denied');
      expect(failed.status()).toBe(500);
      expect(await failed.text()).toContain('Resend limited');
      expect(JSON.parse(failed.headers()['x-test-mail-attempts'])).toEqual([
        'binding:' + main.address, 'resend-limited', 'binding:' + backup.address, 'resend-limited',
      ]);
      expect(await sent(request, main.jwt)).toHaveLength(0);
      expect(await sent(request, backup.jwt)).toHaveLength(0);
      const retry = await send('ok');
      expect(retry.ok(), await retry.text()).toBe(true);
      expect(JSON.parse(retry.headers()['x-test-mail-attempts'])).toEqual(['binding:' + main.address]);
      const archived = await sent(request, main.jwt);
      expect(archived).toHaveLength(1);
      expect(JSON.parse(archived[0].raw)).toMatchObject({
        subject: 'Temp Mail verification code', content: expect.stringMatching(/^Your verification code is \d{6}\.$/),
      });
    } finally {
      await deleteAddress(request, main.jwt);
      await deleteAddress(request, backup.jwt);
    }
  });

  test('a counter cleanup failure after delivery does not send a second code', async ({ request }) => {
    const main = await createTestAddress(request, 'verify');
    const account = await (await request.get('/admin/account_settings')).json();
    account.sendMailLimitConfig ??= {
      dailyEnabled: false, dailyLimit: null, monthlyEnabled: false, monthlyLimit: null,
    };
    try {
      const enabled = await request.post('/admin/account_settings', {
        data: { ...account, sendMailLimitConfig: {
          dailyEnabled: true, dailyLimit: -1, monthlyEnabled: false, monthlyLimit: null,
        } },
      });
      expect(enabled.ok(), await enabled.text()).toBe(true);
      const saved = await request.post('/admin/user_settings', {
        data: { enable: true, enableMailVerify: true, verifyMailSender: main.address,
          fallbackEmailSenders: ['unused@' + TEST_DOMAIN] },
      });
      expect(saved.ok()).toBe(true);
      const result = await request.post('/user_api/verify_code', {
        headers: { ...delivery('ok'), 'x-test-fail-db-batch': 'throw' },
        data: { email: `counter-${Date.now()}@example.test` },
      });
      expect(result.ok(), await result.text()).toBe(true);
      expect(JSON.parse(result.headers()['x-test-mail-attempts'])).toEqual(['binding:' + main.address]);
      expect(await sent(request, main.jwt)).toHaveLength(1);
    } finally {
      const restored = await request.post('/admin/account_settings', { data: account });
      await deleteAddress(request, main.jwt);
      expect(restored.ok()).toBe(true);
    }
  });

  test('exhausts providers first, archives once and reuses the delivered code', async ({ request }) => {
    const main = await createTestAddress(request, 'verify', 'manual.example.com');
    const backup = await createTestAddress(request, 'backup');
    const email = `verify-${Date.now()}@example.test`;
    try {
      const saved = await request.post('/admin/user_settings', {
        data: { enable: true, enableMailVerify: true, verifyMailSender: main.address,
          fallbackEmailSenders: [main.address, backup.address, 'unused@' + TEST_DOMAIN] },
      });
      expect(saved.ok(), await saved.text()).toBe(true);
      await requestSendAccess(request, backup.jwt);
      const headers = {
        ...delivery('limited', [limited, smtp]), 'x-lang': 'zh',
        'x-test-send-review': 'true', 'x-test-rate-limited-key': `send-review|${backup.address}`,
      };
      const listener = onMailpitMessage(message => message.From.Address === backup.address);
      await listener.ready;
      const result = await request.post('/user_api/verify_code', { headers, data: { email } });
      expect(result.ok(), await result.text()).toBe(true);
      expect(JSON.parse(result.headers()['x-test-mail-attempts'])).toEqual([
        'binding:' + main.address, 'resend-limited', 'binding:' + backup.address, 'resend-limited',
      ]);
      const delivered = await listener.message;
      expect(delivered.To[0].Address).toBe(email);
      expect(delivered.Subject).toBe('Temp Mail 注册验证码');
      expect(delivered.From.Name).toBe('Temp Mail 注册验证');
      expect(await sent(request, main.jwt)).toHaveLength(0);
      expect((await getAddressSender(request, backup.address)).balance).toBe(10);
      const archived = await sent(request, backup.jwt);
      expect(archived).toHaveLength(1);
      const stored = JSON.parse(archived[0].raw);
      expect(stored.subject).toBe(delivered.Subject);
      const code = stored.content.match(/^你的注册验证码是 (\d{6})。$/)[1];
      const repeated = await request.post('/user_api/verify_code', { headers, data: { email } });
      expect(repeated.status()).toBe(400);
      expect(JSON.parse(repeated.headers()['x-test-mail-attempts'])).toEqual([]);
      const registration = await request.post('/user_api/register', {
        data: { email, password: 'e2e-register-password', code },
      });
      expect(registration.ok(), await registration.text()).toBe(true);
    } finally {
      await deleteAddress(request, main.jwt);
      await deleteAddress(request, backup.jwt);
    }
  });
});
