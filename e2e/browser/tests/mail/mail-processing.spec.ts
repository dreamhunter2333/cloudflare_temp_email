import { expect, request as apiRequest, test, type APIRequestContext } from '@playwright/test';
import { createTestAddress, deleteAddress, FRONTEND_URL, seedTestMail, WORKER_URL } from '../../../fixtures/test-helpers';

const mailProcessingUrl = /\/api\/mails\/\d+\/(summarize|translate)$/;

async function seedSinglePart(api: APIRequestContext, address: string, subject: string, type: string, body: string) {
  const response = await api.post(`${WORKER_URL}/__test/seed_mail`, {
    data: { address, raw: `Subject: ${subject}\r\nContent-Type: ${type}; charset=utf-8\r\n\r\n${body}` },
  });
  expect(response.ok()).toBe(true);
}

for (const reader of ['desktop', 'mobile', 'simple']) {
  test(`mail processing runs only on demand in the ${reader} inbox`, async ({ page }) => {
    const api = await apiRequest.newContext();
    const mailbox = await createTestAddress(api, 'mail-processing');
    try {
      let calls = 0;
      const headers = { 'x-test-mail-processing-provider': 'workers-ai' };
      await page.route('**/api/settings', route => route.continue({
        headers: { ...route.request().headers(), ...headers },
      }));
      await page.route(mailProcessingUrl, route => {
        calls++;
        return route.continue({ headers: { ...route.request().headers(), ...headers } });
      });
      await seedSinglePart(api, mailbox.address, 'Delivery update', 'text/plain', 'The package arrived.');
      if (reader !== 'desktop') await page.setViewportSize({ width: reader === 'mobile' ? 320 : 390, height: 844 });
      await page.addInitScript(value => localStorage.setItem('useSimpleIndex', String(value)), reader === 'simple');
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      if (reader === 'mobile') await page.getByText('Delivery update', { exact: true }).click();
      const summarize = page.getByRole('button', { name: 'Summarize', exact: true });
      const translate = page.getByRole('button', { name: 'Translate', exact: true });
      const showOriginal = page.getByRole('button', { name: 'Show original', exact: true });
      const summary = page.locator('.mail-processing-summary');
      const translation = page.locator('.mail-content > .mail-translation');
      const title = page.locator('.mail-item .n-card-header__main, .n-drawer-header__main, h3').filter({ hasText: 'Delivery update' });
      const close = page.getByRole('status').filter({ has: summary }).getByRole('button', { name: 'Dismiss', exact: true });
      await expect(summarize).toBeVisible();
      if (reader !== 'simple') {
        const actions = page.locator('.mail-actions');
        await expect(actions.getByRole('button')).toHaveText([
          'Summarize', 'Translate', 'Reply', 'Forward', 'More', 'Delete',
        ]);
        const [summaryY, translateY, replyY, forwardY] = await actions.getByRole('button').evaluateAll(buttons =>
          buttons.map(button => button.getBoundingClientRect().top));
        expect(translateY).toBe(summaryY);
        if (reader === 'mobile') {
          expect(replyY).toBeGreaterThanOrEqual(summaryY);
          expect(forwardY).toBeGreaterThan(summaryY);
        } else {
          expect(replyY).toBe(summaryY);
          expect(forwardY).toBe(summaryY);
        }
      }
      expect(calls).toBe(0);
      await summarize.click();
      await expect(summary).toContainText('Summary (en): Subject: Delivery update');
      await close.press('Enter');
      await expect(summary).toHaveCount(0);
      await expect(summarize).toBeFocused();
      await translate.click();
      await expect(title).toHaveText('Translation (en): Delivery update');
      if (reader === 'desktop') await expect(page.locator('.mail-summary-subject')).toHaveText('Delivery update');
      await expect(translation).toHaveText('Translation (en): The package arrived.');
      await expect(translation).toHaveAttribute('lang', 'en');
      await expect(page.locator('.mail-content .mail-html, .mail-content .mail-iframe')).toHaveCount(0);
      await showOriginal.click();
      await expect(title).toHaveText('Delivery update');
      await expect(translation).toHaveCount(0);
      await expect(translate).toBeFocused();
      expect(calls).toBe(2);
      await translate.press('Enter');
      await expect(translation).toHaveText('Translation (en): The package arrived.');
      expect(calls).toBe(3);
    } finally {
      await deleteAddress(api, mailbox.jwt);
      await api.dispose();
    }
  });
}

test('can show the original email while a summary request is pending', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'processing-original');
  const releaseSummary = Promise.withResolvers<void>();
  const summaryUrl = /\/api\/mails\/\d+\/summarize$/;
  try {
    await page.route(/\/api\/(settings|mails\/\d+\/(summarize|translate))$/, async route => {
      if (summaryUrl.test(route.request().url())) await releaseSummary.promise;
      await route.continue({ headers: { ...route.request().headers(), 'x-test-mail-processing-provider': 'workers-ai' } });
    });
    await seedSinglePart(api, mailbox.address, 'Delivery update', 'text/plain', 'The package arrived.');
    await page.addInitScript(() => localStorage.setItem('preferShowTextMail', 'true'));
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);

    const translate = page.getByRole('button', { name: 'Translate', exact: true });
    const reader = page.locator('.mail-content');
    await translate.click();
    await expect(reader.locator('.mail-translation')).toHaveText('Translation (en): The package arrived.');

    const summaryRequested = page.waitForRequest(summaryUrl);
    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    await summaryRequested;
    const showOriginal = page.getByRole('button', { name: 'Show original', exact: true });
    await expect(showOriginal).toBeEnabled();
    await showOriginal.press('Enter');
    await expect(page.locator('.mail-item .n-card-header__main')).toHaveText('Delivery update');
    await expect(reader.locator('.mail-text')).toHaveText('The package arrived.');
    await expect(translate).toBeDisabled();

    releaseSummary.resolve();
    await expect(reader.locator('.mail-processing-summary')).toContainText('Summary (en):');
    await expect(reader.locator('.mail-text')).toHaveText('The package arrived.');
  } finally {
    releaseSummary.resolve();
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

test('uses the browser-local translation language without changing the interface or summaries', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'translation-lang');
  try {
    await page.route(/\/api\/(settings|mails\/\d+\/(summarize|translate))$/, route => route.continue({ headers: {
      ...route.request().headers(), 'x-test-mail-processing-provider': 'workers-ai',
    } }));
    await seedSinglePart(api, mailbox.address, 'Delivery update', 'text/plain', 'The package arrived.');
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await page.getByText('Mailbox Settings', { exact: true }).click();
    const assistant = page.locator('summary', { hasText: 'Mail AI Assistant' });
    const language = page.getByLabel('Translation language');
    await expect(assistant).toBeVisible();
    await expect(language).toBeHidden();
    await assistant.press('Enter');
    await expect(language).toBeVisible();
    await expect(page.getByRole('form', { name: 'Custom model' })).toHaveCount(0);
    await language.click();
    await page.getByText('日本語', { exact: true }).click();
    await page.reload();
    await expect(assistant).toBeVisible();
    await expect(language).toBeHidden();
    await assistant.click();
    await expect(page.getByText('日本語', { exact: true })).toBeVisible();
    await page.getByText('Inbox', { exact: true }).click();
    const translation = page.locator('.mail-content > .mail-translation');
    const summary = page.locator('.mail-processing-summary');
    await page.getByRole('button', { name: 'Translate', exact: true }).click();
    await expect(page.getByText('Translation (ja): Delivery update', { exact: true })).toBeVisible();
    await expect(translation).toHaveText('Translation (ja): The package arrived.');
    await expect(translation).toHaveAttribute('lang', 'ja');
    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    await expect(summary).toContainText('Summary (en):');
    await expect(summary).toHaveAttribute('lang', 'en');
    await expect(translation).toBeVisible();
  } finally {
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

for (const iframe of [false, true]) {
  test(`retains HTML styles and the original button in the ${iframe ? 'iframe' : 'shadow DOM'} reader`, async ({ page }) => {
    const api = await apiRequest.newContext();
    const mailbox = await createTestAddress(api, 'processing-links');
    const subject = 'Confirm your update';
    const url = 'https://example.test/confirm?item=12&slot=5';
    const html = '<table style="background-color: #c8e1e7"><tr><td><strong>Your order is ready</strong><br>'
      + '<a style="color: #175e54" href="https://example.test/confirm?item=12&amp;slot=5">Open account</a></td></tr></table>'
      + '<script>not part of the text</script><img src="https://tracker.example.test/pixel">';
    try {
      const headers = { 'x-test-mail-processing-provider': 'workers-ai' };
      await page.route('**/api/settings', route => route.continue({ headers: { ...route.request().headers(), ...headers } }));
      await page.route(mailProcessingUrl, route => {
        const data = route.request().postDataJSON();
        expect(Object.keys(data).sort()).toEqual(['html', 'subject']);
        expect(data.subject).toBe(subject);
        expect(data.html).toContain('<table style="background-color: #c8e1e7">');
        expect(data.html).toContain('href="https://example.test/confirm?item=12&amp;slot=5"');
        expect(data.html).not.toContain('<script>');
        return route.continue({ headers: { ...route.request().headers(), ...headers } });
      });
      await page.addInitScript(useIframe => {
        localStorage.setItem('autoLoadRemoteImages', 'false');
        localStorage.setItem('useIframeShowMail', String(useIframe));
      }, iframe);
      if (iframe) {
        await seedSinglePart(api, mailbox.address, subject, 'text/html', html);
      } else {
        await seedTestMail(api, mailbox.address, { subject, text: 'Open account', html });
      }
      let trackerRequests = 0;
      await page.route('https://tracker.example.test/**', route => {
        trackerRequests++;
        return route.abort();
      });
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      const reader = iframe ? page.frameLocator('.mail-content .mail-iframe') : page.locator('.mail-content .mail-html');
      const button = reader.getByRole('link', { name: 'Open account', exact: true });
      await expect(button).toHaveAttribute('href', url);
      await page.getByRole('button', { name: 'Translate', exact: true }).click();
      const translatedButton = reader.getByRole('link', { name: 'Translation (en): Open account', exact: true });
      await expect(translatedButton).toHaveAttribute('href', url);
      await expect(translatedButton).toHaveCSS('color', 'rgb(23, 94, 84)');
      await expect(reader.locator('table')).toHaveCSS('background-color', 'rgb(200, 225, 231)');
      await expect(reader.locator('strong')).toHaveText('Translation (en): Your order is ready');
      await expect(reader.locator('img')).not.toHaveAttribute('src', 'https://tracker.example.test/pixel');
      expect(trackerRequests).toBe(0);
      if (!iframe) {
        await page.getByRole('button', { name: 'More actions' }).click();
        await page.getByRole('button', { name: 'Fullscreen' }).click();
        await expect(page.locator('.fullscreen-mail-content').getByRole('link', { name: 'Translation (en): Open account' }))
          .toHaveAttribute('href', url);
        await page.getByRole('button', { name: 'close', exact: true }).click();
      }
      await page.getByRole('button', { name: 'Show original', exact: true }).click();
      await expect(button).toHaveAttribute('href', url);
      await expect(reader.locator('strong')).toHaveText('Your order is ready');
    } finally {
      await deleteAddress(api, mailbox.jwt);
      await api.dispose();
    }
  });
}

test('server-side mail processing sends only options and translates the displayed part', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'server-ai');
  try {
    await page.addInitScript(() => {
      const timeouts: number[] = [];
      Object.assign(window, { mailProcessingTimeouts: timeouts });
      const open = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (...args: Parameters<typeof open>) {
        open.apply(this, args);
        if (/\/api\/mails\/\d+\/(summarize|translate)$/.test(String(args[1]))) {
          this.addEventListener('loadend', () => { timeouts.push(this.timeout); }, { once: true });
        }
      };
    });
    const settings = {
      'x-test-mail-processing-provider': 'workers-ai',
      'x-test-mail-processing-read-from-server': 'true',
    };
    const requests: Array<Record<string, unknown>> = [];
    await page.route('**/api/settings', route => route.continue({
      headers: { ...route.request().headers(), ...settings },
    }));
    await page.route(mailProcessingUrl, route => {
      requests.push(route.request().postDataJSON());
      return route.continue({ headers: { ...route.request().headers(), ...settings } });
    });
    const link = 'https://example.test/pickup/cid:tile@example.test';
    const pixel = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    const raw = [
      'Subject: Pickup notice',
      'MIME-Version: 1.0',
      'Content-Type: multipart/related; boundary="related"',
      '', '--related',
      'Content-Type: multipart/alternative; boundary="parts"',
      '', '--parts',
      'Content-Type: text/plain; charset=utf-8',
      '', 'Pick up with code 615894.', '--parts',
      'Content-Type: text/html; charset=utf-8',
      '', `<img src="cid:logo@example.test" alt="Logo"><table><tr><td background="cid:tile@example.test"><a href="${link}">Pick up your package.</a></td></tr></table>`,
      '--parts--', '--related',
      'Content-Type: image/gif',
      'Content-Transfer-Encoding: base64',
      'Content-ID: <logo@example.test>',
      'Content-Disposition: inline; filename="logo.gif"',
      '', pixel, '--related',
      'Content-Type: image/gif',
      'Content-Transfer-Encoding: base64',
      'Content-ID: <tile@example.test>',
      'Content-Disposition: inline; filename="tile.gif"',
      '', pixel,
      '--related--', '',
    ].join('\r\n');
    const seeded = await api.post(`${WORKER_URL}/__test/seed_mail`, {
      data: { address: mailbox.address, raw },
    });
    expect(seeded.ok()).toBe(true);
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    const reader = page.locator('.mail-content');
    const translate = page.getByRole('button', { name: 'Translate', exact: true });
    await expect(reader.getByRole('link', { name: 'Pick up your package.' })).toBeVisible();
    await expect(reader.locator('td')).toHaveAttribute('background', /^blob:/);
    await page.getByRole('button', { name: 'Summarize', exact: true }).click();
    await expect(page.locator('.mail-processing-summary')).toContainText('Pick up with code 615894.');
    await translate.click();
    await expect(reader.getByRole('link', { name: 'Translation (en): Pick up your package.' }))
      .toHaveAttribute('href', link);
    await expect(reader.getByRole('img', { name: 'Logo' })).toHaveAttribute('src', /^blob:/);
    await expect(reader.locator('td')).toHaveAttribute('background', /^blob:/);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('button', { name: 'Show Text Mail', exact: true }).click();
    await translate.click();
    await expect(reader.locator('.mail-translation')).toHaveText('Translation (en): Pick up with code 615894.');
    expect(requests).toEqual([{}, { format: 'html' }, { format: 'text' }]);
    expect(await page.evaluate(() => (window as Window & { mailProcessingTimeouts: number[] }).mailProcessingTimeouts))
      .toEqual([120_000, 120_000, 120_000]);
  } finally {
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

test('translates the displayed part of a multipart email', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'translate-part');
  const plainText = 'Pick up with code 615894.';
  const htmlText = 'Pick up your package.';
  const releaseOldTranslation = Promise.withResolvers<void>();
  try {
    const headers = { 'x-test-mail-processing-provider': 'workers-ai' };
    await page.route(/\/api\/(settings|mails\/\d+\/translate)$/, route => route.continue({
      headers: { ...route.request().headers(), ...headers },
    }));
    await seedTestMail(api, mailbox.address, { subject: 'Pickup notice', text: plainText, html: `<p>${htmlText}</p>` });
    await page.addInitScript(() => localStorage.setItem('preferShowTextMail', 'true'));
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    const reader = page.locator('.mail-content');
    const translate = page.getByRole('button', { name: 'Translate', exact: true });
    await expect(reader.locator('.mail-text')).toHaveText(plainText);
    await translate.click();
    await expect(reader.locator('.mail-translation')).toHaveText(`Translation (en): ${plainText}`);

    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('button', { name: 'Show HTML Mail', exact: true }).click();
    const paragraph = reader.locator('.mail-html p');
    await expect(paragraph).toHaveText(htmlText);
    await translate.click();
    await expect(paragraph).toHaveText(`Translation (en): ${htmlText}`);

    await page.getByRole('button', { name: 'Show original', exact: true }).click();
    await page.route(mailProcessingUrl, async route => {
      await releaseOldTranslation.promise;
      await route.fallback();
    }, { times: 1 });
    const oldRequest = page.waitForRequest(mailProcessingUrl);
    await translate.click();
    await oldRequest;
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('button', { name: 'Show Text Mail', exact: true }).click();
    await expect(reader.locator('.mail-text')).toHaveText(plainText);
    await translate.click();
    await expect(reader.locator('.mail-translation')).toHaveText(`Translation (en): ${plainText}`);

    const oldResponse = page.waitForResponse(mailProcessingUrl);
    releaseOldTranslation.resolve();
    await (await oldResponse).finished();
    await expect(reader.locator('.mail-translation')).toHaveText(`Translation (en): ${plainText}`);
  } finally {
    releaseOldTranslation.resolve();
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

test('restores the original title and body when switching between desktop and mobile readers', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'translate-resize');
  const subject = 'Pickup notice';
  const text = 'Plain pickup details';
  const htmlText = 'HTML pickup details';
  try {
    await page.route(/\/api\/(settings|mails\/\d+\/translate)$/, route => route.continue({
      headers: { ...route.request().headers(), 'x-test-mail-processing-provider': 'workers-ai' },
    }));
    await seedTestMail(api, mailbox.address, { subject, text, html: `<p>${htmlText}</p>` });
    await page.addInitScript(() => localStorage.setItem('preferShowTextMail', 'true'));
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);

    const translate = page.getByRole('button', { name: 'Translate', exact: true });
    const body = page.locator('.mail-content');
    const desktopTitle = page.locator('.mail-item .n-card-header__main');
    const mobileTitle = page.locator('.n-drawer-header__main');
    for (const [currentTitle, nextTitle, width] of [
      [desktopTitle, mobileTitle, 390],
      [mobileTitle, desktopTitle, 1280],
    ] as const) {
      await page.getByRole('button', { name: 'More actions' }).click();
      await page.getByRole('button', { name: 'Show HTML Mail', exact: true }).click();
      await translate.click();
      await expect(currentTitle).toHaveText(`Translation (en): ${subject}`);
      await expect(body.locator('.mail-html p')).toHaveText(`Translation (en): ${htmlText}`);

      await page.setViewportSize({ width, height: 844 });
      await expect(nextTitle).toHaveText(subject);
      await expect(body.locator('.mail-text')).toHaveText(text);
      await expect(translate).toBeVisible();
    }
  } finally {
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

test('translates only the subject when the displayed plain-text body is empty', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'translate-empty-text');
  try {
    await page.route(/\/api\/(settings|mails\/\d+\/translate)$/, route => route.continue({
      headers: { ...route.request().headers(), 'x-test-mail-processing-provider': 'workers-ai' },
    }));
    await seedTestMail(api, mailbox.address, {
      subject: 'Pickup notice', text: '   ', html: '<p>Hidden HTML content</p>',
    });
    await page.addInitScript(() => localStorage.setItem('preferShowTextMail', 'true'));
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await expect(page.locator('.mail-content .mail-text')).toHaveText('');
    const outgoing = page.waitForRequest(mailProcessingUrl);
    await page.getByRole('button', { name: 'Translate', exact: true }).click();
    expect((await outgoing).postDataJSON()).toEqual({ subject: 'Pickup notice', text: '' });
    await expect(page.locator('.mail-item .n-card-header__main')).toHaveText('Translation (en): Pickup notice');
  } finally {
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

test('returning from mailbox settings in the simple reader restores the original subject and body', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'simple-settings');
  try {
    await page.route(/\/api\/(settings|mails\/\d+\/translate)$/, route => route.continue({
      headers: { ...route.request().headers(), 'x-test-mail-processing-provider': 'workers-ai' },
    }));
    await seedTestMail(api, mailbox.address, {
      subject: 'Pickup notice', text: 'Plain pickup details', html: '<p>HTML pickup details</p>',
    });
    await page.addInitScript(() => {
      localStorage.setItem('useSimpleIndex', 'true');
      localStorage.setItem('preferShowTextMail', 'true');
    });
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await page.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('button', { name: 'Show HTML Mail', exact: true }).click();
    await page.getByRole('button', { name: 'Translate', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Translation (en): Pickup notice', exact: true })).toBeVisible();
    await expect(page.locator('.mail-content .mail-html p')).toHaveText('Translation (en): HTML pickup details');

    await page.getByRole('button', { name: 'Mailbox Settings', exact: true }).click();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Pickup notice', exact: true })).toBeVisible();
    await expect(page.locator('.mail-content .mail-text')).toHaveText('Plain pickup details');
    await expect(page.getByRole('button', { name: 'Translate', exact: true })).toBeVisible();
  } finally {
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

test('shows model-generated HTML through the mail reader and can switch back to the original', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'translated-layout');
  try {
    const headers = { 'x-test-mail-processing-provider': 'workers-ai' };
    await page.route(/\/api\/(settings|mails\/\d+\/translate)$/, route => route.continue({
      headers: { ...route.request().headers(), ...headers },
    }));
    await seedSinglePart(api, mailbox.address, 'Account notice', 'text/html',
      '<p>Account notice</p><a href="https://example.test/original">fixture-changed-html</a>');
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await page.getByRole('button', { name: 'Translate', exact: true }).click();
    const reader = page.locator('.mail-content .mail-html');
    const heading = reader.getByRole('heading', { name: 'Translated notice' });
    await expect(heading).toBeVisible();
    expect(await heading.getAttribute('onfocus')).toBeNull();
    await expect(reader.getByRole('link', { name: 'Open account' })).toHaveAttribute('href', 'https://example.test/changed');
    await page.getByRole('button', { name: 'Show original', exact: true }).click();
    await expect(page.locator('.mail-item .n-card-header__main')).toHaveText('Account notice');
    await expect(reader.locator('p').first()).toHaveText('Account notice');
    await expect(reader.locator('a')).toHaveAttribute('href', 'https://example.test/original');
  } finally {
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});

test('a mailbox outside the allowlist can read mail without AI actions or settings', async ({ page }) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'no-site-model');
  try {
    await page.route('**/api/settings', route => route.continue({ headers: {
      ...route.request().headers(), 'x-test-mail-processing-provider': 'workers-ai',
      'x-test-ai-allowlist': JSON.stringify({ enableAllowList: true, allowList: [] }),
    } }));
    await seedTestMail(api, mailbox.address, { subject: 'Package update', text: 'A package arrived.' });
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await expect(page.getByRole('button', { name: 'Reply', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Summarize', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Translate', exact: true })).toHaveCount(0);
    await page.getByText('Mailbox Settings', { exact: true }).click();
    await expect(page.locator('summary', { hasText: 'Mail AI Assistant' })).toHaveCount(0);
  } finally {
    await deleteAddress(api, mailbox.jwt);
    await api.dispose();
  }
});
