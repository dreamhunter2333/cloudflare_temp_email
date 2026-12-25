import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import { CONSTANTS } from '../../../worker/src/constants.ts';
import { compareVersions } from '../../../worker/src/utils/version.ts';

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

// D1 binds ArrayBuffer as BLOB and returns BLOB as Array<number>
const toSqlite = (value) => (value instanceof ArrayBuffer ? new Uint8Array(value) : value);
const fromSqlite = (row) => Object.fromEntries(Object.entries(row).map(
  ([key, value]) => [key, value instanceof Uint8Array ? Array.from(value) : value],
));

const createD1Mock = (db) => {
  const prepare = (sql) => ({
    sql,
    params: [],
    bind(...params) {
      this.params = params.map(toSqlite);
      return this;
    },
    async first(col) {
      const row = db.prepare(this.sql).get(...this.params);
      if (!row) return null;
      return col ? row[col] : fromSqlite(row);
    },
    async all() {
      return { results: db.prepare(this.sql).all(...this.params).map(fromSqlite), success: true };
    },
    async run() {
      const res = db.prepare(this.sql).run(...this.params);
      return { success: true, meta: { changes: res.changes, last_row_id: Number(res.lastInsertRowid) } };
    },
  });
  return {
    exec: async (sql) => db.exec(sql),
    prepare,
    // D1 runs a batch as one transaction and rolls it back if any statement fails
    batch: async (stmts) => {
      db.exec('BEGIN');
      try {
        const results = [];
        for (const stmt of stmts) results.push(/^\s*select\b/i.test(stmt.sql) ? await stmt.all() : await stmt.run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
};

const { getBooleanValue } = await loadTsModule('../../../worker/src/utils.ts', { CONSTANTS });
const gzip = await loadTsModule('../../../worker/src/gzip.ts');
const loadStorage = () => loadTsModule('../../../worker/src/email/storage.ts', {
  compressText: gzip.compressText,
  getBooleanValue,
  createMimeMessage: () => assert.fail('not used'),
});

const dbApi = (await loadTsModule('../../../worker/src/admin_api/db_api.ts', {
  CONSTANTS,
  compareVersions,
  invalidateMailSchema: () => {},
  utils: { getSetting: async () => null, saveSetting: async () => {} },
})).default;

// Create the schema the way the Worker does, or from the given SQL
const createDb = async (t, schema) => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  if (schema) db.exec(schema);
  else await dbApi.initialize({ env: { DB: createD1Mock(db) }, json: (body) => Response.json(body) });
  return db;
};

const HEADER = 'From: sender@test\r\nTo: user@test\r\nSubject: large\r\n\r\n';
// A mail of exactly `bytes` UTF-8 bytes
const mailOfSize = (bytes, filler = 'a') => {
  const count = Math.floor((bytes - HEADER.length) / Buffer.byteLength(filler));
  return HEADER + filler.repeat(count) + 'a'.repeat(bytes - HEADER.length - count * Buffer.byteLength(filler));
};

const chunkRows = (db, mailId) => db.prepare(
  `SELECT c.seq, c.data FROM raw_mail_chunks c JOIN raw_mails m ON m.raw_chunk_key = c.chunk_key
   WHERE m.id = ? ORDER BY c.seq`,
).all(mailId);

// Chunked writes are opt-in
const CHUNKS_ON = { ENABLE_RAW_MAIL_CHUNKS: 'true' };

const storeAndRead = async (t, raw, envOverrides = {}) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db), ...CHUNKS_ON, ...envOverrides };
  const storage = await loadStorage();
  const { success, meta } = await storage.storeRawMail(env, 'sender@test', 'user@test', '<id@test>', raw);
  assert.equal(success, true);
  const row = await env.DB.prepare('SELECT * FROM raw_mails WHERE id = ?').bind(meta.last_row_id).first();
  return { db, env, storage, row, id: meta.last_row_id, resolved: await gzip.resolveRawEmail(env.DB, row) };
};

test('database foreign keys are enforced, as on D1', async (t) => {
  assert.equal((await createDb(t)).prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
});

test('splitRawMail keeps characters whole and each chunk within the byte limit', async () => {
  const { splitRawMail } = await loadStorage();
  const text = 'ab中文😀'.repeat(1000) + '中';
  for (const maxBytes of [4, 5, 7, 1000]) {
    const chunks = splitRawMail(text, maxBytes);
    assert.equal(chunks.join(''), text);
    for (const [index, chunk] of chunks.entries()) {
      assert.ok(Buffer.byteLength(chunk) <= maxBytes);
      if (index < chunks.length - 1) {
        assert.ok(Buffer.byteLength(chunk) > maxBytes - 4, 'chunks are filled up to the limit');
      }
    }
  }
  const bytes = randomBytes(2500).buffer;
  const parts = splitRawMail(bytes, 1000);
  assert.deepEqual(parts.map((part) => part.byteLength), [1000, 1000, 500]);
  assert.deepEqual(Buffer.concat(parts.map((part) => Buffer.from(part))), Buffer.from(bytes));
});

test('mail up to the chunk size stays in one row; one byte more is chunked', async (t) => {
  const { RAW_MAIL_CHUNK_BYTES } = await loadStorage();
  const atLimit = mailOfSize(RAW_MAIL_CHUNK_BYTES);
  const inline = await storeAndRead(t, atLimit);
  assert.equal(inline.row.raw, atLimit);
  assert.equal(inline.row.raw_chunk_key, null);
  assert.equal(inline.db.prepare('SELECT COUNT(*) AS n FROM raw_mail_chunks').get().n, 0);

  const overLimit = mailOfSize(RAW_MAIL_CHUNK_BYTES + 1);
  const chunked = await storeAndRead(t, overLimit);
  assert.equal(chunked.row.raw, null);
  assert.equal(chunked.row.raw_blob, null);
  assert.match(chunked.row.raw_chunk_key, /^[0-9a-f-]{36}$/);
  assert.deepEqual(chunkRows(chunked.db, chunked.id).map((row) => Buffer.byteLength(row.data)),
    [RAW_MAIL_CHUNK_BYTES, 1]);
  assert.equal(chunked.resolved, overLimit);
});

test('large Chinese plaintext mail is stored in text chunks and read back unchanged', async (t) => {
  const { RAW_MAIL_CHUNK_BYTES } = await loadStorage();
  const raw = mailOfSize(2_130_000, '繁體中文郵件內容，');
  const { db, row, id, resolved } = await storeAndRead(t, raw, { ENABLE_MAIL_READ_STATUS: 'true' });
  const chunks = chunkRows(db, id);
  assert.equal(chunks.length, 3);
  for (const chunk of chunks) {
    assert.equal(typeof chunk.data, 'string');
    assert.ok(Buffer.byteLength(chunk.data) <= RAW_MAIL_CHUNK_BYTES);
  }
  assert.equal(row.is_unread, 1);
  assert.equal(resolved, raw);
});

test('gzip: compressible large mail stays in raw_blob; incompressible mail is chunked as BLOB', async (t) => {
  const compressible = mailOfSize(3_200_000, 'repeat ');
  const small = await storeAndRead(t, compressible, { ENABLE_MAIL_GZIP: 'true' });
  assert.equal(small.row.raw_chunk_key, null);
  assert.ok(small.row.raw_blob.length < 1_000_000);
  assert.equal(small.resolved, compressible);

  const incompressible = HEADER + randomBytes(2_400_000).toString('base64');
  const large = await storeAndRead(t, incompressible, { ENABLE_MAIL_GZIP: 'true' });
  assert.equal(large.row.raw_blob, null);
  const chunks = chunkRows(large.db, large.id);
  assert.equal(chunks.length, 3);
  assert.ok(chunks.every((chunk) => chunk.data instanceof Uint8Array));
  assert.equal(large.resolved, incompressible);
});

test('a failure while writing chunks stores neither the mail nor any chunk', async (t) => {
  const db = await createDb(t);
  db.exec(`CREATE TRIGGER fail_second_chunk BEFORE INSERT ON raw_mail_chunks WHEN NEW.seq = 1
    BEGIN SELECT RAISE(ABORT, 'chunk write failed'); END`);
  const storage = await loadStorage();
  await assert.rejects(
    storage.storeRawMail({ DB: createD1Mock(db), ...CHUNKS_ON }, 'sender@test', 'user@test', null, mailOfSize(2_500_000)),
    /chunk write failed/,
  );
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM raw_mails').get().n, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM raw_mail_chunks').get().n, 0);
});

test('every way of deleting mail also deletes its chunks', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db), ...CHUNKS_ON };
  const storage = await loadStorage();
  const store = async (address) => (await storage.storeRawMail(
    env, 'sender@test', address, null, mailOfSize(2_100_000), false, null, 'test-delivery')).meta.last_row_id;
  const chunkCount = () => db.prepare('SELECT COUNT(*) AS n FROM raw_mail_chunks').get().n;

  const kept = await store('keep@test');
  const single = await store('a@test');
  await storage.deleteRawMail(env, single, 'a@test', 'test-delivery');
  assert.equal(chunkCount(), 3);

  await store('b@test');
  await store('b@test');
  db.prepare('DELETE FROM raw_mails WHERE address = ?').run('b@test');
  assert.equal(chunkCount(), 3);

  await store('c@test');
  db.exec("UPDATE raw_mails SET created_at = datetime('now', '-30 days') WHERE address = 'c@test'");
  db.prepare("DELETE FROM raw_mails WHERE created_at < datetime('now', '-7 days')").run();
  assert.equal(chunkCount(), 3);

  assert.equal(chunkRows(db, kept).length, 3);
  db.exec('DELETE FROM raw_mails');
  assert.equal(chunkCount(), 0);
});

test('mail lists read inline, gzip and chunked rows and hide storage columns', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const plainEnv = { DB: createD1Mock(db), ...CHUNKS_ON };
  const gzipEnv = { DB: createD1Mock(db), ...CHUNKS_ON, ENABLE_MAIL_GZIP: 'true' };
  const mails = [
    [plainEnv, 'From: a\r\n\r\nsmall plain'],
    [gzipEnv, 'From: b\r\n\r\nsmall gzip'],
    [plainEnv, mailOfSize(1_500_000, '中')],
    [gzipEnv, HEADER + randomBytes(1_200_000).toString('base64')],
  ];
  for (const [env, raw] of mails) await storage.storeRawMail(env, 'sender@test', 'user@test', null, raw);
  const { results } = await plainEnv.DB.prepare('SELECT * FROM raw_mails ORDER BY id').all();
  const resolved = await gzip.resolveRawEmailList(plainEnv.DB, results);
  assert.deepEqual(resolved.map((row) => row.raw), mails.map(([, raw]) => raw));
  for (const row of resolved) {
    assert.equal('raw_blob' in row, false);
    assert.equal('raw_chunk_key' in row, false);
  }
});

test('a mail with a missing chunk reads as empty instead of failing the request', async (t) => {
  const { db, env, id } = await storeAndRead(t, mailOfSize(2_100_000));
  db.prepare('DELETE FROM raw_mail_chunks WHERE seq = 1').run();
  const row = await env.DB.prepare('SELECT * FROM raw_mails WHERE id = ?').bind(id).first();
  const errors = t.mock.method(console, 'error', () => {});
  assert.equal(await gzip.resolveRawEmail(env.DB, row), '');
  assert.equal(errors.mock.callCount(), 1);
});

test('chunked writes wait until the chunk table exists, not just the column', async (t) => {
  // The migration adds raw_chunk_key before it creates raw_mail_chunks
  const db = await createDb(t, `CREATE TABLE raw_mails (id INTEGER PRIMARY KEY, message_id TEXT, source TEXT,
    address TEXT, raw TEXT, raw_blob BLOB, raw_chunk_key TEXT, metadata TEXT, is_unread INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
  const storage = await loadStorage();
  const raw = mailOfSize(1_500_000);
  await storage.storeRawMail({ DB: createD1Mock(db), ...CHUNKS_ON }, 'sender@test', 'user@test', null, raw);
  assert.deepEqual({ ...db.prepare('SELECT raw, raw_chunk_key FROM raw_mails').get() }, { raw, raw_chunk_key: null });
});

test('chunked writes read the current schema each time instead of caching it', async (t) => {
  // A Worker isolate may or may not be reused, so nothing is cached across invocations
  const db = await createDb(t);
  const storage = await loadStorage();
  const env = { DB: createD1Mock(db), ...CHUNKS_ON };
  const raw = mailOfSize(1_500_000);
  await storage.storeRawMail(env, 'sender@test', 'user@test', null, raw);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM raw_mail_chunks').get().n, 2);

  db.exec('DROP TABLE raw_mail_chunks');
  const { success } = await storage.storeRawMail(env, 'sender@test', 'user@test', null, raw);
  assert.equal(success, true);
  assert.equal(db.prepare('SELECT raw FROM raw_mails ORDER BY id DESC').get().raw, raw);
});

test('with chunks off, a write runs only its insert, as before', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const mock = createD1Mock(db);
  const queries = [];
  const recording = { ...mock, prepare: (sql) => { queries.push(sql); return mock.prepare(sql); } };
  await storage.storeRawMail({ DB: recording }, 'sender@test', 'user@test', null, mailOfSize(1_500_000));
  assert.deepEqual(queries, ['INSERT INTO raw_mails (source, address, raw, message_id) VALUES (?, ?, ?, ?)']);
});

test('a list reads the chunks of ten mails per batch, never one query per mail', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const mock = createD1Mock(db);
  for (let i = 0; i < 25; i++) {
    await storage.storeRawMail({ DB: mock, ...CHUNKS_ON }, 'sender@test', 'user@test', null, mailOfSize(1_000_100 + i));
  }
  await storage.storeRawMail({ DB: mock }, 'sender@test', 'user@test', null, 'From: a\r\n\r\nsmall');
  const { results } = await mock.prepare('SELECT * FROM raw_mails ORDER BY id').all();
  // Count batches, and queries run on their own rather than inside a batch
  const calls = { batch: 0, query: 0 };
  let inBatch = false;
  const counting = {
    ...mock,
    prepare: (sql) => {
      const stmt = mock.prepare(sql);
      const all = stmt.all.bind(stmt);
      stmt.all = async () => { if (!inBatch) calls.query++; return all(); };
      return stmt;
    },
    batch: async (stmts) => {
      calls.batch++;
      inBatch = true;
      try { return await mock.batch(stmts); } finally { inBatch = false; }
    },
  };
  const resolved = await gzip.resolveRawEmailList(counting, results);
  assert.deepEqual(calls, { batch: 3, query: 0 });
  assert.deepEqual(resolved.map((row) => Buffer.byteLength(row.raw)),
    [...Array.from({ length: 25 }, (_, i) => 1_000_100 + i), Buffer.byteLength('From: a\r\n\r\nsmall')]);
});

test('a page without chunked mail decompresses every mail at once and runs no query, as before', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const env = { DB: createD1Mock(db), ENABLE_MAIL_GZIP: 'true' };
  const raws = Array.from({ length: 5 }, (_, i) => `From: a\r\n\r\nmail ${i}`);
  for (const raw of raws) await storage.storeRawMail(env, 'sender@test', 'user@test', null, raw);
  const { results } = await env.DB.prepare('SELECT * FROM raw_mails ORDER BY id').all();
  assert.equal(results.every((row) => row.raw_blob && !row.raw_chunk_key), true);
  // Count the decompressions started before the first one can finish
  let started = 0;
  const { DecompressionStream } = globalThis;
  globalThis.DecompressionStream = class extends DecompressionStream {
    constructor(...args) { super(...args); started++; }
  };
  t.after(() => { globalThis.DecompressionStream = DecompressionStream; });
  const noDb = { prepare: () => assert.fail('unexpected query'), batch: () => assert.fail('unexpected batch') };
  const pending = gzip.resolveRawEmailList(noDb, results);
  assert.equal(started, raws.length);
  assert.deepEqual((await pending).map((row) => row.raw), raws);
});

test('before migration, large mail is still stored in one row even with chunks enabled', async (t) => {
  const db = await createDb(t, `CREATE TABLE raw_mails (id INTEGER PRIMARY KEY, message_id TEXT, source TEXT,
    address TEXT, raw TEXT, raw_blob BLOB, metadata TEXT, is_unread INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
  const storage = await loadStorage();
  const raw = mailOfSize(2_100_000);
  const { success } = await storage.storeRawMail({ DB: createD1Mock(db), ...CHUNKS_ON }, 'sender@test', 'user@test', null, raw);
  assert.equal(success, true);
  assert.equal(db.prepare('SELECT raw FROM raw_mails').get().raw, raw);
});

test('migration from v0.0.11 adds chunk storage and keeps existing mail and deletes working', async (t) => {
  const settings = new Map();
  const migrator = (await loadTsModule('../../../worker/src/admin_api/db_api.ts', {
    CONSTANTS,
    compareVersions,
    invalidateMailSchema: () => {},
    utils: {
      getSetting: async (_c, key) => settings.get(key) ?? null,
      saveSetting: async (_c, key, value) => { settings.set(key, value); },
    },
  })).default;
  // A v0.0.11 database: the current schema without chunk storage
  const db = await createDb(t);
  db.exec(`DROP TABLE raw_mail_chunks;
    DROP INDEX idx_raw_mails_raw_chunk_key;
    ALTER TABLE raw_mails DROP COLUMN raw_chunk_key;`);
  db.prepare("INSERT INTO raw_mails (address, raw) VALUES ('old@test', 'old mail')").run();
  settings.set(CONSTANTS.DB_VERSION_KEY, 'v0.0.11');

  const res = await migrator.migrate({ env: { DB: createD1Mock(db) }, json: (body) => Response.json(body) });
  assert.equal((await res.json()).message, 'Database migrated');
  assert.equal(settings.get(CONSTANTS.DB_VERSION_KEY), CONSTANTS.DB_VERSION);
  assert.ok(db.prepare('PRAGMA index_list(raw_mails)').all().some(
    (index) => index.name === 'idx_raw_mails_raw_chunk_key' && index.unique === 1));
  assert.deepEqual(db.prepare('PRAGMA foreign_key_list(raw_mail_chunks)').all().map(
    ({ table, from, to, on_delete }) => ({ table, from, to, on_delete })),
  [{ table: 'raw_mails', from: 'chunk_key', to: 'raw_chunk_key', on_delete: 'CASCADE' }]);

  const env = { DB: createD1Mock(db), ...CHUNKS_ON };
  const storage = await loadStorage();
  await storage.storeRawMail(env, 'sender@test', 'new@test', null, mailOfSize(2_100_000));
  const { results } = await env.DB.prepare('SELECT * FROM raw_mails ORDER BY id').all();
  assert.equal((await gzip.resolveRawEmailList(env.DB, results))[0].raw, 'old mail');
  db.exec('DELETE FROM raw_mails');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM raw_mail_chunks').get().n, 0);
});

test('with ENABLE_RAW_MAIL_CHUNKS unset or false, a migrated database stores large mail in one row', async (t) => {
  for (const flag of [undefined, 'false', false]) {
    const raw = mailOfSize(2_100_000);
    const { db, row, resolved } = await storeAndRead(t, raw, { ENABLE_RAW_MAIL_CHUNKS: flag });
    assert.equal(row.raw, raw, `flag ${flag}`);
    assert.equal(row.raw_chunk_key, null);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM raw_mail_chunks').get().n, 0);
    assert.equal(resolved, raw);
  }
});

test('chunked mail stays readable after the flag is turned off, while new mail uses the old format', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const chunkedRaw = mailOfSize(2_100_000, '中');
  const { meta } = await storage.storeRawMail(
    { DB: createD1Mock(db), ...CHUNKS_ON }, 'sender@test', 'user@test', null, chunkedRaw);
  assert.equal(chunkRows(db, meta.last_row_id).length, 3);

  const offEnv = { DB: createD1Mock(db), ENABLE_RAW_MAIL_CHUNKS: 'false' };
  const newRaw = mailOfSize(2_100_000);
  await storage.storeRawMail(offEnv, 'sender@test', 'user@test', null, newRaw);
  const { results } = await offEnv.DB.prepare('SELECT * FROM raw_mails ORDER BY id').all();
  assert.deepEqual(results.map((row) => row.raw_chunk_key === null), [false, true]);
  assert.equal(results[1].raw, newRaw);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM raw_mail_chunks').get().n, 3);

  assert.equal(await gzip.resolveRawEmail(offEnv.DB, results[0]), chunkedRaw);
  assert.deepEqual((await gzip.resolveRawEmailList(offEnv.DB, results)).map((row) => row.raw), [chunkedRaw, newRaw]);
});

test('v0.0.14 migration preserves sender reviews, keeps existing mail in the inbox and isolates inline and chunked junk', async (t) => {
  const db = await createDb(t);
  db.exec(`DROP INDEX idx_raw_mails_address_junk;
    DROP INDEX idx_raw_mails_junk;
    DROP INDEX idx_raw_mails_unassigned_junk;
    ALTER TABLE raw_mails DROP COLUMN unassigned_recipient;
    ALTER TABLE raw_mails DROP COLUMN is_junk;
    INSERT INTO address_sender (address, balance, review_status) VALUES ('user@test', 3, 'reviewed');
    INSERT INTO raw_mails (address, raw) VALUES ('user@test', 'old mail');`);
  const storage = await loadStorage();
  const env = { DB: createD1Mock(db), ...CHUNKS_ON, ENABLE_MAIL_READ_STATUS: 'true' };
  const list = async (folder) => db.prepare(
    `SELECT * FROM raw_mails WHERE ${await storage.mailFolderFilter(env, folder)} ORDER BY id`,
  ).all();
  // A migrated binding in the same isolate must not hide this binding's old schema.
  assert.equal(await storage.junkFolderAvailable({ DB: createD1Mock(await createDb(t)) }), true);
  assert.equal(await storage.junkFolderAvailable(env), false);
  assert.equal((await list())[0].raw, 'old mail');
  assert.deepEqual(await list('junk'), []);
  // Simulate requests that check the schema before migration but execute after delivery.
  const legacyInbox = await storage.mailFolderFilter(env);

  let version = 'v0.0.14';
  const migrator = (await loadTsModule('../../../worker/src/admin_api/db_api.ts', {
    CONSTANTS, compareVersions, invalidateMailSchema: storage.invalidateMailSchema,
    utils: {
      getSetting: async () => version,
      saveSetting: async (_c, _key, value) => { version = value; },
    },
  })).default;
  const settingsApi = (await loadTsModule('../../../worker/src/admin_api/account_settings_api.ts', {
    CONSTANTS, junkFolderAvailable: storage.junkFolderAvailable, saveSetting: async () => {},
    i18n: { getMessagesbyContext: () => ({}) },
  })).default;
  const context = {
    env, json: (body) => Response.json(body), text: (body, status) => new Response(body, { status }),
    req: { json: async () => ({
      blockList: [], sendBlockList: [], verifiedAddressList: [], emailRuleSettings: { moveBlockedToJunk: true },
    }) },
  };
  await migrator.initialize(context);
  assert.equal((await settingsApi.save(context)).status, 400);
  await migrator.migrate(context);
  assert.equal(version, 'v0.0.15');
  assert.equal((await settingsApi.save(context)).status, 200);
  const rules = db.prepare('SELECT value FROM settings WHERE key = ?').get(CONSTANTS.EMAIL_RULE_SETTINGS_KEY);
  assert.equal(JSON.parse(rules.value).moveBlockedToJunk, true);
  assert.deepEqual(Object.values(db.prepare('SELECT balance, review_status FROM address_sender').get()), [3, 'reviewed']);
  assert.deepEqual(Object.values(db.prepare('SELECT raw, is_junk, unassigned_recipient FROM raw_mails').get()),
    ['old mail', 0, null]);
  const indexes = db.prepare('PRAGMA index_list(raw_mails)').all().map(index => index.name);
  assert.ok(indexes.includes('idx_raw_mails_address_junk'));
  assert.ok(indexes.includes('idx_raw_mails_junk'));
  assert.equal(await storage.mailFolderFilter(env), 'is_junk = 0');
  assert.equal(await storage.junkFolderAvailable(env), true);

  for (const gzipEnabled of [false, true]) {
    const settings = { ...env, ENABLE_MAIL_GZIP: gzipEnabled };
    await storage.storeRawMail(settings, 'sender@test', 'user@test', null, 'blocked', true);
    await storage.storeRawMail(settings, 'sender@test', 'user@test', null,
      HEADER + randomBytes(1_100_000).toString('base64'), true);
  }
  const junk = await list('junk');
  assert.deepEqual(junk.map(row => Boolean(row.raw_chunk_key)), [false, true, false, true]);
  assert.ok(junk.every(row => row.is_unread === 1 && row.is_junk === 1));
  assert.deepEqual(db.prepare(`SELECT raw FROM raw_mails WHERE ${legacyInbox}`).all().map(row => row.raw), ['old mail']);
  assert.deepEqual((await list()).map(row => row.raw), ['old mail']);
  assert.equal(db.prepare(`DELETE FROM raw_mails WHERE address = ? AND ${legacyInbox}`).run('user@test').changes, 1);
  assert.deepEqual(await list('junk'), junk);
});

test('legacy Inbox polling caches missing columns and detects an external migration', async (t) => {
  const db = await createDb(t, 'CREATE TABLE raw_mails (id INTEGER PRIMARY KEY, address TEXT)');
  const DB = createD1Mock(db);
  const prepare = t.mock.method(DB, 'prepare');
  const storage = await loadStorage();
  const now = t.mock.method(Date, 'now', () => 1_000);
  db.exec("INSERT INTO raw_mails VALUES (1, 'user@test')");
  const checkInbox = async () => {
    const source = await storage.mailFolderSource({ DB });
    const list = db.prepare(`SELECT id FROM ${source} ORDER BY id DESC LIMIT 20`).all();
    assert.deepEqual(list.map(row => row.id), [1]);
    assert.equal(db.prepare(`SELECT count(*) AS n FROM ${source}`).get().n, 1);
  };
  for (let i = 0; i < 10; i++) await checkInbox();
  assert.equal(prepare.mock.callCount(), 1);
  db.exec('ALTER TABLE raw_mails ADD COLUMN is_junk INTEGER NOT NULL DEFAULT 0');
  db.exec("INSERT INTO raw_mails VALUES (2, 'user@test', 1)");
  await checkInbox();
  assert.equal(prepare.mock.callCount(), 1);
  now.mock.mockImplementation(() => 31_001);
  assert.equal(await storage.mailFolderFilter({ DB }), 'is_junk = 0');
  assert.equal(await storage.mailFolderFilter({ DB }, 'junk'), 'is_junk = 1');
  assert.equal(prepare.mock.callCount(), 2);
});

for (const mailbox of [{ address: 'user@test' }, { id: '1' }]) {
  test(`clear Inbox by ${Object.keys(mailbox)[0]} remains atomic across a concurrent migration`, async (t) => {
    const db = await createDb(t, `
      CREATE TABLE address (id INTEGER PRIMARY KEY, name TEXT);
      INSERT INTO address VALUES (1, 'user@test');
      CREATE TABLE raw_mails (id INTEGER PRIMARY KEY, address TEXT);
      INSERT INTO raw_mails VALUES (1, 'user@test'), (2, 'other@test');
    `);
    const env = { DB: createD1Mock(db) };
    const storage = await loadStorage();
    await storage.mailFolderFilter(env);
    db.exec(`
      ALTER TABLE raw_mails ADD COLUMN is_junk INTEGER NOT NULL DEFAULT 0;
      INSERT INTO raw_mails VALUES (3, 'user@test', 1);
    `);
    assert.equal((await storage.clearInboxMails(env, mailbox)).meta.changes, 1);
    assert.deepEqual(db.prepare('SELECT id FROM raw_mails ORDER BY id').all().map(row => row.id), [2, 3]);
    assert.equal((await storage.clearInboxMails(env, mailbox)).meta.changes, 0);
  });
}

test('unassigned Junk remains admin-only after a mailbox is registered', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db), ...CHUNKS_ON };
  const storage = await loadStorage();
  await storage.storeRawMail(env, 'sender@test', 'unknown@test', null, 'blocked', true);
  db.exec("INSERT INTO address (name) VALUES ('unknown@test')");
  const source = await storage.mailFolderSource(env, 'junk');
  assert.equal(db.prepare(`SELECT * FROM ${source} WHERE address = ?`).get('unknown@test'), undefined);
  const admin = (await loadTsModule('../../../worker/src/admin_api/admin_mail_api.ts', {
    ...storage,
    handleMailListQuery: async (_, query, count, params) => ({
      results: await gzip.resolveRawEmailList(env.DB, db.prepare(`${query} ORDER BY id DESC`).all(...params)),
      count: db.prepare(count).get(...params).count,
    }),
  })).default;
  await storage.storeRawMail(env, 'sender@test', 'unknown@test', null, 'assigned', true, 1);
  const req = { query: () => ({ folder: 'junk', address: 'unknown@test' }) };
  const { count, results } = await admin.getMails({ env, req });
  assert.equal(count, 2);
  assert.deepEqual(results.map(row => row.raw), ['assigned', 'blocked']);
  const mail = results[1];
  assert.equal(mail.address, 'unknown@test');
  assert.equal(mail.raw, 'blocked');
  assert.ok(!('unassigned_recipient' in mail));
});

test('verified Junk delivery cannot cross mailbox re-creation, even with chunks', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db), ...CHUNKS_ON };
  const storage = await loadStorage();
  db.exec(`INSERT INTO address (id, name) VALUES (1, 'user@test');
    DELETE FROM address WHERE id = 1;
    INSERT INTO address (id, name) VALUES (2, 'user@test');`);
  const deliver = (raw, id) => storage.storeRawMail(env, 'sender@test', 'user@test', null, raw, true, id);
  await assert.rejects(deliver('private', 1), /Recipient mailbox changed/);
  await assert.rejects(deliver(mailOfSize(1_100_000), 1), /FOREIGN KEY constraint failed/);
  assert.equal(db.prepare('SELECT count(*) AS n FROM raw_mails').get().n, 0);
  assert.equal(db.prepare('SELECT count(*) AS n FROM raw_mail_chunks').get().n, 0);
  assert.equal((await deliver('new mail', 2)).meta.changes, 1);
  assert.equal((await deliver(mailOfSize(1_100_000), 2)).meta.changes, 1);
});

test('admin folder lists and counts use indexes with and without an address, even when Junk is empty', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db) };
  const { mailFolderSource, junkFolderAvailable } = await loadStorage();
  const admin = (await loadTsModule('../../../worker/src/admin_api/admin_mail_api.ts', {
    mailFolderSource, junkFolderAvailable,
    handleMailListQuery: (_, query, count, params, limit, offset) => {
      const explain = (sql, args) => db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...args)
        .map(row => row.detail).join('\n');
      return {
        list: explain(`${query} ORDER BY id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]),
        count: explain(count, params),
      };
    },
  })).default;
  db.exec(`WITH RECURSIVE n(id) AS (VALUES(1) UNION ALL SELECT id + 1 FROM n WHERE id < 10000)
    INSERT INTO raw_mails (id, address) SELECT id, printf('user%d@test', id % 100) FROM n`);
  for (const hasJunk of [false, true]) {
    if (hasJunk) db.exec('UPDATE raw_mails SET is_junk = 1 WHERE id % 101 = 0');
    for (const folder of [undefined, 'junk']) {
      for (const address of [undefined, 'user17@test']) {
        const req = { query: () => ({ folder, address, limit: 20, offset: 0 }) };
        const { list, count } = await admin.getMails({ env, req });
        const index = address ? 'idx_raw_mails_address_junk' : 'idx_raw_mails_junk';
        assert.ok(list.includes(`SEARCH raw_mails USING INDEX ${index} `), list);
        assert.ok(count.includes(`SEARCH raw_mails USING COVERING INDEX ${index} `), count);
        if (folder === 'junk' && address) {
          assert.match(list, /SEARCH raw_mails USING INDEX idx_raw_mails_unassigned_junk/);
          assert.match(count, /COVERING INDEX idx_raw_mails_unassigned_junk/);
        }
        assert.doesNotMatch(list, /USE TEMP B-TREE/);
      }
    }
  }
});

test('an internal forward quarantined at the destination keeps the original inbox mail', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db), DOMAINS: ['test'] };
  const { default: utils } = await loadTsModule('../../../worker/src/utils.ts', { CONSTANTS });
  const { forwardEmail } = await loadTsModule('../../../worker/src/email/forward.ts', { CONSTANTS, ...utils });
  const noop = () => {};
  const { email } = await loadTsModule('../../../worker/src/email/index.ts', {
    CONSTANTS, ...utils, ...await loadStorage(), forwardEmail,
    // The blocklist changes between receiving the original and forwarding it.
    isBlocked: message => message.to === 'target@test',
    check_if_junk_mail: () => false, remove_attachment_if_need: noop, getWebPushAddressId: noop,
    extractEmailInfo: noop, sendMailToTelegram: noop, triggerWebhook: noop, commonParseMail: noop,
    triggerAnotherWorker: noop, auto_reply: noop,
  });
  db.exec("INSERT INTO address (name) VALUES ('user@test'), ('target@test')");
  await utils.saveSetting({ env }, CONSTANTS.EMAIL_RULE_SETTINGS_KEY, JSON.stringify({
    moveBlockedToJunk: true, blockReceiveUnknowAddressEmail: false,
    emailForwardingList: [{ forward: 'target@test', deleteOriginal: true }],
  }));
  await email({
    from: 'sender@test', to: 'user@test', raw: HEADER, headers: new Headers(),
    setReject: assert.fail, forward: assert.fail, reply: assert.fail,
  }, env, {});
  const rows = db.prepare('SELECT address, is_junk FROM raw_mails ORDER BY id').all();
  assert.deepEqual(rows.map(row => [row.address, row.is_junk]), [['user@test', 0], ['target@test', 1]]);
});

test('ordinary delivery checks the recipient policy after content checks', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db) };
  const { default: utils } = await loadTsModule('../../../worker/src/utils.ts', { CONSTANTS });
  const { email } = await loadTsModule('../../../worker/src/email/index.ts', {
    CONSTANTS, ...utils, isBlocked: () => false,
    getWebPushAddressId: () => assert.fail('unknown recipient must be rejected before delivery'),
    check_if_junk_mail: async () => {
      await utils.saveSetting({ env }, CONSTANTS.EMAIL_RULE_SETTINGS_KEY,
        JSON.stringify({ blockReceiveUnknowAddressEmail: true }));
      return false;
    },
  });
  const rejected = [];
  await email({
    from: 'sender@test', to: 'unknown@test', raw: HEADER, headers: new Headers(),
    setReject: reason => rejected.push(reason),
  }, env, {});
  assert.deepEqual(rejected, ['Unknown address']);
});

test('a failed rule lookup cannot permanently reject a blocked delivery', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db) };
  const { default: utils } = await loadTsModule('../../../worker/src/utils.ts', { CONSTANTS });
  const { email } = await loadTsModule('../../../worker/src/email/index.ts', {
    CONSTANTS, ...utils, isBlocked: () => true,
  });
  const rejected = [];
  const message = { to: 'user@test', from: 'blocked@test', setReject: reason => rejected.push(reason) };
  db.exec('DROP TABLE settings');
  await assert.rejects(email(message, env, {}), /no such table/);
  assert.deepEqual(rejected, []);
  db.exec('CREATE TABLE settings (key TEXT, value TEXT)');
  await email(message, env, {});
  assert.deepEqual(rejected, ['Reject from address']);
});

test('plain and chunked deliveries persist their IDs without an extra metadata probe', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const mock = createD1Mock(db);
  const probes = [];
  const env = { ...CHUNKS_ON, DB: { ...mock, prepare(sql) {
    if (sql.startsWith('PRAGMA')) probes.push(sql);
    return mock.prepare(sql);
  } } };
  for (const [id, raw] of [['plain', HEADER], ['chunked', mailOfSize(storage.RAW_MAIL_CHUNK_BYTES + 1)]]) {
    const result = await storage.storeRawMail(env, 'sender@test', 'user@test', null, raw, false, null, id);
    const row = db.prepare('SELECT metadata, raw_chunk_key FROM raw_mails WHERE id = ?').get(result.meta.last_row_id);
    assert.equal(result.deliveryId, id);
    assert.equal(JSON.parse(row.metadata).delivery_id, id);
    assert.equal(Boolean(row.raw_chunk_key), id === 'chunked');
  }
  assert.deepEqual(probes, ['PRAGMA table_info(raw_mails)', 'PRAGMA table_info(raw_mail_chunks)']);
});

test('an ambiguous write failure never retries Inbox delivery', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const mock = createD1Mock(db);
  const env = { DB: { ...mock, prepare(sql) {
    const statement = mock.prepare(sql);
    const run = statement.run.bind(statement);
    statement.run = async () => { await run(); throw new Error('response lost'); };
    return statement;
  } } };
  await assert.rejects(storage.storeRawMail(env, 'sender@test', 'user@test', null, HEADER, false, null, 'id'),
    /response lost/);
  assert.equal(db.prepare('SELECT count(*) AS n FROM raw_mails').get().n, 1);
});

test('pre-v0.0.4 Inbox delivery keeps the original after forwarding until metadata is supported', async (t) => {
  const db = await createDb(t, `CREATE TABLE raw_mails (
    id INTEGER PRIMARY KEY, message_id TEXT, source TEXT, address TEXT, raw TEXT
  )`);
  const env = { DB: createD1Mock(db) };
  const storage = await loadStorage();
  const noop = () => {};
  const { email } = await loadTsModule('../../../worker/src/email/index.ts', {
    CONSTANTS, ...storage, normalizeAddressDomain: value => value, getJsonSetting: () => null,
    isBlocked: () => false, check_if_junk_mail: () => false, forwardEmail: () => ({ deleteOriginal: true }),
    getWebPushAddressId: noop, remove_attachment_if_need: noop, extractEmailInfo: noop,
    sendMailToTelegram: noop, triggerWebhook: noop, commonParseMail: noop, auto_reply: noop, triggerAnotherWorker: noop,
  });
  const receive = () => email({
    from: 'sender@test', to: 'user@test', raw: HEADER, headers: new Headers(), setReject: assert.fail,
  }, env, {});
  await receive();
  assert.equal(db.prepare('SELECT raw FROM raw_mails').get().raw, HEADER);
  db.exec('ALTER TABLE raw_mails ADD COLUMN metadata TEXT');
  await receive();
  assert.deepEqual(db.prepare('SELECT id FROM raw_mails').all().map(row => row.id), [1]);
});

test('single mail reads and mutations cannot follow a mailbox into its replacement', async (t) => {
  const db = await createDb(t);
  const storage = await loadStorage();
  const mocks = { ...storage, ...gzip, getBooleanValue, i18n: { getMessagesbyContext: () => ({}) } };
  const crud = (await loadTsModule('../../../worker/src/mails_api/mails_crud.ts', mocks)).default;
  const parsed = (await loadTsModule('../../../worker/src/mails_api/parsed_mail_api.ts', mocks)).default;
  db.exec(`INSERT INTO address (id, name) VALUES (2, 'user@test');
    INSERT INTO raw_mails (id, address, is_junk, is_unread) VALUES (1, 'user@test', 1, 1);`);
  const c = {
    env: { DB: createD1Mock(db), ENABLE_USER_DELETE_EMAIL: true, ENABLE_MAIL_READ_STATUS: true },
    get: () => ({ address: 'user@test', address_id: 1 }), json: value => value,
    req: { param: () => ({ id: 1, mail_id: 1 }), json: async () => ({ isUnread: false }) },
  };
  assert.equal(await crud.getMail(c), null);
  assert.equal(await parsed.getParsedMail(c), null);
  await crud.updateMailReadStatus(c);
  await crud.deleteMail(c);
  assert.equal(db.prepare('SELECT is_unread FROM raw_mails').get().is_unread, 1);
  c.get = () => ({ address: 'user@test', address_id: 2 });
  assert.equal((await crud.getMail(c)).id, 1);
  assert.equal((await parsed.getParsedMail(c)).id, 1);
});

test('public mail rows omit the internal delivery ID and preserve extraction metadata', async () => {
  const row = { id: 1, raw: 'mail', metadata: JSON.stringify({ delivery_id: 'original' }) };
  assert.equal((await gzip.resolveRawEmailRow({}, row)).metadata, null);
  const extracted = { ai_extract: { type: 'auth_code', result: '123456' }, extracted_at: '2026-12-24' };
  const [mail] = await gzip.resolveRawEmailList({}, [
    { ...row, metadata: JSON.stringify({ delivery_id: 'original', ...extracted }) },
  ]);
  assert.deepEqual(JSON.parse(mail.metadata), extracted);
});

test('late extraction and forward completion skip reused IDs even in the same Inbox', async (t) => {
  const db = await createDb(t, 'CREATE TABLE raw_mails (id INTEGER PRIMARY KEY, address TEXT, metadata TEXT)');
  const result = { type: 'auth_code', result: '123456', result_text: '' };
  const env = {
    DB: createD1Mock(db), ENABLE_AI_EMAIL_EXTRACT: true, AI_EXTRACT_MODE: 'ai',
    AI: { run: async () => ({ response: result }) },
  };
  const { deleteRawMail, inboxRowFilter } = await loadStorage();
  const { extractEmailInfo } = await loadTsModule('../../../worker/src/mail_ai_processing/ai_extract.ts', {
    CONSTANTS, getBooleanValue, inboxRowFilter, getJsonSetting: () => null,
    ...await import('../../../worker/src/mail_ai_processing/extract_mode.ts'),
    isAddressInAiAllowlist: () => true, commonParseMail: () => ({ text: 'Code 123456' }),
  });
  const finish = async (id, original) => {
    await extractEmailInfo({}, env, id, 'user@test', 'original');
    const row = db.prepare('SELECT metadata FROM raw_mails WHERE id = ?').get(id);
    if (original) assert.deepEqual(JSON.parse(row.metadata).ai_extract, result);
    else assert.equal(JSON.parse(row.metadata).ai_extract, undefined);
    await deleteRawMail(env, id, 'user@test', 'original');
    assert.equal(db.prepare('SELECT count(*) AS n FROM raw_mails WHERE id = ?').get(id).n, original ? 0 : 1);
  };
  const original = JSON.stringify({ delivery_id: 'original' });
  db.prepare("INSERT INTO raw_mails (address, metadata) VALUES ('user@test', ?)").run(original);
  const prepare = t.mock.method(env.DB, 'prepare');
  await finish(1, true); // Legacy schema, cold cache.
  assert.deepEqual(prepare.mock.calls.map(call => call.arguments[0].trim().split(' ')[0]), ['UPDATE', 'DELETE']);
  db.exec('ALTER TABLE raw_mails ADD COLUMN is_junk INTEGER NOT NULL DEFAULT 0');
  const insert = db.prepare('INSERT INTO raw_mails (address, is_junk, metadata) VALUES (?, ?, ?)');
  insert.run('user@test', 1, original);
  insert.run('other@test', 0, original);
  insert.run('user@test', 0, original);
  await finish(3, true);
  await finish(1, false);
  await finish(2, false);
  // SQLite reuses the deleted maximum ID, even for a new mail in the same Inbox.
  const replacement = JSON.stringify({ delivery_id: 'replacement' });
  assert.equal(insert.run('user@test', 0, replacement).lastInsertRowid, 3);
  prepare.mock.resetCalls();
  await finish(3, false);
  assert.equal(db.prepare('SELECT metadata FROM raw_mails WHERE id = 3').get().metadata, replacement);
  assert.deepEqual(prepare.mock.calls.map(call => call.arguments[0].trim().split(' ')[0]), ['UPDATE', 'DELETE']);
});

test('a failed address deletion rolls back all Junk and chunk removal', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db), ...CHUNKS_ON, ENABLE_USER_DELETE_EMAIL: true };
  const { prepareRevokeSender } = await loadTsModule('../../../worker/src/mails_api/send_balance.ts');
  const { deleteAddressWithData } = await loadTsModule('../../../worker/src/common.ts', {
    prepareRevokeSender,
    getBooleanValue, i18n: { getMessagesbyContext: () => ({}) }, unbindTelegramByAddress: async () => {},
  });
  const storage = await loadStorage();
  db.exec("INSERT INTO address (id, name) VALUES (1, 'user@test')");
  await storage.storeRawMail(env, 'sender@test', 'user@test', null, mailOfSize(1_100_000), true, 1);
  db.exec("CREATE TRIGGER fail BEFORE DELETE ON address BEGIN SELECT RAISE(ABORT, 'busy'); END");
  await assert.rejects(deleteAddressWithData({ env }, 'user@test', 1), /busy/);
  const n = table => db.prepare(`SELECT count(*) AS n FROM ${table}`).get().n;
  assert.deepEqual(['address', 'raw_mails', 'raw_mail_chunks'].map(n), [1, 1, 2]);
  db.exec('DROP TRIGGER fail');
  await deleteAddressWithData({ env }, 'user@test', 1);
  assert.deepEqual(['address', 'raw_mails', 'raw_mail_chunks'].map(n), [0, 0, 0]);
  db.exec("INSERT INTO address (id, name) VALUES (2, 'user@test')");
  await storage.storeRawMail(env, 'sender@test', 'user@test', null, 'new', true, 2);
  await deleteAddressWithData({ env }, 'user@test', 1);
  assert.equal(n('raw_mails'), 1);
});

test('Webhook samples check the current mailbox and folder in the sample query', async (t) => {
  const db = await createDb(t, `
    CREATE TABLE address (id INTEGER PRIMARY KEY, name TEXT);
    INSERT INTO address VALUES (1, 'user@test');
    CREATE TABLE raw_mails (id INTEGER PRIMARY KEY, address TEXT);
    INSERT INTO raw_mails VALUES (1, 'user@test');
  `);
  const { webhookSample } = await loadStorage();
  const env = { DB: createD1Mock(db) };
  const prepare = t.mock.method(env.DB, 'prepare');
  const mailbox = { address_id: 1, address: 'user@test' };
  for (const id of [1, undefined]) {
    assert.equal((await webhookSample(env, id, mailbox)).id, 1);
  }
  db.exec('ALTER TABLE raw_mails ADD COLUMN is_junk INTEGER DEFAULT 0; UPDATE address SET id = 2');
  for (const id of [1, undefined]) {
    assert.equal(await webhookSample(env, id, mailbox), null);
    assert.equal((await webhookSample(env, id, null)).id, 1);
  }
  db.exec('UPDATE raw_mails SET is_junk = 1');
  for (const id of [1, undefined]) {
    assert.equal(await webhookSample(env, id, null), null);
    assert.equal(await webhookSample(env, id, { ...mailbox, address_id: 2 }), null);
  }
  assert.equal(prepare.mock.callCount(), 10);
});

test('live Webhooks resolve the Inbox row without a separate schema lookup', async (t) => {
  const db = await createDb(t, 'CREATE TABLE raw_mails (id INTEGER PRIMARY KEY, address TEXT, created_at TEXT, metadata TEXT)');
  db.prepare("INSERT INTO raw_mails VALUES (1, 'user@test', '2026-12-24', ?)").run(JSON.stringify({ delivery_id: 'original' }));
  const settings = { enabled: true, url: 'https://example.com', headers: '{}', method: 'POST', body: '${id}' };
  const KV = { get: key => key === CONSTANTS.WEBHOOK_KV_ADMIN_MAIL_SETTINGS_KEY ? settings : null };
  const env = { DB: createD1Mock(db), KV, ENABLE_WEBHOOK: true, JWT_SECRET: 'test', BACKEND_URL: 'https://example.com' };
  const bodies = [];
  const { triggerWebhook } = await loadTsModule('../../../worker/src/common.ts', {
    CONSTANTS, ...await loadStorage(), getBooleanValue,
    commonParseMail: () => ({ attachments: [{ filename: 'a.txt', mimeType: 'text/plain' }] }),
    ...await import('../../../worker/src/utils/webhook.ts'),
    validateOutboundUrl: () => null,
    fetch: async (_, { body }) => { bodies.push(body); return new Response(); },
  });
  const prepare = t.mock.method(env.DB, 'prepare');
  const deliver = () => triggerWebhook({ env }, 'user@test', {}, 1, 'original');
  await deliver();
  db.exec('ALTER TABLE raw_mails ADD COLUMN is_junk INTEGER DEFAULT 0');
  settings.body = '${attachmentLinks}';
  await deliver();
  db.exec('UPDATE raw_mails SET is_junk = 1');
  await deliver();
  assert.equal(bodies[0], '1');
  assert.ok(bodies[1].startsWith('https://example.com/open_api/a/1/0/'));
  assert.equal(bodies[2], '');
  assert.deepEqual(prepare.mock.calls.map(call => call.arguments[0].trim().split(' ')[0]), ['SELECT', 'SELECT', 'SELECT']);
});

test('a Webhook attachment link cannot follow a reused Inbox ID into Junk', async (t) => {
  const db = await createDb(t);
  const env = { DB: createD1Mock(db), ENABLE_WEBHOOK: true, JWT_SECRET: 'test', BACKEND_URL: 'https://example.com' };
  const webhook = await import('../../../worker/src/utils/webhook.ts');
  const files = [{ filename: 'a.txt', mimeType: 'text/plain', content: new Uint8Array([65]) }];
  const { getWebhookAttachment } = await loadTsModule('../../../worker/src/open_api/webhook_attachment.ts', {
    ...webhook, ...gzip, getBooleanValue, commonParseMail: () => ({ attachments: files }),
  });
  db.exec("INSERT INTO raw_mails (address, raw) VALUES ('user@test', 'old')");
  const row = () => db.prepare('SELECT * FROM raw_mails').get();
  const [{ url }] = await webhook.getWebhookAttachments(env, row(), files);
  const [mail_id, index, expires, signature] = new URL(url).pathname.split('/').slice(3);
  const req = { param: key => ({ mail_id, index, expires, signature })[key] };
  const download = () => getWebhookAttachment({ env, req, text: (text, status) => new Response(text, { status }) });
  assert.equal((await download()).status, 200);
  db.exec("UPDATE raw_mails SET is_junk = 1, raw = 'replacement'");
  assert.deepEqual(await webhook.getWebhookAttachments(env, row(), files), []);
  assert.equal((await download()).status, 404);
});
