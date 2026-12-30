import { test, expect, request as apiRequest, type Page } from '@playwright/test';
import {
  FRONTEND_URL,
  TEST_DOMAIN,
  WORKER_URL,
  createTestAddress,
  deleteAddress,
  hashPassword,
  requestSendAccess,
} from '../../../fixtures/test-helpers';

const expectEditorOriginsToAlign = async (page: Page) => {
  const editorOriginDelta = await page.locator('.compose-textarea').evaluate((editor) => {
    const textareaElement = editor.querySelector('textarea');
    const placeholder = editor.querySelector('.n-input__placeholder');
    if (!textareaElement) throw new Error('compose textarea element not found');
    if (!placeholder) throw new Error('compose placeholder element not found');
    const textareaBox = textareaElement.getBoundingClientRect();
    const placeholderBox = placeholder.getBoundingClientRect();
    const textareaStyle = getComputedStyle(textareaElement);
    const placeholderStyle = getComputedStyle(placeholder);
    return {
      x: textareaBox.x + parseFloat(textareaStyle.paddingLeft)
        - placeholderBox.x - parseFloat(placeholderStyle.paddingLeft),
      y: textareaBox.y + parseFloat(textareaStyle.paddingTop)
        - placeholderBox.y - parseFloat(placeholderStyle.paddingTop),
    };
  });
  expect(Math.abs(editorOriginDelta.x)).toBeLessThan(1);
  expect(Math.abs(editorOriginDelta.y)).toBeLessThan(1);
};

test.describe('Send mail composer', () => {
  test('edits a draft, changes format, and previews HTML', async ({ page }) => {
    const api = await apiRequest.newContext();
    let jwt: string | undefined;

    try {
      const created = await createTestAddress(api, 'compose-ui');
      jwt = created.jwt;
      await requestSendAccess(api, jwt);

      await page.goto(`${FRONTEND_URL}/en/?jwt=${jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();

      await expect(page.getByRole('heading', { name: 'Compose email', exact: true })).toBeVisible();
      await expect(page.locator('.composer-title')).toContainText(created.address);
      await expect(page.locator('.composer-form')).toBeVisible();

      const expectedFieldOrder = [
        'send-mail-sender-address',
        'send-mail-sender-name',
        'send-mail-recipient-address',
        'send-mail-recipient-name',
      ];
      const fieldIds = await page.locator('.composer-form .n-grid input').evaluateAll(
        (inputs) => inputs.map((input) => input.id)
      );
      expect(fieldIds.filter((id) => expectedFieldOrder.includes(id))).toEqual(expectedFieldOrder);

      const textarea = page.locator('.compose-textarea textarea');
      await expectEditorOriginsToAlign(page);

      const recipient = page.getByRole('textbox', { name: /^Recipient address/ });
      const subject = page.getByRole('textbox', { name: /^Subject/ });
      await recipient.fill('recipient@test.example.com');
      await subject.fill('Composer preview');

      await page.getByRole('radio', { checked: true }).press('ArrowRight');
      await expect(page.getByRole('radio', { name: 'HTML', exact: true })).toBeChecked();
      const htmlContent = [
        '<h1>Preview heading</h1><p>Preview body</p>',
        '<script>alert("xss")</script><img src="x" onerror="alert(1)">',
      ].join('');
      let previewDialogAppeared = false;
      page.on('dialog', async (dialog) => {
        previewDialogAppeared = true;
        await dialog.dismiss();
      });
      await textarea.fill(htmlContent);
      await page.getByRole('button', { name: 'Preview' }).click();

      const preview = page.locator('.compose-preview');
      await expect(preview).toBeVisible();
      await expect(preview).toContainText('Preview heading');
      await expect(preview.locator('script, [onerror]')).toHaveCount(0);
      expect(previewDialogAppeared).toBe(false);

      await page.getByRole('button', { name: 'Edit' }).click();
      await expect(preview).toBeHidden();
      await expect(recipient).toHaveValue('recipient@test.example.com');
      await expect(subject).toHaveValue('Composer preview');
      await expect(textarea).toHaveValue(htmlContent);

      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(`${FRONTEND_URL}/es/?jwt=${jwt}`);
      await page.getByText('Enviar correo', { exact: true }).click();

      await expect(page.getByRole('heading', { name: 'Redactar correo', exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: /^Dirección del destinatario/ })).toBeVisible();
      await expect(page.getByText('Borrador guardado en este navegador', { exact: true })).toBeVisible();

      await page.locator('.editor-controls').getByRole('combobox').click();
      await page.getByRole('option', { name: 'HTML', exact: true }).click();
      const previewButton = page.getByRole('button', { name: 'Vista previa', exact: true });
      await expect(previewButton).toBeVisible();
      const previewBox = await previewButton.boundingBox();
      expect(previewBox).not.toBeNull();
      expect(previewBox!.x + previewBox!.width).toBeLessThanOrEqual(320);
    } finally {
      try {
        if (jwt) await deleteAddress(api, jwt);
      } finally {
        await api.dispose();
      }
    }
  });

  test('reuses a local template without changing the sender or recipient', async ({ page, request }) => {
    const mailbox = await createTestAddress(request, 'compose-template');
    try {
      await requestSendAccess(request, mailbox.jwt);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();

      const button = (name: string) => page.getByRole('button', { name, exact: true });
      const subject = page.locator('#send-mail-subject');
      const body = page.locator('.compose-textarea textarea');
      const recipient = page.locator('#send-mail-recipient-address');
      const senderName = page.locator('#send-mail-sender-name');
      const templateName = page.getByRole('textbox', { name: 'Template name' });
      const html = '<p>Welcome to the team</p>';

      await recipient.fill('original@test.example.com');
      await senderName.fill('First sender');
      await subject.fill('Welcome');
      await page.getByRole('radio', { name: 'HTML', exact: true }).check();
      await body.fill(html);
      await button('Templates').click();
      await templateName.fill('  Onboarding  ');
      await button('Save template').click();
      await expect(page.locator('.template-confirm')).toContainText(mailbox.address);
      await button('Confirm').click();
      await expect(page.getByText('Onboarding', { exact: true })).toBeVisible();
      const key = `sendMailTemplates:mailbox:${mailbox.address_id}`;
      expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key))
        .toEqual([{ name: 'Onboarding', subject: 'Welcome', contentType: 'html', content: html }]);

      await page.reload();
      await page.getByRole('radio', { name: 'Text', exact: true }).check();
      await recipient.fill('new@test.example.com');
      await senderName.fill('Another sender');
      await page.locator('#send-mail-recipient-name').fill('Another recipient');
      await subject.fill('Unfinished');
      await body.fill('Keep this draft');
      await button('Templates').click();
      await button('Use').click();
      await button('Cancel').click();
      await expect(button('Cancel')).toBeHidden();
      await expect(subject).toHaveValue('Unfinished');
      await expect(body).toHaveValue('Keep this draft');

      await button('Use').click();
      await button('Confirm').click();
      await expect(subject).toHaveValue('Welcome');
      await expect(body).toHaveValue(html);
      await expect(recipient).toHaveValue('new@test.example.com');
      await expect(senderName).toHaveValue('Another sender');
      await expect(page.locator('#send-mail-sender-address')).toHaveValue(mailbox.address);
      await expect(page.locator('#send-mail-recipient-name')).toHaveValue('Another recipient');
      await button('Preview').click();
      await expect(page.locator('.compose-preview')).toContainText('Welcome to the team');

      await page.setViewportSize({ width: 320, height: 800 });
      const longSubject = 'Welcome back to the team and thank you for joining us today';
      await subject.fill(longSubject);
      await button('Templates').click();
      await templateName.fill('Onboarding');
      await button('Save template').click();
      await expect(page.locator('.template-confirm')).toContainText(mailbox.address);
      await button('Confirm').click();
      await expect(button('Confirm')).toBeHidden();
      await expect(button('Use')).toHaveCount(1);
      await expect(button('Delete template')).toBeInViewport({ ratio: 1 });
      await button('Use').click();
      await button('Confirm').click();
      await expect(subject).toHaveValue(longSubject);
      await expect(body).toBeVisible();
      await button('Templates').click();
      await button('Delete template').click();
      await button('Confirm').click();
      await expect(button('Use')).toHaveCount(0);
      await expect(body).toHaveValue(html);
    } finally {
      await deleteAddress(request, mailbox.jwt);
    }
  });

  test('a recreated mailbox has its own template list', async ({ page, request }) => {
    const name = `template${Date.now()}`;
    const create = async () => {
      const response = await request.post(`${WORKER_URL}/api/new_address`, { data: { name, domain: TEST_DOMAIN } });
      expect(response.ok()).toBe(true);
      return response.json();
    };
    const original = await create();
    const templates = page.getByRole('button', { name: 'Templates', exact: true });
    try {
      await requestSendAccess(request, original.jwt);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${original.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();
      await page.locator('#send-mail-subject').fill('Original subject');
      await templates.click();
      await page.getByPlaceholder('Template name').fill('Original template');
      await page.getByRole('button', { name: 'Save template' }).click();
      await page.getByRole('button', { name: 'Confirm', exact: true }).click();
      await expect(page.getByText('Original template', { exact: true })).toBeVisible();
    } finally {
      await deleteAddress(request, original.jwt);
    }
    const recreated = await create();
    try {
      expect(recreated.address).toBe(original.address);
      expect(recreated.address_id).not.toBe(original.address_id);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${recreated.jwt}`);
      await expect(page.getByText('The previous mailbox was deleted.', { exact: false })).toBeVisible();
      await page.getByRole('button', { name: 'Request send access' }).click();
      await expect(page.getByRole('button', { name: 'Pending review' })).toBeDisabled();
      await templates.click();
      await expect(page.getByRole('dialog')).toContainText(recreated.address);
      await expect(page.getByRole('dialog')).not.toContainText('Original template');
      await expect(page.getByRole('button', { name: 'Use', exact: true })).toHaveCount(0);
    } finally {
      await deleteAddress(request, recreated.jwt);
    }
  });

  test('keeps the Admin field order and editor placeholder aligned', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'mails');
    });
    await page.goto(`${FRONTEND_URL}/en/admin`);
    await page.getByText('Send Mail', { exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Compose email', exact: true })).toBeVisible();
    const expectedFieldOrder = [
      'admin-send-mail-sender-address',
      'admin-send-mail-sender-name',
      'admin-send-mail-recipient-address',
      'admin-send-mail-recipient-name',
    ];
    const fieldIds = await page.locator('.composer-form .composer-fields input').evaluateAll(
      (inputs) => inputs.map((input) => input.id)
    );
    expect(fieldIds.filter((id) => expectedFieldOrder.includes(id))).toEqual(expectedFieldOrder);
    await expect(page.locator('.compose-textarea textarea')).toBeVisible();

    await page.getByRole('radio', { checked: true }).press('ArrowRight');
    const html = page.getByRole('radio', { name: 'HTML', exact: true });
    await expect(html).toBeChecked();
    await html.press('ArrowLeft');
    await page.locator('#admin-send-mail-subject').fill('Admin only');
    await page.getByRole('button', { name: 'Templates', exact: true }).click();
    await page.getByPlaceholder('Template name').fill('Reminder');
    await page.getByRole('button', { name: 'Save template' }).click();
    await expect(page.locator('.template-list')).toContainText('Admin only');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sendMailTemplates:admin')!)))
      .toEqual([{ name: 'Reminder', subject: 'Admin only', contentType: 'text', content: '' }]);
  });
});

test.describe('Send access for an unlinked mailbox', () => {
  test.use({ extraHTTPHeaders: { 'x-test-bound-send-balance': 'true' } });

  test('only loads send credits when composing and keeps the inbox usable on failure', async ({ page, request }) => {
    const mailbox = await createTestAddress(request, 'quota-ui');
    try {
      await page.addInitScript(id => {
        localStorage.setItem(`sendMailTemplates:mailbox:${id}`, JSON.stringify([
          { name: 'Saved draft', subject: 'Demo', content: '', contentType: 'text' },
        ]));
      }, mailbox.address_id);
      let calls = 0;
      await page.route('**/api/send_balance', route => {
        calls++;
        return route.fulfill({ status: 500, body: 'Quota unavailable' });
      });
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      const compose = page.getByText('Send Mail', { exact: true });
      await expect(compose).toBeVisible();
      expect(calls).toBe(0);
      await compose.click();
      await expect(page.getByText(/Quota unavailable/)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Request send access' })).toHaveCount(0);
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      await button('Templates').click();
      await expect(button('Use')).toHaveCount(0);
      await button('Delete template').click();
      await button('Confirm').click();
      await expect(button('Delete template')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await page.getByText('Inbox', { exact: true }).click();
      await expect(button('Retry loading credits')).toBeHidden();
      await compose.click();
      await expect(button('Retry loading credits')).toBeVisible();
      await page.unroute('**/api/send_balance');
      await button('Retry loading credits').click();
      await expect(button('Log in to claim credits')).toBeVisible();
    } finally {
      await deleteAddress(request, mailbox.jwt);
    }
  });

  test('keeps manual requests available and shows pending review after reload', async ({ page, request }) => {
    const mailbox = await createTestAddress(request, 'pending-ui');
    try {
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();
      const login = page.getByRole('button', { name: 'Log in to claim credits' });
      await expect(login).toBeVisible();
      await page.getByRole('button', { name: 'Request send access' }).click();
      const pending = page.getByRole('button', { name: 'Pending review' });
      await expect(pending).toBeDisabled();
      await page.reload();
      await expect(pending).toBeDisabled();
      await expect(login).toHaveCount(0);
    } finally {
      await deleteAddress(request, mailbox.jwt);
    }
  });

  test('offers login, then linking, and grants the balance once', { lock: 'user-settings' }, async ({ page, request }) => {
    const mailbox = await createTestAddress(request, 'claim-ui');
    const email = `claim-${Date.now()}@${TEST_DOMAIN}`;
    const password = crypto.randomUUID();
    let userId: number | undefined;
    try {
      const created = await request.post(`${WORKER_URL}/admin/users`, {
        data: { email, password: hashPassword(password) },
      });
      expect(created.ok()).toBe(true);
      const users = await request.get(`${WORKER_URL}/admin/users`, {
        params: { query: email, limit: 1, offset: 0 },
      });
      userId = (await users.json()).results[0].id;
      const cleared = await request.post(`${WORKER_URL}/admin/user_roles`, {
        data: { user_id: userId, role_text: null },
      });
      expect(cleared.ok()).toBe(true);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();
      const login = page.getByRole('button', { name: 'Log in to claim credits' });
      const link = page.getByRole('button', { name: 'Link this mailbox' });
      const signIn = async () => {
        await login.click();
        const loginPage = page.getByTestId('user-login-page');
        await expect(loginPage).toBeVisible();
        await loginPage.locator('input').first().fill(email);
        await loginPage.locator('input[type=password]').fill(password);
        await loginPage.locator('input[type=password]').press('Enter');
        await expect(link).toBeVisible();
      };
      await signIn();
      await expect(login).toHaveCount(0);
      await expect(page.locator('.access-copy')).not.toContainText('Log in');
      await expect(page.getByRole('button', { name: 'Request send access' })).toBeVisible();
      const otherTab = await page.context().newPage();
      await otherTab.goto(`${FRONTEND_URL}/open_api/settings`);
      await otherTab.evaluate(() => localStorage.setItem('userJwt', ''));
      await otherTab.close();
      await expect(login).toBeVisible();
      await expect(link).toHaveCount(0);
      await signIn();
      await link.click();
      const balance = page.getByTestId('send-balance-badge');
      await expect(balance).toContainText('· 5');
      await page.reload();
      await expect(balance).toContainText('· 5');
      await expect(link).toHaveCount(0);
    } finally {
      await deleteAddress(request, mailbox.jwt);
      if (userId) await request.delete(`${WORKER_URL}/admin/users/${userId}`);
    }
  });
});
