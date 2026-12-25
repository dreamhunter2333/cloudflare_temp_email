import { test, expect } from '@playwright/test';
import accountSettings from '../../../worker/src/admin_api/account_settings_api';
import { isBlocked } from '../../../worker/src/email/black_list';
import { CONSTANTS } from '../../../worker/src/constants';
import { WORKER_URL, createTestAddress, deleteAddress } from '../../fixtures/test-helpers';

const blockedDomain = 'blocked-sender.e2e.invalid';
const blocked = `sender@${blockedDomain}`;
const allowed = 'sender@allowed.e2e.invalid';

const senderMessage = (from: string, headerFrom?: string) => ({
  from,
  headers: new Headers(headerFrom ? { From: headerFrom } : {}),
});

test.describe('Sender blacklist matching', () => {
  for (const source of ['environment', 'KV']) {
    for (const [name, from, headerFrom, expected] of [
      ['envelope only', blocked, allowed, true],
      ['header only', allowed, blocked, true],
      ['both', blocked, blocked, true],
      ['neither', allowed, allowed, false],
      ['missing header', blocked, undefined, true],
      ['missing header, allowed envelope', allowed, undefined, false],
      ['empty envelope', '', blocked, true],
      ['second From address matches', allowed, `${allowed}, ${blocked}`, true],
      ['multiple allowed From addresses', allowed, `${allowed}, other@allowed.e2e.invalid`, false],
      ['quoted display name with comma', allowed, `"Example, Inc." <${blocked}>`, true],
      ['display name is not matched', allowed, `"${blocked}" <${allowed}>`, false],
      ['encoded display name', allowed, `=?UTF-8?B?5rWL6K+V?= <${blocked}>`, true],
      ['group member matches', allowed, `Team: ${allowed}, ${blocked};`, true],
      ['invalid first address still checks later addresses', allowed, `invalid, ${blocked}`, true],
      ['encoded address-shaped display name is not matched', allowed, `=?UTF-8?B?${Buffer.from(blocked).toString('base64')}?= <${allowed}>`, false],
    ] as const) {
      test(`${source}: ${name}`, async () => {
        let reads = 0;
        const env = {
          BLACK_LIST: source === 'environment' ? `other.invalid,${blockedDomain}` : '',
          KV: {
            get: async (key: string, type: string) => {
              reads++;
              expect(key).toBe(CONSTANTS.EMAIL_KV_BLACK_LIST);
              expect(type).toBe('json');
              return source === 'KV' ? ['other.invalid', blockedDomain] : [];
            },
          },
        } as unknown as Bindings;
        expect(await isBlocked(senderMessage(from, headerFrom), env)).toBe(expected);
        expect(reads).toBe(source === 'environment' && expected ? 0 : 1);
      });
    }
  }

  test('environment blacklist works without KV', async () => {
    const env = { BLACK_LIST: blockedDomain } as Bindings;
    expect(await isBlocked(senderMessage(allowed, blocked), env)).toBe(true);
    expect(await isBlocked(senderMessage(allowed), env)).toBe(false);
    expect(await isBlocked(senderMessage(allowed, blocked), {} as Bindings)).toBe(false);
  });

  test('missing KV value does not reject mail', async () => {
    const env = { KV: { get: async () => null } } as unknown as Bindings;
    expect(await isBlocked(senderMessage(allowed, blocked), env)).toBe(false);
  });

  for (const source of ['environment', 'KV']) {
    for (const failure of ['header read', 'address parsing']) {
      for (const from of [blocked, allowed]) {
        test(`${source}: ${failure} failure preserves envelope check for ${from}`, async () => {
          const message = senderMessage(from);
          message.headers.get = () => {
            if (failure === 'header read') throw new Error('Injected header read failure');
            return { toString: () => { throw new Error('Injected address parsing failure'); } } as unknown as string;
          };
          let reads = 0;
          const env = {
            BLACK_LIST: source === 'environment' ? blockedDomain : '',
            KV: { get: async () => {
              reads++;
              return source === 'KV' ? [blockedDomain] : [];
            } },
          } as unknown as Bindings;
          expect(await isBlocked(message, env)).toBe(from === blocked);
          expect(reads).toBe(source === 'environment' && from === blocked ? 0 : 1);
        });
      }
    }

    for (const [name, rule, expected] of [
      ['exact address', blocked, true],
      ['substring', 'blocked-sender', true],
      ['case sensitive', blocked.toUpperCase(), false],
      ['does not trim rules', ` ${blockedDomain}`, false],
      ['empty rule matches', '', true],
    ] as const) {
      test(`${source}: preserves legacy ${name}`, async () => {
        const env = {
          BLACK_LIST: source === 'environment' ? `other.invalid,${rule}` : '',
          KV: { get: async () => source === 'KV' ? ['other.invalid', rule] : [] },
        } as unknown as Bindings;
        expect(await isBlocked(senderMessage(blocked), env)).toBe(expected);
      });
    }
  }

  test('does not swallow existing KV errors', async () => {
    const env = {
      KV: { get: async () => { throw new Error('KV unavailable'); } },
    } as unknown as Bindings;
    await expect(isBlocked(senderMessage(allowed), env)).rejects.toThrow('KV unavailable');
  });
});

test.describe('Sender blacklist receive pipeline', () => {
  for (const [name, from, header, rejected, nestedMime] of [
    ['envelope match', blocked, `From: Trusted <${allowed}>`, true],
    ['parsed From match', allowed, `From: Trusted <${blocked}>`, true],
    ['both match', blocked, `From: ${blocked}`, true],
    ['folded From match', allowed, `From: =?UTF-8?B?5rWL6K+V?=\r\n <${blocked}>`, true],
    ['neither matches', allowed, `From: Other <other@allowed.e2e.invalid>`, false],
    ['display name is not an address', allowed, `From: "${blocked}" <${allowed}>`, false],
    ['Reply-To is not From', allowed, `From: ${allowed}\r\nReply-To: ${blocked}`, false],
    ['missing From still checks envelope', blocked, '', true],
    ['missing From permits allowed envelope', allowed, '', false],
    ['retains case-sensitive matching', allowed, `From: ${blocked.toUpperCase()}`, false],
    ['second From address matches', allowed, `From: ${allowed}, ${blocked}\r\nSender: ${allowed}`, true],
    ['multiple allowed From addresses', allowed, `From: ${allowed}, other@allowed.e2e.invalid\r\nSender: ${allowed}`, false],
    ['repeated From headers', allowed, `From: ${allowed}\r\nFrom: ${blocked}`, true],
    ['blocked first repeated From', allowed, `From: ${blocked}\r\nFrom: ${allowed}`, true],
    ['invalid first repeated From', allowed, `From: invalid\r\nFrom: ${blocked}`, true],
    ['group member From', allowed, `From: Team: ${allowed}, ${blocked};`, true],
    ['encoded address-shaped display name', allowed, `From: =?UTF-8?B?${Buffer.from(blocked).toString('base64')}?= <${allowed}>`, false],
    ['blocked From with excessive MIME nesting', allowed, `From: ${blocked}`, true, true],
  ] as const) {
    test(name, async ({ request }) => {
      const { jwt, address } = await createTestAddress(request, 'senderfilter');
      try {
        const raw = [
          ...(header ? [header] : []),
          `To: ${address}`,
          `Subject: Sender blacklist ${name}`,
          `Message-ID: <sender-blacklist-${Date.now()}@test>`,
          'MIME-Version: 1.0',
          ...(nestedMime ? [
            'Content-Type: multipart/mixed; boundary=b0',
            '',
            ...Array.from({ length: 260 }, (_, i) => [
              `--b${i}`,
              `Content-Type: multipart/mixed; boundary=b${i + 1}`,
              '',
            ]).flat(),
          ] : ['Content-Type: text/plain; charset=utf-8', '']),
          'Sender blacklist test',
          ...(nestedMime ? Array.from({ length: 261 }, (_, i) => `--b${260 - i}--`) : []),
        ].join('\r\n');
        const res = await request.post(`${WORKER_URL}/__test/receive_mail`, {
          data: { from, to: address, raw },
        });
        expect(res.ok()).toBe(true);
        const result = await res.json();
        expect(result.success).toBe(!rejected);
        if (rejected) {
          expect(result.rejected).toBe('Reject from address');
          expect(result.forwardedTo).toEqual([]);
          expect(result.replyCalled).toBe(false);
        }

        const mailsRes = await request.get(`${WORKER_URL}/api/mails?limit=10&offset=0`, {
          headers: { Authorization: `Bearer ${jwt}` },
        });
        expect(mailsRes.ok()).toBe(true);
        const { results } = await mailsRes.json();
        expect(results).toHaveLength(rejected ? 0 : 1);
        if (!rejected) expect(results[0].source).toBe(from);
      } finally {
        await deleteAddress(request, jwt);
      }
    });
  }
});

test('admin settings distinguish failed rule reads from a failed Junk capability probe', async () => {
  let failRules = true;
  const DB = { prepare: (sql: string) => ({
    bind: (key: string) => ({ first: async () => {
      if (key !== CONSTANTS.EMAIL_RULE_SETTINGS_KEY) return null;
      if (failRules) throw new Error('rules unavailable');
      return JSON.stringify({ moveBlockedToJunk: true });
    } }),
    all: async () => { throw new Error('schema unavailable: ' + sql); },
  }) };
  const read = () => accountSettings.get({
    env: { DB, KV: { get: async () => [blocked] } },
    text: (body: string, status: number) => new Response(body, { status }),
    json: Response.json,
  } as unknown as Parameters<typeof accountSettings.get>[0]);
  expect((await read()).status).toBe(500);
  failRules = false;
  expect(await (await read()).json()).toMatchObject({
    emailRuleSettings: { moveBlockedToJunk: true }, fromBlockList: [blocked], junkFolderAvailable: false,
  });
});

test('explicit sender lists always replace KV even when reads are stale', async () => {
  const writes: string[][] = [];
  const KV = {
    get: async () => JSON.stringify([blocked]),
    put: async (key: string, value: string) => {
      expect(key).toBe(CONSTANTS.EMAIL_KV_BLACK_LIST);
      writes.push(JSON.parse(value));
    },
  };
  const DB = { prepare: () => ({ bind: () => ({ run: async () => ({ success: true }) }) }) };
  const save = (fromBlockList?: string[], clearFromBlockList = false) => accountSettings.save({
    env: { KV, DB },
    req: { json: async () => ({ blockList: [], sendBlockList: [], verifiedAddressList: [], fromBlockList, clearFromBlockList }) },
    text: (body: string, status: number) => new Response(body, { status }),
    json: Response.json,
  } as unknown as Parameters<typeof accountSettings.save>[0]);
  for (const fromBlockList of [[allowed], [blocked], [], undefined]) {
    const response = await save(fromBlockList);
    expect(response.ok).toBe(true);
  }
  expect(writes).toEqual([[allowed], [blocked]]);
  expect((await save([], true)).ok).toBe(true);
  KV.put = async () => { throw new Error('KV unavailable'); };
  expect((await save([], true)).status).toBe(503);
  DB.prepare = () => { throw new Error('D1 unavailable'); };
  await expect(save([], true)).rejects.toThrow('D1 unavailable');
  expect(writes).toEqual([[allowed], [blocked], []]);
});

test('opt-in Junk isolates blocked mail without triggering delivery or notifications', async ({ request }) => {
  const settingsUrl = `${WORKER_URL}/admin/account_settings`;
  const original = await (await request.get(settingsUrl)).json();
  expect(original.junkFolderAvailable).toBe(true);
  const originalRules = { moveBlockedToJunk: false, ...original.emailRuleSettings };
  const mailbox = await createTestAddress(request, 'junk');
  const other = await createTestAddress(request, 'other');
  const headers = { Authorization: `Bearer ${mailbox.jwt}` };
  const kvSender = 'ignored@outside.example';
  const receive = async (from: string, headerFrom = from, to = mailbox.address) => {
    const res = await request.post(`${WORKER_URL}/__test/receive_mail`, {
      data: {
        from, to,
        raw: `From: ${headerFrom}\r\nTo: ${to}\r\nSubject: Test\r\n\r\nOriginal body`,
        forward_address_list: ['forward@external.example'],
        record_another_worker: true,
        ai_extract_result: { type: 'code', result: '123456' },
      },
    });
    expect(res.ok()).toBe(true);
    return res.json();
  };
  const list = async (path: string, query = '', jwt = mailbox.jwt) => {
    const res = await request.get(`${WORKER_URL}/${path}?offset=0&limit=10${query}`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    expect(res.ok()).toBe(true);
    return res.json();
  };

  try {
    const data = {
      ...original, fromBlockList: [kvSender],
      emailRuleSettings: { moveBlockedToJunk: true, blockReceiveUnknowAddressEmail: true },
    };
    expect((await request.post(settingsUrl, { data })).ok()).toBe(true);
    // Older clients omit either the whole rules object or just the new switch.
    for (const emailRuleSettings of [undefined, { blockReceiveUnknowAddressEmail: true }]) {
      const legacy = { ...original, fromBlockList: undefined, emailRuleSettings };
      expect((await request.post(settingsUrl, { data: legacy })).ok()).toBe(true);
      expect((await (await request.get(settingsUrl)).json()).emailRuleSettings.moveBlockedToJunk).toBe(true);
    }
    expect((await request.post(`${WORKER_URL}/api/auto_reply`, {
      headers, data: { auto_reply: { subject: 'Reply', message: 'Hello', enabled: true } },
    })).ok()).toBe(true);
    expect(await receive(blocked, allowed, 'unknown-junk@test.example.com')).toMatchObject({
      success: false, rejected: 'Unknown address',
    });
    expect(await receive(allowed)).toMatchObject({
      success: true, forwardedTo: ['forward@external.example'], replyCalled: true,
    });
    for (const result of [await receive(blocked, allowed), await receive(allowed, kvSender)]) {
      expect(result).toMatchObject({ success: true, forwardedTo: [], replyCalled: false, workerCalls: [] });
    }
    for (const path of ['api/mails', 'api/parsed_mails', 'admin/mails']) {
      const filter = path === 'admin/mails' ? `&address=${mailbox.address}` : '';
      expect(await list(path, filter)).toMatchObject({ count: 1, results: [{ is_junk: 0 }] });
      expect(await list(path, filter + '&folder=junk')).toMatchObject({
        count: 2, results: [
          { source: allowed, is_junk: 1, metadata: null },
          { source: blocked, is_junk: 1, metadata: null },
        ],
      });
    }
    expect(await list('api/mails', '&folder=junk', other.jwt)).toEqual({ count: 0, results: [] });
    expect(await list('api/mails', '&pagination=simple')).toMatchObject({ hasMore: false, results: [{ is_junk: 0 }] });

    // Disabling quarantine and clearing the last KV keyword must leave old Junk accessible.
    const disabled = { ...original, fromBlockList: [], clearFromBlockList: true, emailRuleSettings: { ...originalRules, moveBlockedToJunk: false } };
    expect((await request.post(settingsUrl, { data: disabled })).ok()).toBe(true);
    expect(await receive(blocked)).toMatchObject({ success: false, rejected: 'Reject from address' });
    expect(await receive(kvSender)).toMatchObject({ success: true, replyCalled: true });
    expect((await request.delete(`${WORKER_URL}/api/clear_inbox`, { headers })).ok()).toBe(true);
    expect(await list('api/mails')).toEqual({ count: 0, results: [] });
    const junk = await list('api/mails', '&folder=junk');
    expect(junk.count).toBe(2);
    expect((await request.delete(`${WORKER_URL}/api/mails/${junk.results[0].id}`, { headers })).ok()).toBe(true);
    expect((await list('api/mails', '&folder=junk')).count).toBe(1);
  } finally {
    await request.post(settingsUrl, { data: { ...original, clearFromBlockList: true, emailRuleSettings: originalRules } });
    await deleteAddress(request, mailbox.jwt);
    await deleteAddress(request, other.jwt);
  }
});
