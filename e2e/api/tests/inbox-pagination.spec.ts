import { expect, test } from '@playwright/test';
import { WORKER_URL, createTestAddress, deleteAddress, seedTestMail } from '../../fixtures/test-helpers';

for (const endpoint of ['mails', 'parsed_mails']) {
  test(`${endpoint} supports simple pagination and keeps the default count`, async ({ request }) => {
    const mailbox = await createTestAddress(request, 'paging');
    const list = async (offset: number, simple = true) => {
      const response = await request.get(`${WORKER_URL}/api/${endpoint}`, {
        headers: { Authorization: `Bearer ${mailbox.jwt}` },
        params: { limit: 1, offset, ...(simple ? { pagination: 'simple' } : {}) },
      });
      expect(response.ok()).toBe(true);
      return response.json();
    };

    try {
      await seedTestMail(request, mailbox.address, { subject: 'Older message' });
      await seedTestMail(request, mailbox.address, { subject: 'Newer message' });

      const first = await list(0);
      const last = await list(1);
      expect(first).toEqual({ results: [expect.any(Object)], hasMore: true });
      expect(last).toEqual({ results: [expect.any(Object)], hasMore: false });
      expect(first.results[0].id).toBeGreaterThan(last.results[0].id);
      expect(await list(2)).toEqual({ results: [], hasMore: false });

      expect(await list(0, false)).toEqual({ results: first.results, count: 2 });
      expect(await list(1, false)).toEqual({ results: last.results, count: 0 });
    } finally {
      await deleteAddress(request, mailbox.jwt);
    }
  });
}
