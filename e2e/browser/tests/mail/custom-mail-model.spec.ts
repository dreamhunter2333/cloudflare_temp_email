import { expect, request as apiRequest, test } from '@playwright/test';
import { createTestAddress, deleteAddress, FRONTEND_URL, WORKER_URL } from '../../../fixtures/test-helpers';

const provider = 'https://personal-ai.example.test';
const model = 'example-model';
const key = 'example-browser-only-key';
const url = 'https://example.test/update?item=12&slot=5';
const subject = 'Package update';
const htmlSubject = 'Styled package update';
const text = 'A package is ready.';
const html = '<table style="background-color: #c8e1e7"><tr><td><strong>A package is ready.</strong>'
  + '<a style="color: #175e54" href="https://example.test/update?item=12&amp;slot=5">Open account</a></td></tr></table>';
const protocols = [
  { label: 'OpenAI Chat Completions', path: '/v1/chat/completions' },
  { label: 'OpenAI Responses', path: '/v1/responses' },
  { label: 'Claude Messages', path: '/v1/messages' },
];

for (const { label, path } of protocols) {
  test(`${label} handles text and styled HTML from the browser without using the site model`, async ({ page }) => {
    const api = await apiRequest.newContext();
    const mailbox = await createTestAddress(api, 'custom-model-');
    const calls: string[] = [];
    let siteCalls = 0;
    let customEnabled = false;
    let truncated = false;
    try {
      await page.route('**/api/settings', route => route.continue({
        headers: { ...route.request().headers(), 'x-test-custom-mail-processing': String(customEnabled) },
      }));
      await page.route(/\/api\/mails\/\d+\/(translate|summarize)$/, route => {
        siteCalls++;
        return route.abort();
      });
      await page.route(provider + '/**', async route => {
        const request = route.request();
        const cors = {
          'access-control-allow-origin': new URL(FRONTEND_URL).origin,
          'access-control-allow-methods': 'POST, OPTIONS',
          'access-control-allow-headers': 'content-type, authorization, x-api-key, anthropic-version',
        };
        if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });

        expect(new URL(request.url()).pathname).toBe(path);
        expect(request.method()).toBe('POST');
        const headers = request.headers();
        expect(headers.cookie).toBeUndefined();
        expect(headers.referer).toBeUndefined();
        for (const name of ['x-user-token', 'x-admin-auth', 'x-custom-auth', 'x-user-access-token']) {
          expect(headers[name]).toBeUndefined();
        }
        const body = request.postDataJSON();
        expect(body.model).toBe(model);
        if (label === 'Claude Messages') {
          expect(headers['x-api-key']).toBe(key);
          expect(headers.authorization).toBeUndefined();
          expect(headers['anthropic-version']).toBe('2023-06-01');
          expect(body.max_tokens).toBe(8192);
        } else {
          expect(headers.authorization).toBe(`Bearer ${key}`);
          expect(body.store).toBe(false);
          expect(body.max_completion_tokens ?? body.max_output_tokens).toBe(8192);
        }
        const instruction = body.instructions ?? body.system ?? body.messages[0].content;
        const input = body.input ?? body.messages.at(-1).content;
        const summarize = instruction.startsWith('Summarize');
        const mail = summarize ? null : JSON.parse(input);
        const kind = summarize ? 'summary' : mail.html ? 'html' : 'text';
        calls.push(kind);
        if (summarize) {
          expect(input).toBe(`Subject: ${subject}\n\n${text}`);
          expect(instruction).toContain('Highlight the next step.');
        } else if (mail.html) {
          expect(instruction).toContain('Preserve the original HTML tags');
          expect(mail.html).toContain('background-color: #c8e1e7');
          expect(mail.html).toContain('href="https://example.test/update?item=12&amp;slot=5"');
        } else {
          expect(mail).toEqual({ subject, text });
        }
        const output = summarize ? 'Custom summary' : JSON.stringify(mail.html
          ? { subject: 'Translated package', html: mail.html.replace('A package is ready.', 'Translated body').replace('Open account', 'Translated button') }
          : { subject: 'Translated package', text: 'Plain text translation' });
        const json = label === 'Claude Messages'
          ? { stop_reason: truncated ? 'max_tokens' : 'end_turn', content: [{ type: 'text', text: output }] }
          : label === 'OpenAI Responses'
            ? { status: truncated ? 'incomplete' : 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: output }] }] }
            : { choices: [{ finish_reason: truncated ? 'length' : 'stop', message: { content: output } }] };
        return route.fulfill({ json, headers: cors });
      });
      for (const [title, type, body] of [[htmlSubject, 'text/html', html], [subject, 'text/plain', text]]) {
        const response = await api.post(`${WORKER_URL}/__test/seed_mail`, {
          data: { address: mailbox.address, raw: `Subject: ${title}\r\nContent-Type: ${type}; charset=utf-8\r\n\r\n${body}` },
        });
        expect(response.ok()).toBe(true);
      }
      await page.addInitScript(() => localStorage.setItem('useIframeShowMail', 'false'));
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      await page.getByText(subject, { exact: true }).first().click();
      const summarize = page.getByRole('button', { name: 'Summarize', exact: true });
      const translate = page.getByRole('button', { name: 'Translate', exact: true });
      await expect(page.locator('.mail-content')).toContainText(text);
      await expect(summarize).toHaveCount(0);
      await expect(translate).toHaveCount(0);
      expect(await page.evaluate(() => [
        localStorage.getItem('mailAiCustomProfiles'),
        sessionStorage.getItem('mailAiCustomKeys'),
      ])).toEqual([null, null]);

      customEnabled = true;
      await page.reload();
      await page.getByText(subject, { exact: true }).first().click();
      await summarize.click();
      await expect(page.getByText(/Save a custom model and API key/)).toBeVisible();
      expect(calls).toEqual([]);

      await page.getByText('Mailbox Settings', { exact: true }).click();
      await page.locator('summary', { hasText: 'Mail AI Assistant' }).click();
      const form = page.getByRole('form', { name: 'Custom model' });
      await form.getByText(label, { exact: true }).click();
      await expect(form.getByRole('radio', { name: label, exact: true })).toBeChecked();
      await form.getByLabel('API Base URL').fill(provider + '/v1');
      await form.getByLabel('Model name').fill(model);
      await form.getByLabel('API Key').fill(key);
      await form.getByLabel('Summary prompt (optional)').fill('Highlight the next step.');
      await form.getByRole('button', { name: 'Save model' }).click();
      await expect(form.getByRole('status')).toHaveText('Saved in this browser');
      expect(await page.evaluate(() => localStorage.getItem('mailAiCustomProfiles'))).not.toContain(key);

      await page.getByText('Inbox', { exact: true }).click();
      await summarize.click();
      await expect(page.locator('.mail-processing-summary')).toHaveText('Custom summary');
      await translate.click();
      await expect(page.locator('.mail-content > .mail-translation')).toHaveText('Plain text translation');
      await page.getByRole('button', { name: 'Show original', exact: true }).click();
      await page.getByText(htmlSubject, { exact: true }).first().click();
      await translate.click();
      const reader = page.locator('.mail-content .mail-html');
      await expect(reader.getByRole('link', { name: 'Translated button' })).toHaveAttribute('href', url);
      await expect(reader.locator('table')).toHaveCSS('background-color', 'rgb(200, 225, 231)');
      await expect(reader.locator('strong')).toHaveText('Translated body');
      await page.getByRole('button', { name: 'Show original', exact: true }).click();
      await expect(reader.getByRole('link', { name: 'Open account' })).toHaveAttribute('href', url);

      truncated = true;
      await page.getByText(subject, { exact: true }).first().click();
      await summarize.click();
      await expect(page.getByText(/Could not use the custom model/)).toBeVisible();
      await expect(page.locator('.mail-processing-summary')).toHaveCount(0);
      expect(calls).toEqual(['summary', 'text', 'html', 'summary']);
      expect(siteCalls).toBe(0);

      customEnabled = false;
      await page.reload();
      await expect(page.getByText(subject, { exact: true }).first()).toBeVisible();
      await expect(summarize).toHaveCount(0);
      await expect(translate).toHaveCount(0);
      await page.getByText('Mailbox Settings', { exact: true }).click();
      await expect(page.locator('summary', { hasText: 'Mail AI Assistant' })).toHaveCount(0);
    } finally {
      await deleteAddress(api, mailbox.jwt);
      await api.dispose();
    }
  });
}
