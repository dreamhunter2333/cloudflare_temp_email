import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import { CONSTANTS } from '../../../worker/src/constants.ts';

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

const createD1Mock = (db) => ({
  prepare: (sql) => ({
    sql,
    params: [],
    bind(...params) {
      this.params = params;
      return this;
    },
    async first(col) {
      const row = db.prepare(this.sql).get(...this.params);
      if (!row) return null;
      return col ? row[col] : row;
    },
    async run() {
      const res = db.prepare(this.sql).run(...this.params);
      return { success: true, meta: { changes: res.changes } };
    },
  }),
});

const { default: _utilsDefault, ...utils } = await loadTsModule('../../../worker/src/utils.ts', { CONSTANTS });
const { DEFAULT_NAME_REGEX, getNameRegex } = await loadTsModule('../../../worker/src/utils/address_creation.ts', {
  ...utils,
  CONSTANTS,
  normalizeDomainValue: utils.trimLower,
});

const msgs = new Proxy({}, { get: (_t, key) => String(key) });

const commonMocks = (overrides = {}) => ({
  ...utils,
  CONSTANTS,
  i18n: { getMessagesbyContext: () => msgs },
  DEFAULT_NAME_REGEX,
  getNameRegex,
  checkNameBlockList: async () => {},
  checkNameRegex: () => {},
  shouldRejectExpiryInput: () => false,
  isAddressExpiryEnabled: () => false,
  normalizeAddressExpiresAt: (v) => v,
  getAddressCreationSubdomainMatchStatus: async () => ({ effectiveEnabled: false }),
  allowRandomSubdomainForDomain: () => false,
  findMatchedAllowedDomain: (domain, allowDomains) => (allowDomains.includes(domain) ? domain : null),
  generateRandomSubdomain: () => 'sub',
  createAddressToken: async (_c, address, id) => `jwt:${address}:${id}`,
  unbindTelegramByAddress: async () => true,
  ...overrides,
});

const { newAddress } = await loadTsModule('../../../worker/src/common.ts', commonMocks());

const createContext = (db, envOverrides = {}) => ({
  env: {
    DB: createD1Mock(db),
    DOMAINS: ['example.com'],
    DISABLE_ADDRESS_UPDATED_AT: true,
    ...envOverrides,
  },
  executionCtx: { waitUntil: () => {} },
  get: () => undefined,
});

const createDb = () => {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE address (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    password TEXT,
    source_meta TEXT,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  return db;
};

for (const [name, expected] of [
  ['Alice', 'alice@example.com'],
  ['JohnSmith', 'johnsmith@example.com'],
  ['Bob4', 'bob4@example.com'],
  ['  MiXeD.Case-1 ', 'mixedcase1@example.com'],
  ['lower', 'lower@example.com'],
]) {
  test(`newAddress lowercases the requested name with the default filter: ${JSON.stringify(name)}`, async (t) => {
    const db = createDb();
    t.after(() => db.close());
    const res = await newAddress(createContext(db), {
      name, domain: 'example.com', enablePrefix: false,
    });
    assert.equal(res.address, expected);
  });
}

for (const [regex, name, expected] of [
  ['[^A-Z0-9]', 'BOX7', 'BOX7@example.com'],
  ['[^A-Z0-9]', 'Box7', 'B7@example.com'],
  ['[^a-z]', 'Bob42', 'ob@example.com'],
]) {
  test(`newAddress keeps custom ADDRESS_REGEX ${regex} case-sensitive: ${JSON.stringify(name)}`, async (t) => {
    const db = createDb();
    t.after(() => db.close());
    const res = await newAddress(createContext(db, { ADDRESS_REGEX: regex }), {
      name, domain: 'example.com', enablePrefix: false,
    });
    assert.equal(res.address, expected);
  });
}

test('newAddress logs the underlying error before returning the generic failure', async (t) => {
  const db = createDb();
  t.after(() => db.close());
  const errorMock = t.mock.method(console, 'error', () => {});
  const boom = new Error('boom-token' + 'x'.repeat(4096));
  const { newAddress: newAddressWithFailingToken } = await loadTsModule(
    '../../../worker/src/common.ts',
    commonMocks({ createAddressToken: async () => { throw boom; } })
  );
  await assert.rejects(
    newAddressWithFailingToken(createContext(db), { name: 'logme', domain: 'example.com', enablePrefix: false }),
    { message: 'FailedCreateAddressMsg' }
  );
  assert.ok(errorMock.mock.calls.some((call) => call.arguments.includes(boom.message.slice(0, 2048))));
});

test('newAddress logs a non-UNIQUE D1 failure before returning the generic failure', async (t) => {
  const db = createDb();
  t.after(() => db.close());
  db.exec(`CREATE TRIGGER fail_address_insert BEFORE INSERT ON address
    BEGIN SELECT RAISE(ABORT, 'D1_ERROR: some constraint'); END`);
  const errorMock = t.mock.method(console, 'error', () => {});
  await assert.rejects(
    newAddress(createContext(db), { name: 'd1fail', domain: 'example.com', enablePrefix: false }),
    { message: 'FailedCreateAddressMsg' }
  );
  assert.ok(errorMock.mock.calls.some((call) =>
    call.arguments.includes('D1_ERROR: some constraint')
  ));
});

test('newAddress keeps mapping duplicate names to AddressAlreadyExistsMsg without logging', async (t) => {
  const db = createDb();
  t.after(() => db.close());
  db.prepare(`INSERT INTO address(name) VALUES ('dup@example.com')`).run();
  const errorMock = t.mock.method(console, 'error', () => {});
  await assert.rejects(
    newAddress(createContext(db), { name: 'dup', domain: 'example.com', enablePrefix: false }),
    { message: 'AddressAlreadyExistsMsg' }
  );
  assert.equal(errorMock.mock.callCount(), 0);
});

test('getIntValue falls back to the default for malformed or non-finite config', () => {
  assert.equal(utils.getIntValue('abc', 30), 30);
  assert.equal(utils.getIntValue('', 30), 30);
  assert.equal(utils.getIntValue('12abc', 30), 30);
  assert.equal(utils.getIntValue(NaN, 30), 30);
  assert.equal(utils.getIntValue(Infinity, 30), 30);
  assert.equal(utils.getIntValue(null, 30), 30);
});

test('getIntValue truncates decimals and retains the legacy interpretation of numeric strings', () => {
  assert.equal(utils.getIntValue('42', 3000), 42);
  assert.equal(utils.getIntValue(7, 3000), 7);
  assert.equal(utils.getIntValue(1.5, 3000), 1);
  assert.equal(utils.getIntValue('1.5', 3000), 1);
  assert.equal(utils.getIntValue('.5', 3000), 0);
  assert.equal(utils.getIntValue('1e3', 3000), 1);
  assert.equal(utils.getIntValue('0b10', 3000), 0);
  assert.equal(utils.getIntValue('1' + '0'.repeat(309) + 'e-309', 3000), 1);
});

test('new_address logs only the rejection reason and keeps the HTTP response', async (t) => {
  const db = createDb();
  t.after(() => db.close());
  const warn = t.mock.method(console, 'warn', () => {});
  const getJsonSetting = async () => ['blocked'];
  const { checkNameBlockList, checkNameRegex } = await loadTsModule(
    '../../../worker/src/utils/address_creation.ts', { ...utils, CONSTANTS, getJsonSetting }
  );
  const expiry = await loadTsModule('../../../worker/src/utils/address_expiry.ts', utils);
  const mocks = commonMocks({ checkNameBlockList, checkNameRegex, ...expiry });
  const common = await loadTsModule('../../../worker/src/common.ts', mocks);
  const getAddressPrefix = t.mock.fn(async () => '');
  const { default: api } = await loadTsModule('../../../worker/src/mails_api/new_address.ts', {
    ...mocks, newAddress: common.newAddress, getAddressPrefix, getJsonSetting,
    isAddressCountLimitReached: async () => true,
    checkCfTurnstile: async (_, token) => {
      if (token !== 'valid') throw new Error('private captcha details');
    },
  });
  const create = (body, env = {}) => api.createNewAddress({
    ...createContext(db, { ENABLE_USER_CREATE_EMAIL: true, ...env }),
    get: key => key === 'userPayload' && env.DISABLE_ANONYMOUS_USER_CREATE_EMAIL ? { user_id: 1 } : undefined,
    req: { json: async () => ({ name: 'private', cf_token: 'valid', ...body }), header: () => '192.0.2.1' },
    text: (text, status) => ({ text, status }),
    json: () => ({ status: 200 }),
  });

  assert.equal((await create({})).status, 200);
  assert.equal((await create({}, { ENABLE_USER_CREATE_EMAIL: false })).status, 403);
  assert.equal(warn.mock.callCount(), 0);
  for (const [body, env, reason, text] of [
    [{}, { DISABLE_ANONYMOUS_USER_CREATE_EMAIL: true }, 'Address limit reached', 'MaxAddressCountReachedMsg'],
    [{ cf_token: '' }, {}, 'Missing Turnstile token', 'TurnstileCheckFailedMsg'],
    [{ cf_token: 'private-token' }, {}, 'Turnstile verification failed', 'TurnstileCheckFailedMsg'],
    [{ name: 'blocked' }, {}, 'Name is blocked', 'Name[blocked]is blocked'],
    [{ name: 'BLOCKED' }, {}, 'Name is blocked', 'FailedCreateAddressMsg: Name[blocked]is blocked'],
    [{}, { ADDRESS_CHECK_REGEX: '^secret$' }, 'Name does not match regex', 'FailedCreateAddressMsg: Name not match regex: /^secret$/'],
    [{}, { MIN_ADDRESS_LEN: 9 }, 'Name too short', 'FailedCreateAddressMsg: NameTooShortMsg (min 9)'],
    [{}, { MAX_ADDRESS_LEN: 3 }, 'Name too long', 'FailedCreateAddressMsg: NameTooLongMsg (max 3)'],
    [{ domain: 'bad.invalid' }, {}, 'Invalid domain', 'FailedCreateAddressMsg: InvalidDomainMsg'],
    [{ enableRandomSubdomain: true }, {}, 'Random subdomain not allowed', 'FailedCreateAddressMsg: RandomSubdomainNotAllowedMsg'],
    [{ expiresAt: 'bad' }, { ENABLE_ADDRESS_EXPIRY: true }, 'Invalid expiration time', 'FailedCreateAddressMsg: InvalidExpiresAtMsg'],
    [{}, {}, 'Address already exists', 'FailedCreateAddressMsg: AddressAlreadyExistsMsg'],
  ]) {
    warn.mock.resetCalls();
    assert.deepEqual(await create(body, env), { text, status: 400 });
    assert.deepEqual(warn.mock.calls.map(call => call.arguments), [['new_address rejected:', reason]]);
  }

  warn.mock.resetCalls();
  getAddressPrefix.mock.mockImplementationOnce(async () => { throw new Error('private error details'); });
  assert.equal((await create({})).status, 400);
  assert.deepEqual(warn.mock.calls.map(call => call.arguments), [['new_address rejected:', 'Address creation failed']]);
});
