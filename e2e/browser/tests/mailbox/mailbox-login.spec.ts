import { expect, test, type Page } from '@playwright/test';
import { sign, verify } from 'hono/jwt';

import { FRONTEND_URL, WORKER_URL, createTestAddress, deleteAddress, hashPassword } from '../../../fixtures/test-helpers';

async function openPasswordOnlyMailbox(page: Page, token: string) {
  // Load the Worker settings before the selector reads the local credential cache.
  await page.route('**/api/settings', async route => {
    await page.waitForFunction(async () => {
      const storeModule = '/src/store/index.ts';
      const { useGlobalState } = await import(storeModule);
      return useGlobalState().openSettings.value.addressPasswordLoginOnly;
    });
    await route.continue();
  }, { times: 1 });
  await page.goto(`${FRONTEND_URL}/en/?jwt=${token}`);
}

test('an expired account does not interrupt anonymous mailbox creation or Send Mail', async ({ page, request }) => {
  const expired = await sign({ user_id: 1, exp: Math.floor(Date.now() / 1000) - 60 }, 'e2e-test-secret-key', 'HS256');
  await page.addInitScript(token => localStorage.setItem('userJwt', token), expired);
  const settings = page.waitForResponse('**/user_api/settings');
  await page.goto(`${FRONTEND_URL}/en/`);
  expect((await settings).status()).toBe(401);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('userJwt'))).toBeFalsy();
  const retries: string[] = [];
  page.on('request', req => {
    if (req.headers()['x-user-token'] === expired) retries.push(new URL(req.url()).pathname);
  });

  await page.getByRole('button', { name: 'Create Email Address', exact: true }).click();
  const form = page.getByTestId('register-form');
  await form.getByTestId('register-address-name').locator('input').fill(`expireduser${Date.now()}`);
  const created = page.waitForResponse('**/api/new_address');
  await form.getByRole('button', { name: 'Create Email Address', exact: true }).click();
  const mailbox = await (await created).json();
  try {
    await expect(page.getByTestId('address-credential-address')).toHaveText(mailbox.address);
    await page.keyboard.press('Escape');
    const balance = page.waitForResponse('**/api/send_balance');
    await page.getByText('Send Mail', { exact: true }).click();
    expect((await balance).status()).toBe(200);
    await expect(page.locator('.composer-title')).toContainText(mailbox.address);
    expect(await page.evaluate(() => localStorage.getItem('jwt'))).toBe(mailbox.jwt);
    expect(retries).toEqual([]);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('mobile mailbox shows both empty folders and the full settings tab', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'mobile');
  try {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await expect(page.getByText('Your inbox is empty', { exact: true })).toBeVisible();
    const tabs = page.locator('.n-tabs-tab');
    await expect(tabs.getByText('Inbox', { exact: true })).toBeInViewport({ ratio: 1 });
    await expect(tabs.getByText('Mailbox Settings', { exact: true })).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(tabs.getByText('Mailbox Settings', { exact: true })).toBeInViewport({ ratio: 1 });
    await tabs.getByText('Sent', { exact: true }).click();
    await expect(page.getByText('No sent emails', { exact: true })).toBeVisible();
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('auto reply shows a placeholder until the mailbox settings load', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'reply');
  try {
    const placeholder = page.locator('[aria-busy="true"]');
    await page.route('**/api/auto_reply', async route => {
      await expect(placeholder).toBeVisible();
      await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeHidden();
      await route.fulfill({ json: { enabled: true, subject: 'Out of office' } });
    }, { times: 1 });
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await page.locator('.n-tabs-tab').getByText('Auto Reply', { exact: true }).click();
    await expect(page.getByLabel('Subject', { exact: true })).toHaveValue('Out of office');
    await expect(placeholder).toBeHidden();
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('deleting a mailbox removes only its cached address even when IDs match', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'deleted');
  const other = await sign({ address: 'kept@test.example.com', address_id: mailbox.address_id }, 'e2e-test-secret-key', 'HS256');
  await page.addInitScript(cache => {
    if (!localStorage.getItem('LocalAddressCache')) {
      localStorage.setItem('LocalAddressCache', JSON.stringify(cache));
    }
  }, [mailbox.jwt, other]);
  await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
  await page.locator('.n-tabs-tab').getByText('Mailbox Settings', { exact: true }).click();
  await page.getByRole('button', { name: 'Delete Mailbox', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete Mailbox', exact: true }).click();
  await expect(page.getByTestId('login-form')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('LocalAddressCache') || '[]'))).toEqual([other]);
});

test('mailbox deletion requires fresh confirmation after another tab switches mailboxes', async ({ page, request }) => {
  const first = await createTestAddress(request, 'first');
  const second = await createTestAddress(request, 'second');
  try {
    await page.goto(`${FRONTEND_URL}/en/?jwt=${first.jwt}`);
    await page.locator('.n-tabs-tab').getByText('Mailbox Settings', { exact: true }).click();
    await page.getByRole('button', { name: 'Delete Mailbox', exact: true }).click();

    const other = await page.context().newPage();
    await other.goto(`${FRONTEND_URL}/en/?jwt=${second.jwt}`);
    await expect(other.locator('.address-select')).toContainText(second.address);
    const deletions: string[] = [];
    await page.route('**/api/delete_address', route => {
      deletions.push(route.request().method());
      return route.fulfill({ status: 409 });
    });
    await page.getByRole('dialog').getByRole('button', { name: 'Delete Mailbox', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    expect(deletions).toEqual([]);
    await expect(page.locator('.address-select')).toContainText(second.address);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('LocalAddressCache') || '[]')))
      .toEqual([first.jwt, second.jwt]);
  } finally {
    await deleteAddress(request, first.jwt);
    await deleteAddress(request, second.jwt);
  }
});

for (const mode of ['default', 'password-only', 'password-disabled']) {
  test(`mailbox creation and password controls: ${mode}`, async ({ page, request }, testInfo) => {
    const headers = mode === 'default' ? {} : { 'x-test-address-password-mode': mode };
    const passwordOnly = mode === 'password-only';
    let jwt = '';
    try {
      await page.setExtraHTTPHeaders(headers);
      await page.goto(`${FRONTEND_URL}/en/`);
      await page.getByRole('button', { name: 'Create Email Address', exact: true }).click();
      const form = page.getByTestId('register-form');
      await form.getByTestId('register-address-name').locator('input').fill(`passwordui${Date.now()}`);
      const createdResponse = page.waitForResponse(response => new URL(response.url()).pathname === '/api/new_address');
      await form.getByRole('button', { name: 'Create Email Address', exact: true }).click();
      const created = await createdResponse;
      expect(created.ok()).toBe(true);
      const mailbox = await created.json();
      jwt = mailbox.jwt;
      const modal = page.getByRole('dialog');
      await expect(modal.getByTestId('address-credential-address')).toHaveText(mailbox.address);
      if (mode === 'password-disabled') {
        await expect(modal.getByTestId('address-credential-password')).toHaveCount(0);
      } else {
        expect(mailbox.password).toEqual(expect.any(String));
        expect(mailbox.password).not.toBe('');
        await expect(modal.getByTestId('address-credential-password')).toHaveText(mailbox.password);
      }
      await expect(modal.getByTestId('address-credential-jwt')).toHaveText(jwt);
      await expect(modal.locator('.credential-collapse')).toHaveCount(1);
      const expiry = modal.getByTestId('address-token-expires-at');
      if (passwordOnly) {
        const payload = await verify(jwt, 'e2e-test-secret-key', 'HS256');
        await expect(modal.getByRole('heading', { name: 'Session Token', exact: true })).toBeVisible();
        await expect(expiry).toHaveAttribute('datetime', new Date(Number(payload.exp) * 1000).toISOString());
        await expect(expiry).toHaveText(/\d/);
        await expect(modal.getByText('This token expires at the time shown above.', { exact: false })).toBeVisible();
        await testInfo.attach('Session token expiry', {
          body: await page.screenshot({
            animations: 'disabled', mask: [modal.getByTestId('address-credential-jwt'), modal.getByTestId('address-credential-password')],
          }), contentType: 'image/png',
        });
      } else {
        await expect(expiry).toHaveCount(0);
      }
      await page.keyboard.press('Escape');
      await page.locator('.n-tabs-tab').getByText('Mailbox Settings', { exact: true }).click();
      const showToken = page.getByRole('button', {
        name: passwordOnly ? 'View Session Token' : 'Credentials & Connection Methods', exact: true,
      });
      await expect(showToken).toBeVisible();
      if (passwordOnly) {
        await showToken.click();
        await expect(modal.getByTestId('address-credential-jwt')).toHaveText(jwt);
        await expect(expiry).toBeVisible();
        await page.keyboard.press('Escape');
      }
      const changePassword = page.getByRole('button', { name: 'Change Mailbox Password', exact: true });
      if (mode === 'password-disabled') {
        await expect(changePassword).toHaveCount(0);
        return;
      }
      await expect(changePassword).toBeVisible();
      if (!passwordOnly) return;
      await changePassword.click();
      const passwordDialog = page.getByRole('dialog', { name: 'Change Mailbox Password', exact: true });
      const password = 'updated-mailbox-ui-password';
      await passwordDialog.locator('input[type="password"]').nth(0).fill(password);
      await passwordDialog.locator('input[type="password"]').nth(1).fill(password);
      const changedResponse = page.waitForResponse(response => new URL(response.url()).pathname === '/api/address_change_password');
      await passwordDialog.getByRole('button', { name: 'Change Mailbox Password', exact: true }).click();
      expect((await changedResponse).ok()).toBe(true);
      const login = await request.post(`${WORKER_URL}/api/address_login`, {
        headers, data: { email: mailbox.address, password: hashPassword(password) },
      });
      expect(login.ok()).toBe(true);
      const legacyToken = await sign({ address: mailbox.address, address_id: mailbox.address_id }, 'e2e-test-secret-key', 'HS256');
      await openPasswordOnlyMailbox(page, legacyToken);
      await expect(page.locator('.address-select')).toContainText(mailbox.address);
      await page.locator('.address-select').click();
      await expect(page.locator('.n-base-select-menu:visible')).not.toContainText('Credential Login');
      await page.keyboard.press('Escape');
      await page.evaluate(() => localStorage.setItem('useSimpleIndex', 'true'));
      await page.goto(`${FRONTEND_URL}/en/?jwt=${jwt}`);
      await page.getByRole('button', { name: 'Mailbox Settings', exact: true }).click();
      await page.getByRole('button', { name: 'View Session Token', exact: true }).click();
      await expect(modal.getByTestId('address-credential-jwt')).toHaveText(jwt);
      const payload = await verify(jwt, 'e2e-test-secret-key', 'HS256');
      await expect(expiry).toHaveAttribute('datetime', new Date(Number(payload.exp) * 1000).toISOString());
      await expect(modal.getByRole('heading', { name: 'Session Token', exact: true })).toBeVisible();
    } finally {
      if (jwt) await deleteAddress(request, jwt);
    }
  });
}

test('mailbox creation requires a fresh Turnstile token after a failed attempt', async ({ page, request }) => {
  await page.route('**/open_api/settings', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...await response.json(), cfTurnstileSiteKey: 'test' } });
  });
  await page.route('https://challenges.cloudflare.com/turnstile/**', route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      let renders = 0;
      window.turnstile = {
        render(selector, { callback }) {
          const token = 'token-' + ++renders;
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = 'Verify (test)';
          button.onclick = () => { button.disabled = true; callback(token); };
          document.querySelector(selector).append(button);
          return selector;
        },
        remove(selector) { document.querySelector(selector).replaceChildren(); }
      };
    `,
  }));
  await page.route('**/api/new_address', route => route.fulfill({ status: 400, body: 'Address unavailable' }), { times: 1 });
  await page.goto(`${FRONTEND_URL}/en/`);
  const create = page.getByRole('button', { name: 'Create Email Address', exact: true });
  await create.click();
  const form = page.getByTestId('register-form');
  const name = `retry${Date.now()}`;
  const input = form.getByTestId('register-address-name').locator('input');
  await input.fill(name);
  await form.getByTestId('register-domain-select').getByRole('combobox').click();
  await page.getByText('manual.example.com', { exact: true }).click();
  const verify = page.getByRole('button', { name: 'Verify (test)' });
  await expect(create).toBeDisabled();
  await verify.click();
  await expect(create).toBeEnabled();
  await form.getByRole('button', { name: 'Refresh', exact: true }).click();
  await expect(create).toBeDisabled();
  await verify.click();
  const first = page.waitForRequest('**/api/new_address');
  await create.click();
  expect((await first).postDataJSON().cf_token).toBe('token-2');
  await expect(page.getByText(/Address unavailable/)).toBeVisible();
  await expect(create).toBeDisabled();
  await expect(input).toHaveValue(name);
  await expect(form.getByTestId('register-domain-select').getByRole('combobox')).toContainText('manual.example.com');
  await verify.click();
  await expect(create).toBeEnabled();
  const retry = page.waitForResponse('**/api/new_address');
  await create.click();
  const response = await retry;
  expect(response.ok()).toBeTruthy();
  const { jwt } = await response.json();
  try {
    expect(response.request().postDataJSON()).toMatchObject({ name, domain: 'manual.example.com', cf_token: 'token-3' });
  } finally {
    await deleteAddress(request, jwt);
  }
});

test('renewal updates the current JWT; expired cached sessions require login', async ({ page, request }, testInfo) => {
  const mailbox = await createTestAddress(request, 'cached-login');
  const other = await createTestAddress(request, 'cached-other');
  const now = Math.floor(Date.now() / 1000);
  const passwordToken = await sign({
    address: mailbox.address, address_id: mailbox.address_id, type: 'address_password_login',
    iat: now - 24 * 86400, exp: now + 6 * 86400,
  }, 'e2e-test-secret-key', 'HS256');
  const expiredPasswordToken = await sign({
    address: mailbox.address, address_id: mailbox.address_id, type: 'address_password_login',
    iat: now - 31 * 86400, exp: now - 86400,
  }, 'e2e-test-secret-key', 'HS256');
  const readCache = () => page.evaluate(() => JSON.parse(localStorage.getItem('LocalAddressCache') || '[]'));
  try {
    const password = 'cached-mailbox-password';
    const changed = await request.post(`${WORKER_URL}/api/address_change_password`, {
      headers: { Authorization: `Bearer ${mailbox.jwt}` }, data: { new_password: hashPassword(password) },
    });
    expect(changed.ok()).toBe(true);
    await page.addInitScript(cache => {
      if (localStorage.getItem('LocalAddressCache') === null) {
        localStorage.setItem('LocalAddressCache', JSON.stringify(cache));
      }
    }, [mailbox.jwt, passwordToken, other.jwt, expiredPasswordToken]);
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await expect(page.locator('.address-select')).toContainText(mailbox.address);
    await expect.poll(readCache).toEqual([
      mailbox.jwt, passwordToken, other.jwt,
      expiredPasswordToken,
    ]);

    const settingsTokens: string[] = [];
    page.on('request', request => {
      if (new URL(request.url()).pathname === '/api/settings') {
        settingsTokens.push(request.headers().authorization);
      }
    });
    await page.locator('.address-select').click();
    const passwordOptions = page.locator('.n-base-select-menu:visible .n-base-select-option')
      .filter({ hasText: mailbox.address })
      .filter({ has: page.locator('.n-tag').getByText('Password Login', { exact: true }) });
    await passwordOptions.first().click();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('jwt'))).not.toBe(passwordToken);
    await expect.poll(readCache).toEqual([
      mailbox.jwt, passwordToken, other.jwt, expiredPasswordToken, expect.any(String),
    ]);
    const renewedToken = await page.evaluate(() => localStorage.getItem('jwt'));
    expect(renewedToken).not.toBe(mailbox.jwt);
    expect((await readCache())[4]).toBe(renewedToken);
    const settings = await request.get(`${WORKER_URL}/api/settings`, {
      headers: { Authorization: `Bearer ${renewedToken}` },
    });
    expect(settings.ok()).toBe(true);
    expect(await settings.json()).toMatchObject({ address: mailbox.address });
    const renewedPayload = await verify(renewedToken, 'e2e-test-secret-key', 'HS256');
    expect(Number(renewedPayload.exp) - Number(renewedPayload.iat)).toBe(30 * 86400);

    await page.locator('.address-manage').click();
    const rows = page.getByRole('dialog').locator('.n-data-table-tbody .n-data-table-tr');
    await expect(rows).toHaveCount(5);
    await expect(page.getByRole('dialog').getByRole('columnheader', { name: 'Login Method', exact: true })).toBeVisible();
    await expect(rows.nth(0).getByRole('cell').nth(0)).toHaveText(mailbox.address);
    await expect(rows.nth(0).getByRole('cell').nth(1)).toHaveText('Credential Login');
    await expect(rows.nth(1).getByRole('cell').nth(0)).toHaveText(mailbox.address);
    await expect(rows.nth(1).getByRole('cell').nth(1)).toHaveText('Password Login');
    await expect(rows.nth(2).getByRole('cell').nth(0)).toHaveText(other.address);
    await expect(rows.nth(2).getByRole('cell').nth(1)).toHaveText('Credential Login');
    expect(settingsTokens).toEqual([`Bearer ${passwordToken}`]);
    await testInfo.attach('Mailbox cache login methods', {
      body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png',
    });
    await page.keyboard.press('Escape');
    await page.locator('.address-select').click();
    const options = page.locator('.n-base-select-menu:visible');
    await expect(options).toContainText('Credential Login');
    await expect(options).toContainText('Password Login');
    await expect(options.locator('.n-tag').filter({ hasText: 'Password Login' }).first()).toBeInViewport({ ratio: 1 });
    await testInfo.attach('Mailbox selector login-method tags', {
      body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png',
    });
    await options.locator('.n-base-select-option').filter({ hasText: other.address }).click();
    await expect.poll(readCache).toEqual([
      mailbox.jwt, passwordToken, other.jwt, expiredPasswordToken, renewedToken,
    ]);

    await page.locator('.address-select').click();
    const expiredSettings = page.waitForResponse(response =>
      new URL(response.url()).pathname === '/api/settings'
      && response.request().headers().authorization === `Bearer ${expiredPasswordToken}`);
    await passwordOptions.nth(1).click();
    expect((await expiredSettings).status()).toBe(401);
    await expect(page.getByText('Mail address credential is invalid or account not exist, it may be network connection issue, please try again later.', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('jwt'))).toBe(expiredPasswordToken);
    expect(await readCache()).toEqual([mailbox.jwt, passwordToken, other.jwt, expiredPasswordToken, renewedToken]);
    const form = page.getByTestId('login-form');
    await form.locator('input').first().fill(mailbox.address);
    await form.locator('input[type="password"]').fill(password);
    await form.getByRole('button', { name: 'Log In to Mailbox', exact: true }).click();
    await expect(page.locator('.address-select')).toContainText(mailbox.address);
    expect(await readCache()).toContain(expiredPasswordToken);

    const historicalCache = await readCache();
    await page.setExtraHTTPHeaders({ 'x-test-address-password-mode': 'password-only' });
    await openPasswordOnlyMailbox(page, renewedToken);
    await expect(page.locator('.address-select')).toContainText(mailbox.address);
    await expect(page.locator('.address-select .n-tag')).toHaveCount(0);
    await page.locator('.address-select').click();
    const passwordOnlyOptions = page.locator('.n-base-select-menu:visible');
    await expect(passwordOnlyOptions.locator('.n-base-select-option')).toHaveCount(historicalCache.length - 2);
    await expect(passwordOnlyOptions.locator('.n-tag')).toHaveCount(0);
    await expect(passwordOnlyOptions).not.toContainText('Credential Login');
    await page.keyboard.press('Escape');
    await page.locator('.address-manage').click();
    await expect(rows).toHaveCount(historicalCache.length);
    const legacyRows = rows.filter({ hasText: 'Credential Login' });
    await expect(legacyRows).toHaveCount(2);
    await expect(legacyRows.getByRole('button', { name: 'Change Mail Address', exact: true })).toHaveCount(0);
    await expect(rows.filter({ hasText: 'Password Login' }).first()).toContainText(mailbox.address);
    await testInfo.attach('Password-only mailbox cache', {
      body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png',
    });
    expect(await readCache()).toEqual(historicalCache);
    await legacyRows.filter({ hasText: other.address }).getByRole('button', { name: 'Unbind Mail Address credential', exact: true }).click();
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect.poll(readCache).toEqual(historicalCache.filter(token => token !== other.jwt));
    await page.keyboard.press('Escape');
    await page.evaluate(() => localStorage.setItem('jwt', ''));
    await page.reload();
    await expect(page.getByRole('button', { name: 'Credential Login', exact: true })).toHaveCount(0);
    await expect(page.locator('input[type="password"]')).toBeVisible();

  } finally {
    await deleteAddress(request, mailbox.jwt);
    await deleteAddress(request, other.jwt);
  }
});

test('login method hints hide when either token type is alone', async ({ page, request }, testInfo) => {
  const mailbox = await createTestAddress(request, 'method-visibility');
  const now = Math.floor(Date.now() / 1000);
  const passwordToken = await sign({
    address: mailbox.address, address_id: mailbox.address_id, type: 'address_password_login',
    iat: now, exp: now + 30 * 86400,
  }, 'e2e-test-secret-key', 'HS256');
  try {
    await page.goto(`${FRONTEND_URL}/en/`);
    await page.evaluate(({ credential, password }) => {
      localStorage.setItem('jwt', password);
      localStorage.setItem('LocalAddressCache', JSON.stringify([credential, password]));
    }, { credential: mailbox.jwt, password: passwordToken });
    await page.reload();
    await expect(page.locator('.address-select')).toContainText('Password Login');
    await page.locator('.address-select').click();
    const options = page.locator('.n-base-select-menu:visible');
    await expect(options.locator('.n-tag')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await page.locator('.address-manage').click();
    const modal = page.getByRole('dialog');
    const methodColumn = modal.getByRole('columnheader', { name: 'Login Method', exact: true });
    await expect(methodColumn).toBeVisible();
    await modal.locator('.n-data-table-tr').filter({ hasText: 'Credential Login' })
      .getByRole('button', { name: 'Unbind Mail Address credential', exact: true }).click();
    await page.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect(methodColumn).toHaveCount(0);
    await testInfo.attach('Single token type hides the login method column', {
      body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png',
    });
    await page.keyboard.press('Escape');
    await expect(page.locator('.address-select .n-tag')).toHaveCount(0);
    await page.locator('.address-select').click();
    await expect(options.locator('.n-base-select-option')).toHaveCount(1);
    await expect(options.locator('.n-tag')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.evaluate(token => {
      localStorage.setItem('jwt', token);
      localStorage.setItem('LocalAddressCache', JSON.stringify([token]));
    }, mailbox.jwt);
    await page.reload();
    await expect(page.locator('.address-select')).toContainText(mailbox.address);
    await expect(page.locator('.address-select .n-tag')).toHaveCount(0);
    await page.locator('.address-select').click();
    await expect(options.locator('.n-tag')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.locator('.address-manage').click();
    await expect(methodColumn).toHaveCount(0);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

test('failed mailbox settings preserve the current token and historical cache', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'cached-failure');
  const cache = JSON.stringify([
    mailbox.jwt,
    'saved-password-token',
  ]);
  try {
    await page.addInitScript(({ token, cache }) => {
      localStorage.setItem('jwt', token);
      localStorage.setItem('LocalAddressCache', cache);
    }, { token: mailbox.jwt, cache });
    await page.route('**/api/settings', route => route.fulfill({ status: 503, body: 'Settings temporarily unavailable' }));
    const failedSettings = page.waitForResponse(response => new URL(response.url()).pathname === '/api/settings');
    await page.goto(`${FRONTEND_URL}/en/`);
    expect((await failedSettings).status()).toBe(503);
    await expect(page.getByText('Mail address credential is invalid or account not exist, it may be network connection issue, please try again later.', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => ({
      token: localStorage.getItem('jwt'),
      cache: localStorage.getItem('LocalAddressCache'),
    }))).toEqual({ token: mailbox.jwt, cache });
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});

for (const sessionChange of ['cleared', 'changed']) {
  test(`pending renewal preserves a ${sessionChange} active session`, async ({ page, request }) => {
    const mailbox = await createTestAddress(request, 'pending-renewal');
    const other = await createTestAddress(request, 'new-session');
    const now = Math.floor(Date.now() / 1000);
    const token = await sign({
      address: mailbox.address, address_id: mailbox.address_id, type: 'address_password_login',
      iat: now - 24 * 86400, exp: now + 6 * 86400,
    }, 'e2e-test-secret-key', 'HS256');
    let releaseSettings: () => void;
    const pendingSettings = new Promise<void>(resolve => { releaseSettings = resolve; });
    try {
      await page.route('**/api/settings', async route => {
        const response = await route.fetch();
        await pendingSettings;
        await route.fulfill({ response });
      });
      const settingsRequest = page.waitForRequest(request =>
        new URL(request.url()).pathname === '/api/settings'
        && request.headers().authorization === `Bearer ${token}`);
      await page.goto(`${FRONTEND_URL}/en/?jwt=${token}`);
      await settingsRequest;
      const nextToken = sessionChange === 'cleared' ? '' : other.jwt;
      await page.evaluate(nextToken => {
        const oldValue = localStorage.getItem('jwt');
        localStorage.setItem('jwt', nextToken);
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'jwt', oldValue, newValue: nextToken, storageArea: localStorage,
        }));
      }, nextToken);
      releaseSettings();
      if (sessionChange === 'cleared') {
        await expect(page.getByRole('button', { name: 'Log In to Mailbox', exact: true })).toBeVisible();
        await expect(page.locator('.address-select')).toHaveCount(0);
      } else {
        await expect(page.locator('.address-select')).toContainText(other.address);
      }
      expect(await page.evaluate(() => localStorage.getItem('jwt'))).toBe(nextToken);
    } finally {
      releaseSettings();
      await deleteAddress(request, mailbox.jwt);
      await deleteAddress(request, other.jwt);
    }
  });
}

test('the original local mailbox list saves the current token when settings fail', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'cached-current');
  const other = await createTestAddress(request, 'uncached-current');
  const cache = JSON.stringify([mailbox.jwt]);
  try {
    await page.goto(`${FRONTEND_URL}/en/?jwt=${mailbox.jwt}`);
    await expect(page.locator('.address-select')).toContainText(mailbox.address);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('LocalAddressCache'))).toBe(cache);
    await page.route('**/api/settings', route => route.fulfill({ status: 503, body: 'Settings temporarily unavailable' }));
    await page.locator('.address-manage').click();
    const modal = page.getByRole('dialog');
    await modal.getByText('Create or Bind', { exact: true }).click();
    await modal.getByRole('button', { name: 'Credential Login', exact: true }).click();
    await modal.locator('textarea').fill(other.jwt);
    const failedSettings = page.waitForResponse(response => new URL(response.url()).pathname === '/api/settings');
    await modal.getByRole('button', { name: 'Log In to Mailbox', exact: true }).click();
    expect((await failedSettings).status()).toBe(503);
    await modal.locator('.n-tabs-tab').filter({ hasText: /^Address$/ }).click();
    await expect(modal.locator('.n-data-table-tbody')).toContainText(other.address);
    await page.keyboard.press('Escape');
    await expect(page.locator('.address-select')).toContainText(other.address);
    expect(await page.evaluate(() => ({
      token: localStorage.getItem('jwt'), cache: localStorage.getItem('LocalAddressCache'),
    }))).toEqual({ token: other.jwt, cache: JSON.stringify([mailbox.jwt, other.jwt]) });
  } finally {
    await deleteAddress(request, mailbox.jwt);
    await deleteAddress(request, other.jwt);
  }
});

test('narrow-screen AccountSettings dialogs keep both actions visible and cancel without submitting', async ({ page, request }) => {
  const mailbox = await createTestAddress(request, 'narrow-dialog');
  try {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto(`${FRONTEND_URL}/es/?jwt=${mailbox.jwt}`);
    await page.locator('.n-tabs-tab').getByText('Configuración del buzón', { exact: true }).click();

    const logoutLabel = 'Cerrar sesión de la dirección de correo actual';
    await page.getByRole('button', { name: logoutLabel, exact: true }).click();
    const dialog = page.getByRole('dialog', { name: logoutLabel, exact: true });
    const title = dialog.getByRole('heading', { name: logoutLabel });
    expect(await title.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const cancelBtn = dialog.getByRole('button', { name: 'Cancelar', exact: true });
    const confirmBtn = dialog.getByRole('button', { name: logoutLabel, exact: true });
    await expect(cancelBtn).toBeVisible();
    await expect(confirmBtn).toBeVisible();

    const panelBox = await dialog.locator('> div').boundingBox();
    const cancelBox = await cancelBtn.boundingBox();
    const confirmBox = await confirmBtn.boundingBox();
    expect(panelBox).not.toBeNull();
    expect(cancelBox).not.toBeNull();
    expect(confirmBox).not.toBeNull();
    for (const box of [cancelBox!, confirmBox!]) {
      expect(box.x).toBeGreaterThanOrEqual(panelBox!.x - 1);
      expect(box.x + box.width).toBeLessThanOrEqual(panelBox!.x + panelBox!.width + 1);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }

    await cancelBtn.click();
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('jwt'))).toBe(mailbox.jwt);
  } finally {
    await deleteAddress(request, mailbox.jwt);
  }
});
