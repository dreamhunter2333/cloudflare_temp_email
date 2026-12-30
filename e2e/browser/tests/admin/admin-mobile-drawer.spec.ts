import { expect, test } from '@playwright/test';
import { FRONTEND_URL } from '../../../fixtures/test-helpers';

test.describe('Admin Mobile Sidebar Drawer', () => {
  test('traps Tab and Shift+Tab focus inside the drawer, closes on Escape, and restores focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      localStorage.setItem('adminAuth', 'e2e-admin-pass');
      sessionStorage.setItem('adminTab', 'account');
    });

    await page.goto(`${FRONTEND_URL}/en/admin`);

    const trigger = page.getByTestId('admin-mobile-nav-trigger');
    await expect(trigger).toBeVisible();
    await trigger.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();

    const closeButton = drawer.getByRole('button', { name: 'Close', exact: true });
    await expect(closeButton).toBeFocused();

    // Shift+Tab from Close must wrap to the last focusable item inside the drawer, not escape behind the overlay
    await page.keyboard.press('Shift+Tab');
    const focusedInsideAfterShiftTab = await drawer.evaluate((el) => el.contains(document.activeElement));
    expect(focusedInsideAfterShiftTab).toBe(true);
    await expect(closeButton).not.toBeFocused();

    // Tab from the last item must wrap back to the Close button
    await page.keyboard.press('Tab');
    await expect(closeButton).toBeFocused();

    // Escape closes the drawer and restores focus to the trigger button
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
