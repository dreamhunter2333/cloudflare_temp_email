import { expect, test } from '@playwright/test';
import { FRONTEND_URL, createTestAddress, deleteAddress, seedTestMail } from '../../../fixtures/test-helpers';

test('a private inbox link opens only with a valid mailbox JWT and explicit opt-in', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'inbox-link-ui');
  const site = { 'x-test-site-passwords': '["site-pass"]' };
  const link = `${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`;
  const prompt = page.getByText('Please enter the correct access password', { exact: true });
  try {
    await seedTestMail(request, mailbox.address, { subject: 'Private inbox test' });
    await page.setExtraHTTPHeaders(site);
    await page.goto(link);
    await expect(prompt).toBeVisible();

    await page.setExtraHTTPHeaders({ ...site, 'x-test-allow-inbox-jwt': 'true' });
    await page.goto(`${FRONTEND_URL}/en/?jwt=invalid`);
    await expect(prompt).toBeVisible();

    await page.goto(link);
    await expect(page.locator('.address-select')).toContainText(mailbox.address);
    await expect(page.getByText('Private inbox test', { exact: true }).first()).toBeVisible();
    await expect(prompt).toBeHidden();
    await expect(page).not.toHaveURL(/jwt=/);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});
