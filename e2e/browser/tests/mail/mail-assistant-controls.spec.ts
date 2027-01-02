import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

const address = 'sample@example.invalid';

test.beforeEach(async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({ json: {
    domains: ['example.invalid'], disableUserSystem: true,
  } }));
  await page.route('**/user_api/open_settings', route => route.fulfill({ json: {} }));
  await page.route('**/api/settings', route => route.fulfill({ json: { address, enableCustomMailProcessing: true } }));
  await page.route(/\/api\/mails\?/, route => route.fulfill({ json: { count: 1, results: [{
    id: 1, address, source: 'auth@example.invalid', created_at: '2026-01-01 00:00:00',
    raw: 'From: auth@example.invalid\r\nSubject: Sign in\r\n\r\nYour code is 248613.',
    metadata: JSON.stringify({ ai_extract: { type: 'auth_code', result: '248613' } }),
  }] } }));
});

test('copies the raw code from the list and reader and dismisses only the reader alert', async ({ page }) => {
  const copied: string[] = [];
  await page.exposeFunction('recordCopy', (value: string) => copied.push(value));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: Reflect.get(window, 'recordCopy') } });
  });
  await page.goto(`${FRONTEND_URL}/en/?jwt=code-test`);
  const badge = page.getByRole('button', { name: /Verification Code: 248613/ });
  await badge.click();
  const alert = page.getByRole('alert').filter({ hasText: 'Verification Code' });
  await alert.getByRole('button', { name: 'Copy' }).click();
  await expect.poll(() => copied).toEqual(['248613', '248613']);
  await alert.getByRole('button', { name: 'Dismiss' }).click();
  await expect(alert).toBeHidden();
  await expect(badge).toBeVisible();
});

test('custom model protocols stay readable when switching between dropdown and radio buttons', async ({ page }) => {
  await page.goto(`${FRONTEND_URL}/en/?jwt=settings-test`);
  await page.getByText('Mailbox Settings', { exact: true }).click();
  await page.getByText('Mail AI Assistant', { exact: true }).click();
  await page.getByRole('button', { name: 'Configure model' }).click();
  const dialog = page.getByRole('dialog', { name: 'Custom model' });
  const protocol = dialog.getByRole('combobox', { name: 'Protocol' });
  const names = ['OpenAI Chat Completions', 'OpenAI Responses', 'Claude Messages'];
  for (const width of [320, 375, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const name of names) {
      await protocol.click();
      await dialog.getByRole('option', { name, exact: true }).click();
      const label = protocol.getByText(name, { exact: true });
      await expect(label).toBeVisible();
      expect(await label.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    expect(await dialog.getByRole('form').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(dialog.getByRole('radio', { name: 'Claude Messages' })).toBeChecked();
  await expect(dialog.getByRole('radio')).toHaveCount(3);
});

test('searches translation languages and keeps the model draft on backdrop clicks', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${FRONTEND_URL}/en/?jwt=settings-test`);
  await page.getByText('Mailbox Settings', { exact: true }).click();
  await page.getByText('Mail AI Assistant', { exact: true }).click();
  const language = page.getByRole('combobox', { name: 'Translation language' });
  await language.click();
  await page.keyboard.type('fran');
  await expect(page.getByRole('option')).toHaveText('Français');
  await page.keyboard.press('Enter');
  await expect(language).toHaveText('Français');
  const configure = page.getByRole('button', { name: 'Configure model' });
  await language.click();
  await page.keyboard.press('Tab');
  await expect(configure).toBeFocused();
  await language.click();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByText('Mail AI Assistant', { exact: true })).toBeFocused();
  await expect(language).toHaveText('Français');
  await configure.click();
  const dialog = page.getByRole('dialog', { name: 'Custom model' });
  await expect(dialog.getByRole('checkbox', { name: 'Use server-side proxy' }))
    .toHaveAccessibleDescription(/public HTTPS model endpoint/);
  const url = dialog.getByLabel('API Base URL');
  await url.fill('https://ai.example.invalid/v1');
  await dialog.click({ position: { x: 3, y: 3 } });
  await expect(url).toHaveValue('https://ai.example.invalid/v1');
  const key = dialog.getByLabel('API Key');
  await key.fill('test-key');
  await dialog.getByRole('button', { name: 'Show password' }).click();
  await expect(key).toHaveAttribute('type', 'text');
  await url.fill('https://other.example.invalid/v1');
  await expect(key).toHaveValue('');
  await dialog.getByLabel('Model name').fill('example-model');
  await key.fill('new-test-key');
  await dialog.getByRole('button', { name: 'Save model' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Saved in this browser');
  await dialog.getByRole('button', { name: 'Remove model' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Model removed');
  await expect(key).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(configure).toBeFocused();
});
