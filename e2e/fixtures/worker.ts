import { Hono } from 'hono';
import worker from '../../worker/src/worker';
import { CONSTANTS } from '../../worker/src/constants';
import mailApi from './mail-api';
import { mailProcessingTestEnv } from './mail-processing';
import { testMailDelivery } from './mail-delivery';
import { telegramMock } from './telegram-transport';

const testApi = new Hono<HonoCustomType>();
testApi.get('/s3/test-bucket/', c => {
  const prefix = c.req.query('prefix');
  if (c.req.query('list-type') !== '2' || !prefix || !/^[a-z0-9@._-]+\/$/.test(prefix)) {
    return c.text('Expected an S3 list request with a mailbox prefix', 400);
  }
  return c.body(
    `<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Contents><Key>${prefix}attachment.txt</Key></Contents></ListBucketResult>`,
    200,
    { 'Content-Type': 'application/xml' },
  );
});
testApi.post('/seed_mail', c => mailApi.seedMail(c.req.raw, c.env));
testApi.post('/receive_mail', c => mailApi.receiveMail(c.req.raw, c.env, c.executionCtx as ExecutionContext));
testApi.post('/expire_redeem_code', async c => {
  const { code } = await c.req.json<{ code: string }>();
  const { meta } = await c.env.DB.prepare("UPDATE redeem_codes SET expires_at = '2020-01-01T00:00:00.000Z' WHERE code = ?")
    .bind(code).run();
  return c.json({ updated: meta.changes });
});
testApi.get('/raw_mail_chunks', async c => {
  const mailId = c.req.query('mail_id');
  const chunkKey = c.req.query('chunk_key') ?? (mailId ? await c.env.DB.prepare(
    'SELECT raw_chunk_key FROM raw_mails WHERE id = ?'
  ).bind(mailId).first<string | null>('raw_chunk_key') : null);
  const count = chunkKey ? await c.env.DB.prepare(
    'SELECT COUNT(*) AS count FROM raw_mail_chunks WHERE chunk_key = ?'
  ).bind(chunkKey).first<number>('count') : 0;
  return c.json({ chunk_key: chunkKey, count });
});
testApi.get('/telegram_binding', async c => {
  const userId = c.req.query('userId');
  if (userId) return c.json(await c.env.KV.get(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, 'json'));
  const address = c.req.query('address');
  if (!address) return c.text('address is required', 400);
  return c.json(await c.env.KV.get(`${CONSTANTS.TG_KV_PREFIX}:${address}`));
});
testApi.post('/telegram_binding', async c => {
  const { userId, address, jwt } = await c.req.json<{ userId: number; address: string; jwt: string }>();
  await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, JSON.stringify([jwt]));
  await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${address}`, String(userId));
  return c.json({ success: true });
});

const app = new Hono<HonoCustomType>();
app.use('*', async (c, next) => {
  const publicKey = c.req.header('x-test-web-push');
  if (publicKey) {
    c.env = {
      ...c.env,
      ENABLE_WEB_PUSH: true,
      VAPID_PUBLIC_KEY: publicKey,
      VAPID_PRIVATE_KEY: c.req.header('x-test-web-push-private') || 'unused',
      VAPID_SUBJECT: 'mailto:test@example.com',
    };
  }
  await next();
});
app.use('*', async (c, next) => {
  const token = c.req.header('x-test-telegram-session');
  const { TEST_TELEGRAM_API_URL: apiRoot, TEST_TELEGRAM_KV: telegramKV } = c.env as Bindings & {
    TEST_TELEGRAM_API_URL?: string;
    TEST_TELEGRAM_KV?: KVNamespace;
  };
  if (!token || !apiRoot || !telegramKV) return next();
  c.env = {
    ...c.env,
    KV: telegramKV,
    TELEGRAM_BOT_TOKEN: token,
    TELEGRAM_WEBHOOK_SECRET: c.req.header('x-test-telegram-webhook-secret'),
    TG_ALLOW_USER_LANG: true,
    ENABLE_TG_PUSH_ATTACHMENT: true,
  };
  return telegramMock.run({ apiRoot, token }, next);
});
app.route('/__test', testApi);
app.all('*', async c => {
  const passwordMode = c.req.header('x-test-address-password-mode');
  const expiryMode = c.req.header('x-test-address-expiry-mode');
  const customMailProcessing = c.req.header('x-test-custom-mail-processing');
  const env = {
    ...c.env,
    ...(passwordMode ? {
      ADDRESS_PASSWORD_LOGIN_ONLY: true,
      ENABLE_ADDRESS_PASSWORD: passwordMode === 'password-only',
    } : {}),
    ...(expiryMode !== undefined ? {
      ENABLE_ADDRESS_EXPIRY: expiryMode === 'enabled',
    } : {}),
    ...(customMailProcessing !== undefined ? { ENABLE_CUSTOM_MAIL_PROCESSING: customMailProcessing } : {}),
  };
  const batchFailure = c.req.header('x-test-fail-db-batch');
  const kvFailure = c.req.header('x-test-fail-kv');
  const allowlistFailure = c.req.header('x-test-fail-ai-allowlist');
  const mockedMailProvider = c.req.header('x-test-mail-processing-provider');
  const invalidPasskey = c.req.header('x-test-invalid-passkey-json');
  const DB = batchFailure || allowlistFailure || mockedMailProvider || invalidPasskey ? {
    prepare(query: string) {
      if (invalidPasskey && query.includes('FROM user_passkeys')) {
        return { bind: () => ({ first: async () => ({ passkey: '{invalid-json' }) }) };
      }
      if ((allowlistFailure || mockedMailProvider) && query === 'SELECT value FROM settings WHERE key = ?') {
        return { bind: (key: string) => {
          if (key !== CONSTANTS.AI_EXTRACT_SETTINGS_KEY) return c.env.DB.prepare(query).bind(key);
          return { first: async () => {
            if (allowlistFailure === 'read') throw new Error('Injected AI allowlist read failure');
            if (allowlistFailure === 'json') return '{invalid json';
            return c.req.header('x-test-ai-allowlist') ?? null;
          } };
        } };
      }
      return c.env.DB.prepare(query);
    },
    batch: async (statements: D1PreparedStatement[]) => {
      if (!batchFailure) return c.env.DB.batch(statements);
      if (batchFailure === 'throw') throw new Error('Injected database batch failure');
      return [{ success: false }];
    },
  } as D1Database : c.env.DB;
  const KV = kvFailure ? new Proxy(c.env.KV, {
    get(target, property) {
      const value = Reflect.get(target, property);
      if (typeof value !== 'function') return value;
      return async (...args: unknown[]) => {
        if (property === kvFailure) throw new Error('Injected KV failure');
        const result = await value.apply(target, args);
        if (property === 'delete' && kvFailure === 'delete-after') throw new Error('Injected KV response failure');
        return result;
      };
    },
  }) : c.env.KV;
  const sitePasswords = c.req.header('x-test-site-passwords');
  const limitedKey = c.req.header('x-test-rate-limited-key');
  const boundBalance = c.req.header('x-test-bound-send-balance');
  const bindings = {
    ...env, DB, KV, ...mailProcessingTestEnv(c.req.raw, env),
    ...(boundBalance === 'true' || boundBalance === '0' ? {
      DISABLE_ANONYMOUS_DEFAULT_SEND_BALANCE: true, DEFAULT_SEND_BALANCE: boundBalance === '0' ? 0 : 5,
    } : {}),
    RATE_LIMITER: limitedKey
      ? { limit: async ({ key }: { key: string }) => ({ success: key !== limitedKey }) }
      : env.RATE_LIMITER,
    ...(sitePasswords !== undefined ? { PASSWORDS: JSON.parse(sitePasswords) } : {}),
    ...(c.req.header('x-test-s3') === 'true' ? {
      S3_ENDPOINT: `http://127.0.0.1:${new URL(c.req.url).port}/__test/s3`,
      S3_BUCKET: 'test-bucket',
      S3_ACCESS_KEY_ID: 'e2e-s3-key',
      S3_SECRET_ACCESS_KEY: 'e2e-s3-secret',
    } : {}),
  };
  // Local workerd is HTTP; simulate the HTTPS URL Cloudflare supplies after TLS termination.
  const request = c.req.header('x-test-https') === 'true'
    ? new Request(c.req.url.replace(/^http:/, 'https:'), c.req.raw)
    : c.req.raw;
  if (c.req.header('x-test-mail-delivery')) {
    return testMailDelivery(request, bindings, c.executionCtx);
  }
  if (!c.req.header('x-test-await-background')) return worker.fetch(request, bindings, c.executionCtx);

  const tasks: Promise<unknown>[] = [];
  const response = await worker.fetch(request, bindings, {
    waitUntil(task) {
      tasks.push(task);
      c.executionCtx.waitUntil(task);
    },
    passThroughOnException: () => c.executionCtx.passThroughOnException(),
    props: c.executionCtx.props,
    exports: c.executionCtx.exports,
  });
  await Promise.all(tasks);
  return response;
});

export default { ...worker, fetch: app.fetch };
