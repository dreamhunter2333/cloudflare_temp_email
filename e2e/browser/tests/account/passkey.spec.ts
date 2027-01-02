import { test, expect } from '@playwright/test';
import { request as apiRequest } from '@playwright/test';
import { createHash } from 'crypto';
import { WORKER_URL, FRONTEND_URL } from '../../../fixtures/test-helpers';

test.describe.configure({ lock: 'user-settings' });

const TEST_USER_EMAIL = `passkey-browser-${Date.now()}@test.example.com`;
const TEST_USER_PASSWORD = 'browser-test-pwd-123';

// Frontend hashes passwords with SHA-256 before sending to the API.
// Register with the hashed password so UI login matches.
const HASHED_PASSWORD = createHash('sha256').update(TEST_USER_PASSWORD).digest('hex');

test.describe('Passkey Browser Flow', () => {
  let userJwt: string;

  test.beforeAll(async () => {
    const api = await apiRequest.newContext();
    try {
      // Enable user registration
      await api.post(`${WORKER_URL}/admin/user_settings`, {
        data: { enable: true, enableMailVerify: false },
      });
      // Register user with hashed password (matching frontend behavior)
      await api.post(`${WORKER_URL}/user_api/register`, {
        data: { email: TEST_USER_EMAIL, password: HASHED_PASSWORD },
      });
      // Login to get JWT for localStorage injection
      const loginRes = await api.post(`${WORKER_URL}/user_api/login`, {
        data: { email: TEST_USER_EMAIL, password: HASHED_PASSWORD },
      });
      const body = await loginRes.json();
      userJwt = body.jwt;
    } finally {
      await api.dispose();
    }
  });

  test('register passkey, then login with passkey', async ({ page, context }) => {
    // Set up virtual authenticator via CDP
    const cdp = await context.newCDPSession(page);
    await cdp.send('WebAuthn.enable');
    const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', {
      options: {
        protocol: 'ctap2',
        transport: 'internal',
        hasResidentKey: true,
        hasUserVerification: true,
        isUserVerified: true,
      },
    });

    try {
      // === Step 1: Login via localStorage injection ===
      // Inject JWT into localStorage to skip UI login flow.
      await page.goto(`${FRONTEND_URL}/en/`);
      // VueUse's useStorage with string default stores raw strings (no JSON)
      await page.evaluate((jwt) => {
        localStorage.setItem('userJwt', jwt);
      }, userJwt);
      await page.goto(`${FRONTEND_URL}/en/user`);

      // Wait for user settings to load (shows user email)
      await expect(page.getByText(TEST_USER_EMAIL)).toBeVisible({ timeout: 15_000 });

      // === Step 2: Click "User Settings" tab ===
      await page.getByText('User Settings').click();
      const listModal = page.getByRole('dialog', { name: 'Show Passkey List' });
      const viewport = page.viewportSize()!;
      await page.setViewportSize({ width: 320, height: 844 });
      await page.getByRole('button', { name: 'Show Passkey List' }).click();
      await expect(listModal.getByText('No data')).toBeVisible();
      await listModal.getByRole('button', { name: 'Close' }).click();
      await page.setViewportSize(viewport);

      // === Step 3: Create a passkey ===
      let registerRequestCount = 0;
      let renameRequestCount = 0;
      const trackPasskeyRequests = (req: { url: () => string; method: () => string }) => {
        const pathname = new URL(req.url()).pathname;
        if (pathname === '/user_api/passkey/register_request' && req.method() === 'POST') {
          registerRequestCount += 1;
        }
        if (pathname === '/user_api/passkey/rename' && req.method() === 'POST') {
          renameRequestCount += 1;
        }
      };
      page.on('request', trackPasskeyRequests);

      await page.getByRole('button', { name: 'Create Passkey' }).click();

      // Fill passkey name in the modal
      const createModal = page.getByRole('dialog', { name: 'Create Passkey' });
      await expect(createModal).toBeVisible({ timeout: 5_000 });
      const createInput = createModal.getByRole('textbox');
      await createInput.fill('E2E Test Passkey');

      // Confirming an IME candidate (compositionend followed by Enter keyup) must not submit
      await createInput.evaluate((el) => {
        el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
        el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'E2E Test Passkey' }));
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
      });
      await createInput.press('Enter');
      await page.waitForTimeout(250);
      expect(registerRequestCount).toBe(0);
      await expect(createModal).toBeVisible();

      // Click the Create Passkey button inside the modal
      await createModal.getByRole('button', { name: 'Create Passkey' }).click();

      // Wait for success — modal should close
      await expect(createModal).not.toBeVisible({ timeout: 10_000 });
      expect(registerRequestCount).toBe(1);

      // === Step 4: Verify passkey appears in the list & test rename IME Enter ===
      await page.getByRole('button', { name: 'Show Passkey List' }).click();

      await expect(listModal.getByText('E2E Test Passkey')).toBeVisible({ timeout: 5_000 });

      await page.setViewportSize({ width: 320, height: 844 });
      const renameButton = listModal.getByRole('button', { name: 'Rename Passkey' });
      await expect(renameButton).toBeInViewport({ ratio: 1 });
      await expect(listModal.getByRole('button', { name: 'Delete Passkey' })).toBeInViewport({ ratio: 1 });
      await renameButton.click();
      const renameModal = page.getByRole('dialog', { name: 'Rename Passkey' });
      await renameModal.getByRole('button', { name: 'Cancel' }).click();
      await expect(renameModal).not.toBeVisible();
      expect(renameRequestCount).toBe(0);

      await page.setViewportSize(viewport);
      await expect(listModal.getByRole('table')).toBeVisible();
      await listModal.getByRole('button', { name: 'Delete Passkey' }).click();
      await page.getByRole('dialog', { name: 'Delete Passkey' }).getByRole('button', { name: 'Cancel' }).click();
      await expect(listModal.getByText('E2E Test Passkey')).toBeVisible();
      await renameButton.click();
      await expect(renameModal).toBeVisible({ timeout: 5_000 });
      const renameInput = renameModal.getByRole('textbox');
      await renameInput.fill('E2E Renamed Passkey');

      await renameInput.evaluate((el) => {
        el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
        el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'E2E Renamed Passkey' }));
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        el.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
      });
      await renameInput.press('Enter');
      await page.waitForTimeout(250);
      expect(renameRequestCount).toBe(0);
      await expect(renameModal).toBeVisible();

      await renameModal.getByRole('button', { name: 'Rename Passkey' }).click();
      await expect(renameModal).not.toBeVisible({ timeout: 10_000 });
      expect(renameRequestCount).toBe(1);
      await expect(listModal.getByText('E2E Renamed Passkey')).toBeVisible({ timeout: 5_000 });

      // Close the list modal
      await page.keyboard.press('Escape');
      page.off('request', trackPasskeyRequests);

      // === Step 5: Logout ===
      await page.getByRole('button', { name: 'Logout' }).click();
      const logoutModal = page.getByRole('dialog', { name: 'Logout' });
      await expect(logoutModal).toBeVisible({ timeout: 5_000 });
      await logoutModal.getByRole('button', { name: 'Logout' }).click();

      // Wait for logout to complete and navigate to user page
      await page.goto(`${FRONTEND_URL}/en/user`);

      // === Step 6: Login with passkey ===
      const passkeyBtn = page.getByRole('button', { name: 'Login with Passkey' });
      await expect(passkeyBtn).toBeVisible({ timeout: 10_000 });
      await passkeyBtn.click();

      // Virtual authenticator handles the WebAuthn ceremony automatically
      // Wait for login to complete — user email should appear
      await expect(page.getByText(TEST_USER_EMAIL)).toBeVisible({ timeout: 15_000 });
    } finally {
      await cdp.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId });
      await cdp.detach();
    }
  });
});
