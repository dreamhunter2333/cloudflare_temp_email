import { test, expect, request as apiRequest, type Page } from '@playwright/test';
import {
  FRONTEND_URL,
  TEST_DOMAIN,
  WORKER_URL,
  createTestAddress,
  deleteAddress,
  requestSendAccess,
  getAddressSender,
  updateAddressSender,
  seedTestMail,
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
      await expect(page.getByText('Onboarding', { exact: true })).toBeVisible();

      // Start a fresh draft and verify the saved template outlives the draft.
      await page.evaluate(() => sessionStorage.removeItem('sendMailModel'));
      await page.reload();
      await expect(body).toHaveValue('');
      await recipient.fill('new@test.example.com');
      await senderName.fill('Another sender');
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
      await button('Preview').click();
      await expect(page.locator('.compose-preview')).toContainText('Welcome to the team');

      await page.setViewportSize({ width: 320, height: 800 });
      const longSubject = 'Welcome back to the team and thank you for joining us today';
      await subject.fill(longSubject);
      await button('Templates').click();
      await templateName.fill('Onboarding');
      await button('Save template').click();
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

  test('preserves an existing sendMailModel draft when upgrading', async ({ page, request }) => {
    const mailbox = await createTestAddress(request, 'draft-upgrade');
    try {
      await requestSendAccess(request, mailbox.jwt);
      const draft = {
        fromName: 'Sender', toName: 'Recipient', toMail: 'recipient@test.example.com',
        subject: 'Unsent before upgrade', contentType: 'html', content: '<p>Keep this draft</p>',
      };
      await page.addInitScript(draft => sessionStorage.setItem('sendMailModel', JSON.stringify(draft)), draft);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();
      await expect(page.locator('#send-mail-subject')).toHaveValue(draft.subject);
      await expect(page.locator('.compose-textarea textarea')).toHaveValue(draft.content);
      await expect(page.locator('#send-mail-recipient-address')).toHaveValue(draft.toMail);
      await page.getByRole('button', { name: 'Templates', exact: true }).click();
      await page.getByPlaceholder('Template name').fill('Preserved');
      await page.getByRole('button', { name: 'Save template' }).click();
      await expect(page.locator('.template-list')).toContainText(draft.subject);
      expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('sendMailModel')!))).toEqual(draft);
    } finally {
      await deleteAddress(request, mailbox.jwt);
    }
  });

  test('starts a reply or forward in its own mailbox before the composer opens', async ({ page, request }) => {
    const first = await createTestAddress(request, 'draft-compose');
    const second = await createTestAddress(request, 'draft-reply');
    try {
      await requestSendAccess(request, first.jwt);
      await requestSendAccess(request, second.jwt);
      await seedTestMail(request, second.address, { subject: 'Draft source', html: '<p>Original message</p>' });
      const subject = page.locator('#send-mail-subject');
      await page.goto(`${FRONTEND_URL}/en/?jwt=${first.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();
      await subject.fill('Unsent in first mailbox');
      for (const action of ['Reply', 'Forward']) {
        await page.getByText('Inbox', { exact: true }).click();
        await page.goto(`${FRONTEND_URL}/en/?jwt=${second.jwt}`);
        await page.getByRole('listitem').getByText('Draft source').click();
        await page.getByRole('button', { name: action, exact: true }).click();
        await expect(subject).toHaveValue(`${action}: Draft source`);
        await expect(page.locator('.compose-textarea textarea')).toHaveValue(/Original message/);
        await page.goto(`${FRONTEND_URL}/en/?jwt=${first.jwt}`);
        await expect(subject).toHaveValue('Unsent in first mailbox');
      }
    } finally {
      await Promise.all([deleteAddress(request, first.jwt), deleteAddress(request, second.jwt)]);
    }
  });

  test('closes templates on credential changes and allows deletion without send access', async ({ page, context, request }) => {
    const first = await createTestAddress(request, 'draft-first');
    const second = await createTestAddress(request, 'draft-second');
    try {
      await requestSendAccess(request, first.jwt);
      await requestSendAccess(request, second.jwt);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${first.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();
      await page.locator('#send-mail-subject').fill('Private draft');
      const button = (name: string) => page.getByRole('button', { name, exact: true });
      await button('Templates').click();
      await page.getByPlaceholder('Template name').fill('Private template');
      await button('Save template').click();
      await expect(page.getByText('Private template', { exact: true })).toBeVisible();

      const otherTab = await context.newPage();
      await otherTab.goto(`${FRONTEND_URL}/en/`);
      const changeMailbox = (jwt: string) => otherTab.evaluate(token => localStorage.setItem('jwt', token), jwt);
      await changeMailbox(second.jwt);
      await expect(page.locator('.template-list')).toBeHidden();
      await expect(button('Templates')).toHaveCount(0);
      await page.reload();
      await expect(page.locator('#send-mail-sender-address')).toHaveValue(second.address);
      await expect(page.locator('#send-mail-subject')).toHaveValue('');
      await button('Templates').click();
      await expect(page.getByText('Enter a subject or message to save a template.')).toBeVisible();
      await expect(button('Use')).toHaveCount(0);

      const sender = await getAddressSender(request, first.address);
      await updateAddressSender(request, { address: first.address, address_id: sender.id, balance: 0, enabled: false });
      await changeMailbox(first.jwt);
      await expect(button('Templates')).toHaveCount(0);
      await page.reload();
      await expect(page.locator('.composer-title')).toContainText(first.address);
      await button('Templates').click();
      await expect(button('Delete template')).toBeVisible();
      await expect(button('Use')).toHaveCount(0);
      await expect(button('Save template')).toHaveCount(0);

      await button('Delete template').click();
      await button('Confirm').click();
      await expect(button('Delete template')).toHaveCount(0);

      await otherTab.evaluate(() => localStorage.removeItem('jwt'));
      await expect(page.locator('.n-modal')).toBeHidden();
      await expect(button('Templates')).toHaveCount(0);
    } finally {
      await Promise.all([deleteAddress(request, first.jwt), deleteAddress(request, second.jwt)]);
    }
  });

  test('a recreated address cannot inherit drafts or templates', async ({ page, request }) => {
    const name = `template${Date.now()}`;
    const create = async () => {
      const response = await request.post(`${WORKER_URL}/api/new_address`, { data: { name, domain: TEST_DOMAIN } });
      expect(response.ok()).toBe(true);
      const mailbox = await response.json();
      await requestSendAccess(request, mailbox.jwt);
      return mailbox;
    };
    const original = await create();
    const subject = page.locator('#send-mail-subject');
    const templates = page.getByRole('button', { name: 'Templates', exact: true });
    try {
      await page.goto(`${FRONTEND_URL}/en/?jwt=${original.jwt}`);
      await page.getByText('Send Mail', { exact: true }).click();
      await subject.fill('Original mailbox draft');
      await templates.click();
      await page.getByPlaceholder('Template name').fill('Original template');
      await page.getByRole('button', { name: 'Save template' }).click();
      await expect(page.getByText('Original template', { exact: true })).toBeVisible();
    } finally {
      await deleteAddress(request, original.jwt);
    }
    const recreated = await create();
    try {
      expect(recreated.address).toBe(original.address);
      expect(recreated.address_id).not.toBe(original.address_id);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${recreated.jwt}`);
      await expect(subject).toHaveValue('');
      await templates.click();
      await expect(page.getByText('Enter a subject or message to save a template.')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Use', exact: true })).toHaveCount(0);
    } finally {
      await deleteAddress(request, recreated.jwt);
    }
  });

  test('requires a fresh confirmation if another tab changes a template', async ({ page, context }) => {
    await context.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'mails');
    });
    const otherTab = await context.newPage();
    const name = (tab: Page) => tab.getByRole('textbox', { name: 'Template name' });
    const save = (tab: Page) => tab.getByRole('button', { name: 'Save template' }).click();
    const confirm = (tab: Page) => tab.getByRole('button', { name: 'Confirm', exact: true });
    const changed = (tab: Page) => tab.getByText('Templates changed in another tab.', { exact: false });
    const prepare = async (tab: Page, subject: string) => {
      await tab.goto(`${FRONTEND_URL}/en/admin`);
      await tab.getByText('Send Mail', { exact: true }).click();
      await tab.locator('#admin-send-mail-subject').fill(subject);
      await tab.getByRole('button', { name: 'Templates', exact: true }).click();
      await name(tab).fill('Reminder');
    };
    await Promise.all([prepare(page, 'First draft'), prepare(otherTab, 'Second draft')]);

    await save(page);
    await expect(page.getByText('Reminder', { exact: true })).toBeVisible();
    await save(otherTab);
    const cancel = otherTab.getByRole('button', { name: 'Cancel', exact: true });
    await cancel.click();
    await expect(cancel).toBeHidden();
    await expect(otherTab.locator('.template-list')).toContainText('First draft');

    // Overwriting with identical content still issues a fresh revision.
    await save(otherTab);
    await expect(confirm(otherTab)).toBeVisible();
    await name(page).fill('Reminder');
    await save(page);
    await confirm(page).click();
    await expect(name(page)).toHaveValue('');
    await confirm(otherTab).click();
    await expect(changed(otherTab)).toBeVisible();
    await expect(otherTab.locator('.template-list')).toContainText('First draft');

    // A deletion confirmed against an older revision must leave the new one intact.
    await expect(confirm(page)).toBeHidden();
    await page.getByRole('button', { name: 'Delete template' }).click();
    await expect(confirm(page)).toBeVisible();
    await expect(confirm(otherTab)).toBeHidden();
    await save(otherTab);
    await confirm(otherTab).click();
    await expect(otherTab.locator('.template-list')).toContainText('Second draft');
    await confirm(page).click();
    await expect(changed(page)).toBeVisible();
    await expect(page.locator('.template-list')).toContainText('Second draft');

    // Independent writes to the same collection must both survive a reload.
    await name(page).fill('First note');
    await name(otherTab).fill('Second note');
    await Promise.all([save(page), save(otherTab)]);
    await expect(name(page)).toHaveValue('');
    await expect(name(otherTab)).toHaveValue('');
    await page.reload();
    await page.getByText('Send Mail', { exact: true }).click();
    await page.getByRole('button', { name: 'Templates', exact: true }).click();
    await expect(page.locator('.template-list .n-list-item')).toHaveCount(3);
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

    await page.route('**/admin/user_roles', route => route.fulfill({ status: 403, body: 'Admin access revoked' }));
    await page.getByRole('button', { name: 'Templates', exact: true }).click();
    await expect(page.getByText(/Admin access revoked/)).toBeVisible();
    await expect(page.locator('.n-modal .template-list')).toHaveCount(0);
    await expect(page.getByText('Enter a subject or message to save a template.')).toHaveCount(0);
  });
});
