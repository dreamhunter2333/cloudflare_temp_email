import { expect, test } from '@playwright/test';
import { FRONTEND_URL, TEST_DOMAIN, deleteAddress } from '../../../fixtures/test-helpers';

test('create an address with a custom subdomain from the UI', async ({ page, request }) => {
  let jwt: string | undefined;

  try {
    await page.goto(`${FRONTEND_URL}/en/`);
    await page.getByRole('button', { name: 'Create Email Address' }).click();

    const name = `subui${Date.now()}`;
    const createForm = page.getByTestId('register-form');
    await createForm.getByTestId('register-address-name').locator('input').fill(name);

    const domainSelect = createForm.getByTestId('register-domain-select').getByRole('combobox');
    await expect(domainSelect.locator('input')).toHaveCount(0);

    const subdomainMode = createForm.getByRole('combobox', { name: 'You can choose a domain from the dropdown list.' });
    await expect(subdomainMode).toHaveText('Normal Domain');
    for (const option of ['Use Random Subdomain', 'Use Custom Subdomain', 'Use Random Subdomain', 'Use Custom Subdomain']) {
      await subdomainMode.click();
      await createForm.getByRole('option', { name: option, exact: true }).click();
      await expect(subdomainMode).toHaveText(option);
    }
    await createForm.getByTestId('custom-subdomain-input').locator('input').fill('team');

    await createForm.getByRole('button', { name: 'Create Email Address' }).click();

    const domain = `team.${TEST_DOMAIN}`;
    const address = `tmp${name}@${domain}`;
    await expect(page.locator('code').getByText(address, { exact: true })).toBeVisible();
    await page.waitForFunction(() => Boolean(localStorage.getItem('jwt')));
    jwt = await page.evaluate(() => localStorage.getItem('jwt') || undefined);
    expect(jwt).toBeTruthy();
  } finally {
    if (jwt) await deleteAddress(request, jwt);
  }
});
