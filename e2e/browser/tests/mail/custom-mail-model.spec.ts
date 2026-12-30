import { expect, request as apiRequest, test, type Page } from '@playwright/test';
import { createTestAddress, deleteAddress, FRONTEND_URL, FRONTEND_URL_ENV_OFF, TEST_DOMAIN, WORKER_URL, WORKER_URL_ENV_OFF } from '../../../fixtures/test-helpers';

const provider = 'https://personal-ai.example.test';
const model = 'example-model';
const key = 'example-browser-only-key';
const profileKey = (address: string) => `mailAiCustomProfile:${address}`;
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
      expect(await page.evaluate(storageKey => [
        localStorage.getItem(storageKey),
        sessionStorage.getItem('mailAiCustomKeys'),
      ], profileKey(mailbox.address))).toEqual([null, null]);

      customEnabled = true;
      await page.reload();
      await page.getByText(subject, { exact: true }).first().click();
      await summarize.click();
      await expect(page.getByText(/Save a custom model and API key/)).toBeVisible();
      expect(calls).toEqual([]);

      await page.getByText('Mailbox Settings', { exact: true }).click();
      await page.locator('summary', { hasText: 'Mail AI Assistant' }).click();
      await expect(page.getByText(/Summarize and translate emails with your own model/)).toBeVisible();
      const form = await openModelDialog(page);
      const protocol = form.getByRole('radio', { name: label, exact: true });
      if (label === 'OpenAI Responses') {
        await form.getByRole('radio', { name: 'OpenAI Chat Completions' }).press('ArrowRight');
      } else {
        await protocol.check();
      }
      await expect(protocol).toBeChecked();
      await form.getByLabel('API Base URL').fill(provider + '/v1');
      await form.getByLabel('Model name').fill(model);
      await form.getByLabel('API Key').fill(key);
      await form.getByLabel('Summary prompt (optional)').fill('Highlight the next step.');
      await form.getByRole('button', { name: 'Save model' }).click();
      await expect(form.getByRole('status')).toHaveText('Saved in this browser');
      const profile = await page.evaluate(storageKey => localStorage.getItem(storageKey), profileKey(mailbox.address));
      expect(profile).toContain(model);
      expect(profile).not.toContain(key);

      await closeModelDialog(page);
      await expect(page.getByRole('button', { name: 'Configure model' })).toBeFocused();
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

const modelDialog = (page: Page) => page.getByRole('dialog', { name: 'Custom model' });

async function openModelDialog(page: Page) {
  await expect(modelDialog(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Configure model' }).click();
  return modelDialog(page).getByRole('form', { name: 'Custom model' });
}

async function closeModelDialog(page: Page) {
  await page.keyboard.press('Escape');
  await expect(modelDialog(page)).toBeHidden();
}

async function openModelForm(page: Page, jwt: string, frontendUrl = FRONTEND_URL) {
  await page.goto(`${frontendUrl}/en/?jwt=${jwt}`);
  await page.getByText('Mailbox Settings', { exact: true }).click();
  await page.locator('summary', { hasText: 'Mail AI Assistant' }).click();
  return openModelDialog(page);
}

test('allowlisted mailboxes use the site model until a custom model is saved and again after removal', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'custom-allowed-');
  const calls: string[] = [];
  try {
    await page.route(/\/api\/(settings|mails\/(\d+\/)?(custom-model|summarize|translate))(\?|$)/, route => {
      const req = route.request();
      if (req.method() === 'POST') calls.push(new URL(req.url()).pathname.split('/').pop()!);
      return route.continue({ headers: {
        ...req.headers(), 'x-test-https': 'true', 'x-test-custom-mail-processing': 'true',
        'x-test-mail-processing-provider': 'workers-ai',
        'x-test-ai-allowlist': JSON.stringify({ enableAllowList: true, allowList: [mailbox.address] }),
      } });
    });
    const seeded = await request.post(`${WORKER_URL}/__test/seed_mail`, {
      data: { address: mailbox.address, raw: `Subject: ${subject}\r\nContent-Type: text/plain\r\n\r\n${text}` },
    });
    expect(seeded.ok()).toBe(true);
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    const summarize = page.getByRole('button', { name: 'Summarize', exact: true });
    const translate = page.getByRole('button', { name: 'Translate', exact: true });
    const summary = page.locator('.mail-processing-summary');
    const translation = page.locator('.mail-content > .mail-translation');
    await summarize.click();
    await expect(summary).toContainText('Summary (en):');
    expect(calls).toEqual(['summarize']);

    await page.getByText('Mailbox Settings', { exact: true }).click();
    await page.locator('summary', { hasText: 'Mail AI Assistant' }).click();
    const form = await openModelDialog(page);
    await form.getByLabel('API Base URL').fill('https://mail-processing.e2e.invalid/v1');
    await form.getByLabel('Model name').fill('e2e-mail-model');
    await form.getByLabel('API Key').fill('e2e-mail-processing-key');
    await form.getByRole('checkbox', { name: 'Use server-side proxy' }).click();
    await form.getByRole('button', { name: 'Save model' }).click();
    await expect(form.getByRole('status')).toHaveText('Saved in this browser');
    await closeModelDialog(page);
    await page.getByText('Inbox', { exact: true }).click();
    await summarize.click();
    await expect(summary).toContainText('Summary (en):');
    await translate.click();
    await expect(translation).toHaveText(`Translation (en): ${text}`);
    expect(calls).toEqual(['summarize', 'custom-model', 'custom-model']);

    await page.getByRole('button', { name: 'Show original', exact: true }).click();
    await page.getByText('Mailbox Settings', { exact: true }).click();
    await page.locator('summary', { hasText: 'Mail AI Assistant' }).click();
    await openModelDialog(page);
    await form.getByRole('button', { name: 'Remove model' }).click();
    await expect(form.getByRole('status')).toHaveText('Model removed');
    await closeModelDialog(page);
    await page.getByText('Inbox', { exact: true }).click();
    await translate.click();
    await expect(translation).toHaveText(`Translation (en): ${text}`);
    expect(calls.at(-1)).toBe('translate');
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('site forwarding checks the selected base URL before sending content and keeps only same-origin session cookies', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'custom-proxy-');
  const baseUrl = 'https://mail-processing.e2e.invalid/v1';
  const privateBase = 'https://model.internal/v1';
  const proxyToggle = page.getByRole('checkbox', { name: 'Use server-side proxy' });
  let customEnabled = true;
  const checks: { baseUrl: string | null; body: string | null }[] = [];
  let proxyRequests = 0;
  let directRequests = 0;
  try {
    await page.context().addCookies([
      { name: 'test_site_session', value: 'same-origin', url: FRONTEND_URL, httpOnly: true, secure: true },
      { name: 'test_provider_session', value: 'external', url: baseUrl, sameSite: 'None', secure: true },
    ]);
    await page.route(/\/api\/(settings$|mails\/(\d+\/)?custom-model(\?|$))/, route => {
      if (route.request().method() === 'POST') proxyRequests++;
      const url = new URL(route.request().url());
      if (url.pathname === '/api/mails/custom-model') {
        checks.push({ baseUrl: url.searchParams.get('baseUrl'), body: route.request().postData() });
      }
      return route.continue({
        headers: {
          ...route.request().headers(),
          'x-test-https': 'true',
          'x-test-custom-mail-processing': String(customEnabled),
        },
      });
    });
    await page.route('https://mail-processing.e2e.invalid/**', route => {
      const cors = {
        'access-control-allow-origin': new URL(FRONTEND_URL).origin,
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type, authorization',
      };
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      directRequests++;
      return route.fulfill({ headers: cors, json: {
        choices: [{ finish_reason: 'stop', message: { content: 'Browser direct summary' } }],
      } });
    });
    await page.route('https://model.internal/**', route => {
      directRequests++;
      return route.abort();
    });
    const seeded = await request.post(`${WORKER_URL}/__test/seed_mail`, {
      data: { address: mailbox.address, raw: `Subject: ${htmlSubject}\r\nContent-Type: text/html; charset=utf-8\r\n\r\n${html}` },
    });
    expect(seeded.ok()).toBe(true);
    const form = await openModelForm(page, mailbox.jwt);
    await expect(proxyToggle).toBeVisible();
    await expect(proxyToggle).not.toBeChecked();
    await form.getByLabel('API Base URL').fill(privateBase);
    await form.getByLabel('Model name').fill('e2e-mail-model');
    await form.getByLabel('API Key').fill('e2e-mail-processing-key');
    await proxyToggle.click();
    await form.getByRole('button', { name: 'Save model' }).click();
    await expect(form.getByRole('status')).toHaveText('Saved in this browser');
    await closeModelDialog(page);
    await page.getByText('Inbox', { exact: true }).click();
    await page.getByText(htmlSubject, { exact: true }).first().click();

    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    await expect(page.getByText(/The server-side proxy is unavailable for this API address/)).toBeVisible();
    expect(checks).toEqual([{ baseUrl: privateBase, body: null }]);
    expect(proxyRequests).toBe(0);
    expect(directRequests).toBe(0);

    await page.getByText('Mailbox Settings', { exact: true }).click();
    await page.locator('summary', { hasText: 'Mail AI Assistant' }).click();
    await openModelDialog(page);
    await form.getByLabel('API Base URL').fill(baseUrl);
    await form.getByLabel('API Key').fill('e2e-mail-processing-key');
    await form.getByRole('button', { name: 'Save model' }).click();
    await expect(form.getByRole('status')).toHaveText('Saved in this browser');
    await closeModelDialog(page);
    await page.getByText('Inbox', { exact: true }).click();
    await page.getByText(htmlSubject, { exact: true }).first().click();

    const proxied = page.waitForResponse(/\/api\/mails\/\d+\/custom-model$/);
    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    const response = await proxied;
    expect(response.status(), await response.text()).toBe(200);
    expect(await response.request().headerValue('cookie')).toContain('test_site_session=same-origin');
    expect(response.headers()['cache-control']).toBe('no-store');
    await expect(page.locator('.mail-processing-summary')).toContainText('Summary (en):');
    await page.getByRole('button', { name: 'Translate', exact: true }).click();
    await expect(page.getByText('Translation (en): Styled package update', { exact: true })).toBeVisible();
    expect(proxyRequests).toBe(2);
    expect(directRequests).toBe(0);

    customEnabled = false;
    await page.getByRole('button', { name: 'Show original', exact: true }).click();
    for (const action of ['Summarize', 'Translate']) {
      await page.getByRole('button', { name: action, exact: true }).click();
      await expect(page.getByText(/The server-side proxy is unavailable for this API address/)).toBeVisible();
    }
    expect(checks.slice(1)).toEqual(Array.from({ length: 4 }, () => ({ baseUrl, body: null })));
    expect(proxyRequests).toBe(2);
    expect(directRequests).toBe(0);

    customEnabled = true;
    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    await expect(page.locator('.mail-processing-summary')).toContainText('Summary (en):');
    expect(proxyRequests).toBe(3);
    expect(directRequests).toBe(0);

    await page.getByText('Mailbox Settings', { exact: true }).click();
    await page.locator('summary', { hasText: 'Mail AI Assistant' }).click();
    await openModelDialog(page);
    await expect(proxyToggle).toBeChecked();
    await expect(form.getByText(/public HTTPS model endpoint/)).toBeVisible();
    await expect(form.getByText(/The browser sends the selected email directly/)).toHaveCount(0);
    await proxyToggle.click();
    await form.getByRole('button', { name: 'Save model' }).click();
    await expect(form.getByRole('status')).toHaveText('Saved in this browser');
    await expect(proxyToggle).not.toBeChecked();
    await closeModelDialog(page);
    await page.getByText('Inbox', { exact: true }).click();
    await page.getByText(htmlSubject, { exact: true }).first().click();
    const direct = page.waitForResponse(res => res.url() === baseUrl + '/chat/completions' && res.request().method() === 'POST');
    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    await expect(page.locator('.mail-processing-summary')).toHaveText('Browser direct summary');
    expect(await (await direct).request().headerValue('cookie')).toBeNull();
    expect(proxyRequests).toBe(3);
    expect(directRequests).toBe(1);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('the browser proxies summaries and translations without the public-fetch flag', async ({ page, request }) => {
  test.skip(!WORKER_URL_ENV_OFF || !FRONTEND_URL_ENV_OFF, 'The env-off Worker and frontend are not configured');
  const mailbox = await createTestAddress(request, 'custom-proxy-', TEST_DOMAIN, WORKER_URL_ENV_OFF);
  const baseUrl = 'https://mail-processing.e2e.invalid/v1';
  const calls: string[] = [];
  try {
    await page.route(/\/api\/(settings$|mails\/(\d+\/)?custom-model(\?|$))/, route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.pathname === '/api/mails/custom-model') {
        expect(Object.fromEntries(url.searchParams)).toEqual({ baseUrl });
        expect(req.postData()).toBeNull();
        calls.push('check');
      } else if (req.method() === 'POST') {
        calls.push(req.postDataJSON().action);
      }
      return route.continue({ headers: {
        ...req.headers(), 'x-test-https': 'true', 'x-test-custom-mail-processing': 'true',
      } });
    });
    await page.route('https://mail-processing.e2e.invalid/**', route => {
      calls.push('direct');
      return route.abort();
    });
    const seeded = await request.post(`${WORKER_URL_ENV_OFF}/__test/seed_mail`, {
      data: { address: mailbox.address, raw: `Subject: ${subject}\r\nContent-Type: text/plain\r\n\r\n${text}` },
    });
    expect(seeded.ok()).toBe(true);
    const form = await openModelForm(page, mailbox.jwt, FRONTEND_URL_ENV_OFF);
    await form.getByLabel('API Base URL').fill(baseUrl);
    await form.getByLabel('Model name').fill('e2e-mail-model');
    await form.getByLabel('API Key').fill('e2e-mail-processing-key');
    await form.getByRole('checkbox', { name: 'Use server-side proxy' }).click();
    await form.getByRole('button', { name: 'Save model' }).click();
    await expect(form.getByRole('status')).toHaveText('Saved in this browser');
    await closeModelDialog(page);
    await page.getByText('Inbox', { exact: true }).click();
    await page.getByText(subject, { exact: true }).first().click();

    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    await expect(page.locator('.mail-processing-summary')).toContainText(`Summary (en): Subject: ${subject}`);
    await page.getByRole('button', { name: 'Translate', exact: true }).click();
    await expect(page.locator('.mail-content > .mail-translation')).toHaveText(`Translation (en): ${text}`);
    expect(calls).toEqual(['check', 'summarize', 'check', 'translate']);
  } finally {
    const deleted = await request.delete(`${WORKER_URL_ENV_OFF}/admin/delete_address/${mailbox.address_id}`);
    expect(deleted.ok()).toBe(true);
  }
});

test('simple mode pauses only automatic refresh while the custom model form is open', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'custom-refresh-');
  const settingsButton = page.getByRole('button', { name: 'Mailbox Settings', exact: true });
  const assistant = page.locator('summary', { hasText: 'Mail AI Assistant' });
  let inboxRequests = 0;
  try {
    await page.route('**/api/settings', route => route.continue({
      headers: { ...route.request().headers(), 'x-test-custom-mail-processing': 'true' },
    }));
    await page.route(url => url.pathname === '/api/mails'
      && url.searchParams.get('limit') === '1' && url.searchParams.get('offset') === '0', route => {
      inboxRequests++;
      return route.continue();
    });
    await page.addInitScript(() => localStorage.setItem('useSimpleIndex', 'true'));
    await page.clock.install();
    const form = await openModelForm(page, mailbox.jwt);
    await expect.poll(() => inboxRequests).toBe(1);
    const modelField = form.getByLabel('Model name');
    await modelField.fill('unsaved model');

    await page.clock.runFor(61_000);
    await expect(modelField).toHaveValue('unsaved model');
    expect(inboxRequests).toBe(1);

    await closeModelDialog(page);
    await page.clock.runFor(61_000);
    await expect.poll(() => inboxRequests).toBe(2);
    await expect(assistant).toHaveCount(0);

    await settingsButton.click();
    await assistant.click();
    await expect(page.getByRole('button', { name: 'Configure model' })).toBeVisible();
    await page.getByRole('button', { name: 'Refresh', exact: true }).click();
    await expect.poll(() => inboxRequests).toBe(3);
    await expect(assistant).toHaveCount(0);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('custom summary uses a real subject without a body, but rejects an empty email', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'custom-subject-');
  const subjectOnly = 'Subject-only update';
  const inputs: string[] = [];
  try {
    await page.route('**/api/settings', route => route.continue({
      headers: { ...route.request().headers(), 'x-test-custom-mail-processing': 'true' },
    }));
    await page.route(provider + '/v1/chat/completions', route => {
      const headers = {
        'access-control-allow-origin': new URL(FRONTEND_URL).origin,
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'authorization, content-type',
      };
      if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      inputs.push(route.request().postDataJSON().messages.at(-1).content);
      return route.fulfill({ headers, json: { choices: [{ finish_reason: 'stop', message: { content: 'Summary from the subject' } }] } });
    });
    for (const subjectHeader of [`Subject: ${subjectOnly}\r\n`, '']) {
      const response = await request.post(`${WORKER_URL}/__test/seed_mail`, {
        data: { address: mailbox.address, raw: `From: sender@example.test\r\n${subjectHeader}Content-Type: text/plain; charset=utf-8\r\n\r\n` },
      });
      expect(response.ok()).toBe(true);
    }

    const form = await openModelForm(page, mailbox.jwt);
    await form.getByLabel('API Base URL').fill(provider + '/v1');
    await form.getByLabel('Model name').fill(model);
    await form.getByLabel('API Key').fill(key);
    await form.getByRole('button', { name: 'Save model' }).click();
    await expect(form.getByRole('status')).toHaveText('Saved in this browser');
    await closeModelDialog(page);
    await page.getByText('Inbox', { exact: true }).click();

    const summarize = page.getByRole('button', { name: 'Summarize', exact: true });
    await page.getByText(subjectOnly, { exact: true }).first().click();
    await summarize.click();
    await expect(page.locator('.mail-processing-summary')).toHaveText('Summary from the subject');
    await page.getByText('No Subject', { exact: true }).first().click();
    await summarize.click();
    await expect(page.getByText('This email has no content to process.', { exact: true })).toBeVisible();
    await expect(page.locator('.mail-processing-summary')).toHaveCount(0);
    expect(inputs).toEqual([subjectOnly]);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('a delayed mailbox settings response cannot replace the current mailbox settings', async ({ page, request }) => {
  const first = await createTestAddress(request, 'stale-settings-');
  const second = await createTestAddress(request, 'current-settings-');
  const previousRequestStarted = Promise.withResolvers<void>();
  const releasePreviousResponse = Promise.withResolvers<void>();
  try {
    await page.goto(`${FRONTEND_URL}/en/?jwt=${first.jwt}`);
    await expect(page.getByText(first.address, { exact: true }).first()).toBeVisible();
    await page.route('**/api/settings', async route => {
      if (route.request().headers().authorization === `Bearer ${first.jwt}`) {
        previousRequestStarted.resolve();
        await releasePreviousResponse.promise;
      }
      await route.continue();
    });
    const previous = page.evaluate(async () => {
      const { api } = await import('/src/api/index.ts');
      await api.getSettings();
    });
    try {
      await previousRequestStarted.promise;
      await page.evaluate(async token => {
        const { useGlobalState } = await import('/src/store/index.ts');
        const { api } = await import('/src/api/index.ts');
        useGlobalState().jwt.value = token;
        await api.getSettings();
      }, second.jwt);
      await expect(page.getByText(second.address, { exact: true }).first()).toBeVisible();
    } finally {
      releasePreviousResponse.resolve();
      await previous;
    }
    await expect(page.getByText(second.address, { exact: true }).first()).toBeVisible();
    await expect(page.getByText(first.address, { exact: true })).toHaveCount(0);
  } finally {
    await Promise.all([deleteAddress(request, first.jwt), deleteAddress(request, second.jwt)]);
  }
});

test('different mailboxes in two tabs keep their drafts and saved profiles separate', async ({ context, page, request }) => {
  const first = await createTestAddress(request, 'custom-first-');
  const second = await createTestAddress(request, 'custom-second-');
  try {
    await context.route('**/api/settings', route => route.continue({
      headers: { ...route.request().headers(), 'x-test-custom-mail-processing': 'true' },
    }));
    await context.addInitScript(() => {
      window.addEventListener('storage', event => {
        // Keep each tab signed into its own mailbox and simulate delayed profile synchronization.
        if (event.key === 'jwt') event.stopImmediatePropagation();
        if (!event.key?.startsWith('mailAiCustomProfile')) return;
        const state = document.documentElement.dataset;
        state.profileUpdateReceived = 'true';
        if (state.holdProfileUpdates) event.stopImmediatePropagation();
      }, true);
    });
    const other = await context.newPage();
    const form = await openModelForm(page, first.jwt);
    const otherForm = await openModelForm(other, second.jwt);
    const firstModel = form.getByLabel('Model name');
    for (const [target, name, secret] of [[form, 'first-model', 'test-key-one'], [otherForm, 'second-model', 'test-key-two']] as const) {
      await target.getByLabel('API Base URL').fill(provider + '/v1');
      await target.getByLabel('Model name').fill(name);
      await target.getByLabel('API Key').fill(secret);
    }
    await other.evaluate(() => { document.documentElement.dataset.holdProfileUpdates = 'true'; });
    await form.getByRole('button', { name: 'Save model' }).click();
    await expect(form.getByRole('status')).toHaveText('Saved in this browser');
    await expect(other.locator('html')).toHaveAttribute('data-profile-update-received', 'true');

    await firstModel.fill('unsaved draft');
    await otherForm.getByRole('button', { name: 'Save model' }).click();
    await expect(otherForm.getByRole('status')).toHaveText('Saved in this browser');
    await expect(page.locator('html')).toHaveAttribute('data-profile-update-received', 'true');
    await expect(firstModel).toHaveValue('unsaved draft');

    const firstReloaded = await openModelForm(page, first.jwt);
    const secondReloaded = await openModelForm(other, second.jwt);
    await expect(firstReloaded.getByLabel('Model name')).toHaveValue('first-model');
    await expect(secondReloaded.getByLabel('Model name')).toHaveValue('second-model');
    await expect(firstReloaded.getByLabel('API Key')).toHaveValue('test-key-one');
    await expect(secondReloaded.getByLabel('API Key')).toHaveValue('test-key-two');
  } finally {
    await Promise.all([deleteAddress(request, first.jwt), deleteAddress(request, second.jwt)]);
  }
});
