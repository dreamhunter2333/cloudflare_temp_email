import { expect, test } from '@playwright/test';
import { randomBytes } from 'crypto';
import { FRONTEND_URL, WORKER_URL, hashPassword } from '../../../fixtures/test-helpers';

const ADMIN_HEADERS = { 'x-admin-auth': 'e2e-admin-pass' };

test.describe('Admin Mobile Row Actions (LTR & RTL)', () => {
  for (const locale of ['en', 'ar']) {
    test(`keeps mobile row action menu within 320px viewport and opens dialog (${locale})`, async ({ page, request }) => {
      const email = `mobile-actions-${locale}-${randomBytes(4).toString('hex')}@example.com`;
      const createRes = await request.post(`${WORKER_URL}/admin/users`, {
        headers: ADMIN_HEADERS,
        data: { email, password: hashPassword('E2eMobilePass123!') },
      });
      expect(createRes.ok()).toBe(true);

      let createdUserId: number | null = null;
      try {
        const listRes = await request.get(`${WORKER_URL}/admin/users?limit=20&offset=0&query=${encodeURIComponent(email)}`, {
          headers: ADMIN_HEADERS,
        });
        expect(listRes.ok()).toBe(true);
        const listBody = await listRes.json();
        createdUserId = listBody.results?.[0]?.id ?? null;

        await page.setViewportSize({ width: 320, height: 640 });
        await page.addInitScript(() => {
          localStorage.setItem('adminAuth', 'e2e-admin-pass');
          sessionStorage.setItem('adminTab', 'user_management');
        });

        await page.goto(`${FRONTEND_URL}/${locale}/admin`);
        if (locale === 'ar') {
          await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
        }

        const firstRow = page.locator('tbody tr').first();
        await expect(firstRow).toBeVisible();

        const actionsTrigger = firstRow.getByRole('button', { name: 'Actions', exact: true });
        await expect(actionsTrigger).toBeVisible();
        await actionsTrigger.click();

        const menu = page.getByRole('menu');
        await expect(menu).toBeVisible();

        const box = await menu.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(320);

        // Click the first action (Update Role) and verify the dialog opens
        const firstAction = menu.getByRole('menuitem').first();
        await firstAction.click();
        await expect(menu).toBeHidden();
        await expect(page.getByRole('dialog')).toBeVisible();
      } finally {
        if (createdUserId !== null) {
          await request.delete(`${WORKER_URL}/admin/users/${createdUserId}`, { headers: ADMIN_HEADERS });
        }
      }
    });
  }
});
