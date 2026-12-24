import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { mailboxSetting } from '../../../worker/src/utils/mailbox_settings.ts';

test('mailbox settings isolate keys, scopes and expiry and follow the address lifetime', async t => {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  sql.exec('CREATE TABLE address (id INTEGER PRIMARY KEY, name TEXT UNIQUE)');
  sql.exec(readFileSync(new URL('../../../db/2026-12-13-mailbox-settings.sql', import.meta.url), 'utf8'));
  sql.exec("INSERT INTO address (id, name) VALUES (1, 'test@example.com')");
  const db = {
    prepare: query => ({
      bind: (...args) => ({
        first: () => sql.prepare(query).get(...args),
        run: () => ({ meta: sql.prepare(query).run(...args) }),
      }),
    }),
  };
  const push = mailboxSetting('web_push', 'subscription');
  const otherScope = mailboxSetting('other', 'subscription');
  const otherKey = mailboxSetting('web_push', 'preference');
  const value = { bindingId: 'first' };
  await otherScope.save(db, 1, value);
  await otherKey.save(db, 1, value, Date.now() - 1);
  await push.save(db, 1, value, Date.now() - 1);
  assert.equal(await push.get(db, 1), null);
  assert.equal(await push.save(db, 1, value, Date.now() + 60000, { path: '$.bindingId', expected: 'first' }), false);
  await push.cleanup(db);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM mailbox_settings').get().n, 2);
  assert.deepEqual(await otherScope.get(db, 1), value);
  assert.equal(await otherKey.get(db, 1), null);

  await push.save(db, 1, { bindingId: 'replacement' });
  await push.remove(db, 1, { path: '$', expected: JSON.stringify(value) });
  assert.equal((await push.get(db, 1)).bindingId, 'replacement');
  sql.exec('DELETE FROM address WHERE id = 1');
  assert.equal(sql.prepare('SELECT count(*) AS n FROM mailbox_settings').get().n, 0);
});
