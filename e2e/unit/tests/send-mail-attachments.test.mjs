import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeBase64Attachment } from '../../../worker/src/admin_api/send_mail_attachments.ts';

test('base64 attachment is decoded to the original bytes', () => {
  const original = Uint8Array.from([0, 1, 2, 250, 255, 37, 80, 68, 70]);
  const result = decodeBase64Attachment({
    filename: 'a.bin',
    type: 'application/octet-stream',
    encoding: 'base64',
    content: Buffer.from(original).toString('base64'),
  });
  assert.equal('encoding' in result, false);
  assert.equal(result.filename, 'a.bin');
  assert.deepEqual(new Uint8Array(result.content), original);
});

test('line-wrapped base64 is accepted', () => {
  const text = 'hello attachment';
  const wrapped = Buffer.from(text).toString('base64').replace(/(.{8})/g, '$1\n');
  const result = decodeBase64Attachment({ filename: 'a.txt', encoding: 'base64', content: wrapped });
  assert.equal(Buffer.from(result.content).toString(), text);
});

test('attachment without base64 encoding is passed through unchanged', () => {
  const attachment = { filename: 'a.txt', type: 'text/plain', content: 'plain text' };
  assert.equal(decodeBase64Attachment(attachment), attachment);
});
