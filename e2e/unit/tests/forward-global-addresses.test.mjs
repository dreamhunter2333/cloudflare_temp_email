import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';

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

const CONSTANTS = { EMAIL_RULE_SETTINGS_KEY: 'email_rule_settings' };
const { default: _utilsDefault, ...utils } = await loadTsModule('../../../worker/src/utils.ts', { CONSTANTS });
const { forwardToGlobalAddresses } = await loadTsModule('../../../worker/src/email/forward.ts', {
  ...utils,
  CONSTANTS,
});

// Cloudflare rejects forward() for destinations that are not verified.
const createMessage = (rejected = new Set()) => {
  const attempts = [];
  return {
    attempts,
    message: {
      from: 'sender@example.com',
      to: 'mailbox@example.com',
      forward: async (address) => {
        attempts.push(address);
        if (rejected.has(address)) throw new Error('destination address not verified');
      },
    },
  };
};

const quietConsoleError = (t) => {
  const original = console.error;
  console.error = () => {};
  t.after(() => { console.error = original; });
};

test('FORWARD_ADDRESS_LIST: one rejected destination does not skip the rest', async (t) => {
  quietConsoleError(t);
  const { attempts, message } = createMessage(new Set(['bad@unverified.example']));
  await forwardToGlobalAddresses(message, {
    FORWARD_ADDRESS_LIST: JSON.stringify(['first@example.com', 'bad@unverified.example', 'last@example.com']),
  });
  assert.deepEqual(attempts, ['first@example.com', 'bad@unverified.example', 'last@example.com']);
});

test('FORWARD_ADDRESS_LIST: forwards to every destination when all succeed', async () => {
  const { attempts, message } = createMessage();
  await forwardToGlobalAddresses(message, {
    FORWARD_ADDRESS_LIST: ['a@example.com', 'b@example.com'],
  });
  assert.deepEqual(attempts, ['a@example.com', 'b@example.com']);
});

test('FORWARD_ADDRESS_LIST: unset or invalid list forwards nothing', async (t) => {
  quietConsoleError(t);
  for (const value of [undefined, '', 'not json']) {
    const { attempts, message } = createMessage();
    await forwardToGlobalAddresses(message, { FORWARD_ADDRESS_LIST: value });
    assert.deepEqual(attempts, []);
  }
});

test('FORWARD_ADDRESS_LIST: a malformed list does not throw into the mail handler', async (t) => {
  quietConsoleError(t);
  const { attempts, message } = createMessage();
  await forwardToGlobalAddresses(message, { FORWARD_ADDRESS_LIST: ['a@example.com', null] });
  assert.deepEqual(attempts, []);
});
