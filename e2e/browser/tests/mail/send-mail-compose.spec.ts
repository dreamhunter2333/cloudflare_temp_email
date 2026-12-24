import { test, expect, request as apiRequest, type Page } from '@playwright/test';
import {
  FRONTEND_URL,
  TEST_DOMAIN,
  WORKER_URL,
  createTestAddress,
  deleteAddress,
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

      await page.getByText('HTML', { exact: true }).click();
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

      await page.getByText('HTML', { exact: true }).click();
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
      await page.getByText('HTML', { exact: true }).click();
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
      await page.getByText('Text', { exact: true }).click();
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
      const mailbox = await response.json();
      await requestSendAccess(request, mailbox.jwt);
      return mailbox;
    };
    const original = await create();
    const templates = page.getByRole('button', { name: 'Templates', exact: true });
    try {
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
      await templates.click();
      await expect(page.getByRole('dialog')).toContainText(recreated.address);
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
    const fieldIds = await page.locator('.composer-form .n-grid input').evaluateAll(
      (inputs) => inputs.map((input) => input.id)
    );
    expect(fieldIds.filter((id) => expectedFieldOrder.includes(id))).toEqual(expectedFieldOrder);
    await expectEditorOriginsToAlign(page);

    await page.locator('#admin-send-mail-subject').fill('Admin only');
    await page.getByRole('button', { name: 'Templates', exact: true }).click();
    await page.getByPlaceholder('Template name').fill('Reminder');
    await page.getByRole('button', { name: 'Save template' }).click();
    await expect(page.locator('.template-list')).toContainText('Admin only');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sendMailTemplates:admin')!)))
      .toEqual([{ name: 'Reminder', subject: 'Admin only', contentType: 'text', content: '' }]);
  });
});
