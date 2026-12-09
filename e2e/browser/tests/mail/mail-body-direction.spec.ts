import { test, expect, request as apiRequest } from '@playwright/test';
import { FRONTEND_URL, createTestAddress, deleteAddress, seedTestMail } from '../../../fixtures/test-helpers';

test('HTML mail keeps its own direction in the Arabic interface', async ({ page }, testInfo) => {
  const api = await apiRequest.newContext();
  const mailbox = await createTestAddress(api, 'mail-direction');
  const table = '<table><tr><td>First column</td><td>Second column</td></tr></table>';
  const samples = [
    { subject: 'Unspecified direction', html: table, direction: 'ltr', screenshot: 'ltr' },
    {
      subject: 'Declared right to left',
      html: `<html dir="ltr"><body dir="rtl"><style>div { display: none }</style><div>Hidden preview</div>${table}</body></html>`,
      direction: 'rtl',
      screenshot: 'rtl',
    },
    { subject: 'Automatic direction', html: `<body dir="auto"><p>مرحبا</p>${table}</body>`, direction: 'rtl' },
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
    for (const useIframe of [false, true]) {
      await page.evaluate(value => {
        localStorage.setItem('useIframeShowMail', String(value));
        window.dispatchEvent(new StorageEvent('storage', { key: 'useIframeShowMail', newValue: String(value), storageArea: localStorage }));
      }, useIframe);
      for (const { subject, direction, screenshot } of samples) {
        await page.getByRole('listitem').filter({ hasText: subject }).click();
        const body = useIframe ? reader.frameLocator('.mail-iframe').locator('body') : reader.locator('.mail-document');
        const renderedTable = body.locator('table');
        await expect(renderedTable).toBeVisible();
        await expect(renderedTable).toHaveCSS('direction', direction);
        const [first, second] = await renderedTable.locator('td').evaluateAll(cells =>
          cells.map(cell => cell.getBoundingClientRect().left)
        );
        expect(direction === 'rtl' ? first > second : first < second).toBe(true);
        if (!useIframe && screenshot) {
          await reader.screenshot({ path: testInfo.outputPath(`mail-direction-${screenshot}.png`), animations: 'disabled' });
        }
      }
    }
  } finally {
    try {
      await deleteAddress(api, mailbox.jwt);
    } finally {
      await api.dispose();
    }
  }
});
