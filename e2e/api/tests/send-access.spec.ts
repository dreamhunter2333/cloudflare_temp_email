import { test, expect } from '@playwright/test';
import {
  WORKER_URL,
  createTestAddress,
  requestSendAccess,
  deleteAddress,
  deleteAddressSender,
  getAddressSender,
  updateAddressSender,
} from '../../fixtures/test-helpers';

test.describe('Send Access', () => {
  test('request send access stays idempotent when default balance is auto-initialized', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'send-access');

    try {
      // First request — should succeed even if balance will also auto-init elsewhere.
      await requestSendAccess(request, jwt);

      // Verify balance is set via settings
      const settingsRes = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      expect(settingsRes.ok()).toBe(true);
      const settings = await settingsRes.json();
      expect(settings.send_balance).toBe(10);

      // Duplicate request should stay safe and idempotent.
      const dupRes = await request.post(`${WORKER_URL}/api/request_send_mail_access`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      expect(dupRes.ok()).toBe(true);

      const sender = await getAddressSender(request, address);
      expect(sender.balance).toBe(10);
      expect(sender.enabled).toBe(1);
    } finally {
      await deleteAddress(request, jwt);
    }
  });

  test('admin-disabled rows are not overwritten by settings or send', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'sa-admin-blocked');

    try {
      await requestSendAccess(request, jwt);

      const sender = await getAddressSender(request, address);
      await updateAddressSender(request, {
        address,
        address_id: sender.id,
        balance: 0,
        enabled: false,
      });

      // Reading settings must not auto-repair an admin-disabled row.
      const settingsRes = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      expect(settingsRes.ok()).toBe(true);
      const settings = await settingsRes.json();
      expect(settings.send_balance).toBe(0);

      const stillDisabled = await getAddressSender(request, address);
      expect(stillDisabled.balance).toBe(0);
      expect(stillDisabled.enabled).toBe(0);

      // Attempting to send must also fail and must not auto-repair the row.
      const sendRes = await request.post(`${WORKER_URL}/api/send_mail`, {
        headers: { Authorization: `Bearer ${jwt}` },
        data: {
          from_name: 'E2E',
          to_name: 'E2E',
          to_mail: 'recipient@test.example.com',
          subject: 'should not send',
          content: 'body',
          is_html: false,
        },
      });
      expect(sendRes.ok()).toBe(false);

      const afterSend = await getAddressSender(request, address);
      expect(afterSend.balance).toBe(0);
      expect(afterSend.enabled).toBe(0);
    } finally {
      await deleteAddress(request, jwt);
    }
  });

  test('send after admin deletion auto-initializes a fresh sender row', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'send-access-deleted');

    try {
      await requestSendAccess(request, jwt);

      const sender = await getAddressSender(request, address);
      await deleteAddressSender(request, sender.id);

      const sendRes = await request.post(`${WORKER_URL}/api/send_mail`, {
        headers: { Authorization: `Bearer ${jwt}` },
        data: {
          from_name: 'E2E',
          to_name: 'E2E',
          to_mail: 'recipient@test.example.com',
          subject: `E2E reinit ${Date.now()}`,
          content: 'body',
          is_html: false,
        },
      });
      expect(sendRes.ok()).toBe(true);

      // A fresh row should exist with the default balance decremented by 1.
      const recreated = await getAddressSender(request, address);
      expect(recreated.enabled).toBe(1);
      expect(recreated.balance).toBe(9);
    } finally {
      await deleteAddress(request, jwt);
    }
  });

  test('request send access does not falsely succeed when quota is already exhausted', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'sendexh');

    try {
      await requestSendAccess(request, jwt);

      const sender = await getAddressSender(request, address);
      await updateAddressSender(request, {
        address,
        address_id: sender.id,
        balance: 0,
        enabled: true,
      });

      const retryRes = await request.post(`${WORKER_URL}/api/request_send_mail_access`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      expect(retryRes.status()).toBe(400);
      const retryBody = await retryRes.text();
      expect(retryBody).toContain('Already');
    } finally {
      await deleteAddress(request, jwt);
    }
  });
});

test.describe('Default send balance for bound addresses only', () => {
  test.use({ extraHTTPHeaders: { 'x-test-bound-send-balance': 'true' } });

  test('unbound addresses can request approval but cannot claim the default balance', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'sa-unbound');
    const headers = { Authorization: `Bearer ${jwt}`, 'x-lang': 'en' };
    try {
      const settings = await request.get(`${WORKER_URL}/api/settings`, { headers });
      expect(await settings.json()).toMatchObject({ send_balance: 0, can_claim_send_balance: true });
      for (const path of ['/api/send_mail', '/external/api/send_mail']) {
        const response = await request.post(WORKER_URL + path, {
          headers, data: { token: jwt },
        });
        expect(response.status()).toBe(400);
        expect(await response.text()).toContain('No balance');
      }
      await requestSendAccess(request, jwt);
      const sender = await getAddressSender(request, address);
      expect(sender).toMatchObject({ enabled: 0, balance: 0, review_status: 'pending' });
      const pending = await (await request.get(`${WORKER_URL}/api/settings`, { headers })).json();
      expect(pending.send_access_pending).toBe(true);
      expect(pending.can_claim_send_balance).toBeUndefined();
      await updateAddressSender(request, { address, address_id: sender.id, balance: 2, enabled: true });
      const approved = await request.get(`${WORKER_URL}/api/settings`, { headers });
      expect((await approved.json()).send_balance).toBe(2);
      expect((await getAddressSender(request, address)).review_status).toBe('reviewed');
    } finally {
      await deleteAddress(request, jwt);
    }
  });

  test('binding a mailbox grants the default once and respects admin changes', async ({ request }) => {
    const { address, address_id, jwt } = await createTestAddress(request, 'sa-bound');
    const headers = { Authorization: `Bearer ${jwt}` };
    let cleanupJwt = jwt;
    const email = `bound-${Date.now()}@test.example.com`;
    let userId: number | undefined;
    try {
      const settings = await request.get(`${WORKER_URL}/api/settings`, { headers });
      expect((await settings.json()).send_balance).toBe(0);
      const created = await request.post(`${WORKER_URL}/admin/users`, {
        data: { email, password: 'test-password-123' },
      });
      expect(created.ok()).toBe(true);
      const users = await request.get(`${WORKER_URL}/admin/users`, {
        params: { query: email, limit: 1, offset: 0 },
      });
      userId = (await users.json()).results[0].id;
      const bound = await request.post(`${WORKER_URL}/admin/users/bind_address`, {
        data: { user_id: userId, address_id },
      });
      expect(bound.ok()).toBe(true);
      await requestSendAccess(request, jwt);
      const sender = await getAddressSender(request, address);
      expect(sender).toMatchObject({ enabled: 1, balance: 5, review_status: 'reviewed' });
      await updateAddressSender(request, { address, address_id: sender.id, balance: 0, enabled: true });
      expect((await request.post(`${WORKER_URL}/api/request_send_mail_access`, { headers })).status()).toBe(400);
      await updateAddressSender(request, { address, address_id: sender.id, balance: 3, enabled: false });
      const retry = await request.post(`${WORKER_URL}/api/request_send_mail_access`, { headers });
      expect(retry.status()).toBe(400);
      expect(await getAddressSender(request, address)).toMatchObject({ enabled: 0, balance: 3 });
      await deleteAddress(request, jwt);
      cleanupJwt = '';
      expect(await getAddressSender(request, address)).toMatchObject({ id: sender.id, enabled: 0, balance: 0 });
      const [name, domain] = address.split('@');
      const recreated = await request.post(`${WORKER_URL}/admin/new_address`, {
        data: { name, domain, enablePrefix: false },
      });
      const mailbox = await recreated.json();
      cleanupJwt = mailbox.jwt;
      expect(mailbox.address).toBe(address);
      const rebound = await request.post(`${WORKER_URL}/admin/users/bind_address`, {
        data: { user_id: userId, address_id: mailbox.address_id },
      });
      expect(rebound.ok()).toBe(true);
      const after = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${mailbox.jwt}` },
      });
      expect((await after.json()).send_balance).toBe(0);
      await deleteAddressSender(request, sender.id);
      await requestSendAccess(request, mailbox.jwt);
      expect(await getAddressSender(request, address)).toMatchObject({ balance: 5, review_status: 'reviewed' });
    } finally {
      if (cleanupJwt) await deleteAddress(request, cleanupJwt);
      if (userId) await request.delete(`${WORKER_URL}/admin/users/${userId}`);
    }
  });
});
