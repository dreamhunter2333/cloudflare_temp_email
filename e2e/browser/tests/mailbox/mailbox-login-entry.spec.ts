import { expect, test } from '@playwright/test';

import { FRONTEND_URL, WORKER_URL, createTestAddress, deleteAddress, hashPassword } from '../../../fixtures/test-helpers';

for (const mode of ['default', 'password-only', 'password-disabled']) {
  test(`mailbox login page: ${mode}`, async ({ page, request }, testInfo) => {
    const mailbox = await createTestAddress(request, 'login-entry-ui');
    const password = 'mailbox-entry-password';
    try {
      const changed = await request.post(`${WORKER_URL}/api/address_change_password`, {
        headers: { Authorization: `Bearer ${mailbox.jwt}` },
        data: { new_password: hashPassword(password) },
      });
      expect(changed.ok()).toBe(true);
      if (mode !== 'default') {
        await page.setExtraHTTPHeaders({ 'x-test-address-password-mode': mode });
      }
      await page.goto(`${FRONTEND_URL}/en/`);
      const form = page.getByTestId('login-form');
      await expect(form.getByRole('button', { name: 'Log In to Mailbox', exact: true })).toBeVisible();
      const credentialToggle = page.getByRole('button', { name: 'Credential Login', exact: true });
      if (mode === 'default') {
        await expect(credentialToggle).toBeVisible();
        await credentialToggle.click();
        await expect(form.locator('textarea')).toBeVisible();
        await page.getByRole('button', { name: 'Password Login', exact: true }).click();
      } else {
        await expect(credentialToggle).toHaveCount(0);
        await expect(page.getByRole('button', { name: 'Password Login', exact: true })).toHaveCount(0);
      }

      if (mode === 'password-disabled') {
        await expect(form.locator('input[type="password"]')).toHaveCount(0);
        await form.locator('textarea').fill(mailbox.jwt);
      } else {
        await expect(form.locator('input[type="password"]')).toBeVisible();
        if (mode === 'password-only') {
          await expect(form.locator('textarea')).toHaveCount(0);
          await testInfo.attach('Password-only login page', {
            body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png',
          });
        }
        await form.locator('input').first().fill(mailbox.address);
        await form.locator('input[type="password"]').fill(password);
      }
      const settingsResponse = page.waitForResponse(response => new URL(response.url()).pathname === '/api/settings');
      await form.getByRole('button', { name: 'Log In to Mailbox', exact: true }).click();
      const settings = await settingsResponse;
      expect(settings.ok()).toBe(true);
      expect(await settings.json()).toMatchObject({ address: mailbox.address });
    } finally {
      await deleteAddress(request, mailbox.jwt);
    }
  });
}

test('mailbox login returns to sign-in when creation becomes unavailable', async ({ page }) => {
  await page.goto(`${FRONTEND_URL}/en/`);
  await page.getByRole('button', { name: 'Create Email Address', exact: true }).click();
  await expect(page.getByTestId('register-form')).toBeVisible();
  await page.evaluate(async () => {
    const storeModule = '/src/store/index.ts';
    const { useGlobalState } = await import(storeModule);
    useGlobalState().openSettings.value.disableAnonymousUserCreateEmail = true;
  });
  await expect(page.getByTestId('login-form')).toBeVisible();
  await expect(page.getByTestId('register-form')).toHaveCount(0);
});

test('standalone user login page fetches /user_api/open_settings only once', async ({ page }) => {
  let openSettingsRequests = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/user_api/open_settings') {
      openSettingsRequests += 1;
    }
  });
  await page.goto(`${FRONTEND_URL}/en/user/login`);
  const loginPage = page.getByTestId('user-login-page');
  await expect(loginPage.getByRole('button', { name: 'Login', exact: true })).toBeVisible();
  await page.waitForTimeout(300);
  expect(openSettingsRequests).toBe(1);
});

test('mailbox creation keeps a short prefix and domain on one row down to 320px', async ({ page }) => {
  await page.goto(`${FRONTEND_URL}/en/`);
  await page.getByRole('tab', { name: 'Create Email Address' }).click();
  const name = page.getByTestId('register-address-name');
  const domain = page.getByTestId('register-domain-select');
  await name.locator('input').fill('longmailboxname12345');
  for (const width of [320, 375, 390, 639, 640, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    const input = (await name.boundingBox())!;
    const select = (await domain.boundingBox())!;
    expect(Math.abs(select.y - input.y), `domain alignment at ${width}px`).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect((await name.locator('input').boundingBox())!.width).toBeGreaterThan(50);
  }
});

test('a long mailbox prefix leaves room to type on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/open_api/settings', route => route.fulfill({
    json: { domains: ['example.test'], enableUserCreateEmail: true, prefix: 'notifications' },
  }));
  await page.goto(`${FRONTEND_URL}/en/`);
  await page.getByRole('tab', { name: 'Create Email Address' }).click();
  const input = page.getByTestId('register-address-name').locator('input');
  await input.fill('longmailboxname12345');
  await expect(page.getByText('notifications', { exact: true })).toBeVisible();
  expect(await input.evaluate(el => {
    const style = getComputedStyle(el);
    return el.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  })).toBeGreaterThan(50);
});

test('mobile users can switch to mailbox creation with the announcement open', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/open_api/settings', route => route.fulfill({
    json: { domains: ['example.test'], enableUserCreateEmail: true, announcement: '<a href="/help">Help</a><br>' + 'Site announcement<br>'.repeat(50) },
  }));
  await page.goto(`${FRONTEND_URL}/en/`);
  const announcement = page.getByTestId('site-announcement');
  await expect(announcement).toBeVisible();
  await expect(announcement.locator('.lucide-megaphone')).toBeVisible();
  await expect(announcement.getByRole('link')).not.toHaveCSS('color', 'rgb(0, 0, 238)');
  await expect(announcement).toBeInViewport({ ratio: 1 });
  await page.getByRole('tab', { name: 'Create Email Address' }).click();
  const form = page.getByTestId('register-form');
  await expect(form).toBeInViewport();
  await expect(announcement).toBeVisible();
  const top = (await form.boundingBox())!.y;
  await announcement.getByRole('button', { name: 'Close' }).click();
  await expect(announcement).toBeHidden();
  expect((await form.boundingBox())!.y).toBe(top);
});

test('announcement paragraphs keep their spacing next to plain text', async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({
    json: { domains: ['example.test'], announcement: 'Notice<p>Details</p>End' },
  }));
  await page.goto(`${FRONTEND_URL}/en/`);
  const paragraph = page.getByTestId('site-announcement').locator('p');
  await expect(paragraph).toHaveText('Details');
  await expect(paragraph).not.toHaveCSS('margin-top', '0px');
  await expect(paragraph).not.toHaveCSS('margin-bottom', '0px');
});

test('announcements preserve preformatted whitespace', async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({
    json: { domains: ['example.test'], announcement: '<pre>  <b>Notice</b>  </pre>' },
  }));
  await page.goto(`${FRONTEND_URL}/en/`);
  await expect(page.getByTestId('site-announcement').locator('pre')).toHaveJSProperty('textContent', '  Notice  ');
});

for (const [tag, content] of [
  ['p', '<p>Welcome</p><p>Details</p>'],
  ['h1', '<h1>Welcome</h1><p>Details</p>'],
  ['section h1', '<section><h1 style="line-height:40px"><span style="line-height:20px">Welcome</span></h1><p>Details</p></section>'],
  ['div p', '<div><p>Welcome</p><p>Details</p></div>'],
  ['div h1', '<div>\n  <section><h1>Welcome</h1><p>Details</p></section>\n</div>'],
]) {
  test(`announcement controls align with a leading ${tag} despite surrounding whitespace`, async ({ page }) => {
    await page.route('**/open_api/settings', route => route.fulfill({
      json: { domains: ['example.test'], announcement: `\n  ${content}  \n` },
    }));
    await page.goto(`${FRONTEND_URL}/en/`);
    const centers = await page.getByTestId('site-announcement').evaluate((notice, tag) =>
      ['.lucide-megaphone', tag, 'button'].map(selector => {
        const { top, height } = notice.querySelector(selector)!.getBoundingClientRect();
        return top + height / 2;
      }), tag);
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThan(1);
    await expect(page.getByTestId('site-announcement').locator('p').last()).toHaveCSS('margin-bottom', '0px');
  });
}

test('long desktop announcements scroll to the last link without moving the close button', async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({
    json: { domains: ['example.test'], announcement: 'Site announcement\n'.repeat(60) + '<a href="/help">Help</a>' },
  }));
  await page.setViewportSize({ width: 1200, height: 720 });
  await page.goto(`${FRONTEND_URL}/en/`);
  const announcement = page.getByTestId('site-announcement');
  const link = announcement.getByRole('link', { name: 'Help' });
  const close = announcement.getByRole('button', { name: 'Close' });
  await expect(close).toBeVisible();
  const top = (await close.boundingBox())!.y;
  await expect(link).not.toBeInViewport();
  await announcement.getByText('Site announcement').hover();
  await page.mouse.wheel(0, 2000);
  await expect(link).toBeInViewport({ ratio: 1 });
  await link.click({ trial: true });
  expect((await close.boundingBox())!.y).toBe(top);
});

test('tablets show the announcement at the top right without covering the creation tab', async ({ page }) => {
  await page.route('**/open_api/settings', route => route.fulfill({
    json: { domains: ['example.test'], enableUserCreateEmail: true, announcement: 'Site announcement<br>'.repeat(50) },
  }));
  await page.setViewportSize({ width: 767, height: 900 });
  await page.goto(`${FRONTEND_URL}/en/`);
  const announcement = page.getByTestId('site-announcement');
  await expect(announcement).toBeInViewport({ ratio: 1 });
  expect((await announcement.boundingBox())!.y).toBeGreaterThan(450);

  const expectTopRight = async () => {
    await expect(announcement).toBeInViewport({ ratio: 1 });
    const box = (await announcement.boundingBox())!;
    expect(box.y).toBeLessThan(100);
    expect(page.viewportSize()!.width - box.x - box.width).toBeLessThan(24);
  };
  await page.setViewportSize({ width: 768, height: 1024 });
  await expectTopRight();
  expect((await announcement.boundingBox())!.height).toBeGreaterThan(140);
  const createTab = page.getByRole('tab', { name: 'Create Email Address' });
  await createTab.click({ trial: true });

  await page.setViewportSize({ width: 1024, height: 768 });
  await expectTopRight();
  await createTab.click({ trial: true });

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 20 } });
  await page.setViewportSize({ width: 800, height: 900 });
  await expect.poll(() => createTab.evaluate(el => el.getAnimations().length)).toBe(0);
  await expectTopRight();
  await createTab.click();
  await expect(page.getByTestId('register-form')).toBeVisible();
  await expect(announcement).toBeVisible();
  await page.setViewportSize({ width: 1199, height: 900 });
  await expectTopRight();
  await page.setViewportSize({ width: 1200, height: 900 });
  await expectTopRight();
});
