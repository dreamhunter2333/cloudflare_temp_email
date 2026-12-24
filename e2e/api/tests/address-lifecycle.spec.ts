import { test, expect } from '@playwright/test';
import { WORKER_URL, TEST_DOMAIN, createTestAddress, deleteAddress } from '../../fixtures/test-helpers';

test.describe('Address Lifecycle', () => {
  test('only the send balance endpoint initializes credit, not mailbox settings', async ({ request }) => {
    // Create address
    const { jwt, address, address_id } = await createTestAddress(request, 'lifecycle-test');
    expect(address).toContain('@' + TEST_DOMAIN);
    expect(jwt).toBeTruthy();
    expect(address_id).toBeGreaterThan(0);

    const settingsRes = await request.get(`${WORKER_URL}/api/settings`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    expect(settingsRes.ok()).toBe(true);
    const settings = await settingsRes.json();
    expect(settings.address).toBe(address);
    expect(settings).not.toHaveProperty('send_balance');
    const senders = await request.get(`${WORKER_URL}/admin/address_sender`, {
      params: { address, limit: 1, offset: 0 },
    });
    expect((await senders.json()).results).toHaveLength(0);
    const balance = await request.get(`${WORKER_URL}/api/send_balance`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    expect(await balance.json()).toEqual({ address, send_balance: 10 });

    // Delete address
    await deleteAddress(request, jwt);

    // Verify address is gone — settings should fail
    const afterDelete = await request.get(`${WORKER_URL}/api/settings`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    expect(afterDelete.ok()).toBe(false);
  });
});
