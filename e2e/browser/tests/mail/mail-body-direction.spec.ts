import { test, expect, request as apiRequest } from '@playwright/test';
import { FRONTEND_URL, createTestAddress, deleteAddress, seedTestMail } from '../../../fixtures/test-helpers';

test('HTML mail keeps its own direction in the Arabic interface', async ({ page }, testInfo) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'mail-direction');
  const table = '<table><tr><td>First column</td><td>Second column</td></tr></table>';
  const samples = [
    { subject: 'Unspecified direction', html: table, direction: 'ltr' },
    { subject: 'Declared right to left', html: `<html dir="ltr"><body dir="rtl">${table}</body></html>`, direction: 'rtl' },
  ];

  try {
    for (const sample of samples) await seedTestMail(api, mailbox.address, sample);
    await page.setViewportSize({ width: 1360, height: 900 });
    await page.addInitScript(() => {
      if (window.top !== window) return;
      localStorage.setItem('preferShowTextMail', 'false');
      localStorage.setItem('useIframeShowMail', 'false');
      localStorage.setItem('autoLoadRemoteImages', 'false');
    });
    await page.goto(`${FRONTEND_URL}/ar/?jwt=${mailbox.jwt}`);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    const reader = page.locator('.mail-content-renderer');
    for (const { subject, direction } of samples) {
      await page.getByRole('listitem').filter({ hasText: subject }).click();
      const body = reader.locator('.mail-document');
      await expect(body.locator('table')).toHaveCSS('direction', direction);
      const [first, second] = await body.locator('td').evaluateAll(cells =>
        cells.map(cell => cell.getBoundingClientRect().left)
      );
      expect(direction === 'rtl' ? first > second : first < second).toBe(true);
      await reader.screenshot({ path: testInfo.outputPath(`mail-direction-${direction}.png`), animations: 'disabled' });
    }
  } finally {
    try {
      await deleteAddress(api, mailbox.jwt);
    } finally {
      await api.dispose();
    }
  }
});
