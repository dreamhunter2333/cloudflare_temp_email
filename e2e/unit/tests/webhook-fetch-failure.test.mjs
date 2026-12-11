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

const common = await loadTsModule('../../../worker/src/common.ts', {
  formatWebhookBody: (body) => body,
  validateOutboundUrl: () => null,
});

const originalFetch = globalThis.fetch;

test('sendWebhook returns a failure instead of throwing when fetch rejects', async (t) => {
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  globalThis.fetch = async () => {
    throw new Error('request timeout');
  };

  const settings = {
    enabled: true,
    url: 'https://example.com/hook',
    method: 'POST',
    headers: JSON.stringify({ 'Content-Type': 'application/json' }),
    body: '{}',
  };
  const mail = {
    id: '1',
    from: 'sender@example.com',
    to: 'mailbox@example.com',
    subject: 'subject',
    raw: 'raw',
    parsedText: 'text',
    parsedHtml: 'html',
    aiExtract: null,
    aiExtractType: '',
    aiExtractResult: '',
    aiExtractResultText: '',
  };

  const result = await common.sendWebhook(settings, mail);

  assert.equal(result.success, false);
  assert.match(result.message || '', /request timeout/);
});
