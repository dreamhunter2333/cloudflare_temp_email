import { test, expect, type APIRequestContext } from '@playwright/test';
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

  test('a late delivery cannot charge or archive into a recreated mailbox', async ({ request }) => {
    const { jwt, address, address_id } = await createTestAddress(request, 'late-send');
    try {
      const sent = await request.post(`${WORKER_URL}/api/send_mail`, {
        headers: { Authorization: `Bearer ${jwt}`, 'x-test-mail-delivery': 'recreate' },
        data: { to_mail: 'recipient@example.test', subject: 'Delayed delivery', content: 'test' },
      });
      expect(sent.ok()).toBe(true);
      const current = await getAddressSender(request, address);
      expect(current.mailbox_id).not.toBe(address_id);
      expect(current.balance).toBe(7);
      const sentItems = await request.get(`${WORKER_URL}/admin/sendbox`, {
        params: { address, limit: 1, offset: 0 },
      });
      expect((await sentItems.json()).count).toBe(0);
    } finally {
      const current = await getAddressSender(request, address);
      await request.delete(`${WORKER_URL}/admin/delete_address/${current.mailbox_id}`);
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
        mailbox_id: sender.mailbox_id,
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
      await deleteAddressSender(request, sender);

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
        mailbox_id: sender.mailbox_id,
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

  async function createUser(request: APIRequestContext) {
    const data = { email: `bound-${crypto.randomUUID()}@test.example.com`, password: crypto.randomUUID() };
    expect((await request.post(`${WORKER_URL}/admin/users`, { data })).ok()).toBe(true);
    const login = await request.post(`${WORKER_URL}/user_api/login`, { data });
    expect(login.ok()).toBe(true);
    const { jwt } = await login.json();
    const { user_id } = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString());
    return { userId: user_id, headers: { 'x-user-token': jwt } };
  }

  test('zero default balance hides the login offer and still allows manual approval', async ({ request }) => {
    const { jwt, address } = await createTestAddress(request, 'sa-zero');
    const headers = { Authorization: `Bearer ${jwt}`, 'x-test-bound-send-balance': '0' };
    try {
      const settings = await (await request.get(`${WORKER_URL}/api/settings`, { headers })).json();
      expect(settings.send_balance).toBe(0);
      expect(settings.can_claim_send_balance).toBeUndefined();
      const response = await request.post(`${WORKER_URL}/api/request_send_mail_access`, { headers });
      expect(response.ok()).toBe(true);
      expect(await getAddressSender(request, address)).toMatchObject({ enabled: 0, balance: 0, review_status: 'pending' });
    } finally {
      await deleteAddress(request, jwt);
    }
  });

  test('linking cannot bypass a pending review and deletion invalidates the old approval', async ({ request }) => {
    const mailbox = await createTestAddress(request, 'sa-pending');
    const { address, jwt } = mailbox;
    const user = await createUser(request);
    let cleanupJwt = jwt;
    try {
      await requestSendAccess(request, jwt);
      const headers = { Authorization: `Bearer ${jwt}`, ...user.headers };
      const bound = await request.post(`${WORKER_URL}/user_api/bind_address`, { headers });
      expect(bound.ok()).toBe(true);
      const settings = await request.get(`${WORKER_URL}/api/settings`, { headers });
      expect(await settings.json()).toMatchObject({ send_balance: 0, send_access_status: 'pending' });
      const sender = await getAddressSender(request, address);
      expect(sender.review_status).toBe('pending');
      const approve = () => request.post(`${WORKER_URL}/admin/address_sender`, {
        data: { address, address_id: sender.id, mailbox_id: sender.mailbox_id, balance: 3, enabled: true },
      });
      const removed = await request.delete(`${WORKER_URL}/admin/delete_address/${mailbox.address_id}`);
      expect(removed.ok()).toBe(true);
      cleanupJwt = '';
      expect((await approve()).status()).toBe(409);
      const [name, domain] = address.split('@');
      const recreated = await request.post(`${WORKER_URL}/admin/new_address`, {
        data: { name, domain, enablePrefix: false },
      });
      expect(recreated.ok()).toBe(true);
      cleanupJwt = (await recreated.json()).jwt;
      expect((await approve()).status()).toBe(409);
      expect(await getAddressSender(request, address)).toMatchObject({
        id: sender.id, enabled: 0, balance: 0, review_status: 'revoked',
      });
      const headersZero = { Authorization: `Bearer ${cleanupJwt}`, 'x-test-bound-send-balance': '0' };
      const apply = () => request.post(`${WORKER_URL}/api/request_send_mail_access`, { headers: headersZero });
      expect((await apply()).ok()).toBe(true);
      expect((await apply()).status()).toBe(400);
      expect((await approve()).status()).toBe(409);
      const current = await getAddressSender(request, address);
      expect(current).toMatchObject({ id: sender.id, balance: 0, enabled: 0, review_status: 'pending' });
      await updateAddressSender(request, { address, address_id: current.id, mailbox_id: current.mailbox_id, balance: 3, enabled: true });
      expect(await getAddressSender(request, address)).toMatchObject({ balance: 3, enabled: 1, review_status: 'reviewed' });
    } finally {
      if (cleanupJwt) await deleteAddress(request, cleanupJwt);
      await request.delete(`${WORKER_URL}/admin/users/${user.userId}`);
    }
  });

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
      expect(pending.send_access_status).toBe('pending');
      expect(pending.can_claim_send_balance).toBeUndefined();
      await updateAddressSender(request, { address, address_id: sender.id, mailbox_id: sender.mailbox_id, balance: 2, enabled: true });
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
    let userId: number | undefined;
    try {
      const settings = await request.get(`${WORKER_URL}/api/settings`, { headers });
      expect((await settings.json()).send_balance).toBe(0);
      const user = await createUser(request);
      userId = user.userId;
      const bound = await request.post(`${WORKER_URL}/admin/users/bind_address`, {
        data: { user_id: userId, address_id },
      });
      expect(bound.ok()).toBe(true);
      const [, , concurrent] = await Promise.all([
        requestSendAccess(request, jwt),
        requestSendAccess(request, jwt),
        request.get(`${WORKER_URL}/api/settings`, { headers }),
      ]);
      expect((await concurrent.json()).send_balance).toBe(5);
      const sender = await getAddressSender(request, address);
      expect(sender).toMatchObject({ enabled: 1, balance: 5, review_status: 'reviewed' });
      await updateAddressSender(request, { address, address_id: sender.id, mailbox_id: sender.mailbox_id, balance: 0, enabled: true });
      const unbind = await request.post(`${WORKER_URL}/user_api/unbind_address`, {
        headers: user.headers, data: { address_id },
      });
      expect(unbind.ok()).toBe(true);
      const rebind = await request.post(`${WORKER_URL}/user_api/bind_address`, {
        headers: { ...headers, ...user.headers },
      });
      expect(rebind.ok()).toBe(true);
      const spent = await request.get(`${WORKER_URL}/api/settings`, { headers });
      expect((await spent.json()).send_balance).toBe(0);
      expect((await request.post(`${WORKER_URL}/api/request_send_mail_access`, { headers })).status()).toBe(400);
      await updateAddressSender(request, { address, address_id: sender.id, mailbox_id: sender.mailbox_id, balance: 3, enabled: false });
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
      expect(await after.json()).toMatchObject({ send_balance: 0, send_access_status: 'revoked' });
      const userSettings = await request.get(`${WORKER_URL}/user_api/address/${mailbox.address_id}/settings`, {
        headers: user.headers,
      });
      expect(await userSettings.json()).toMatchObject({ send_balance: 0, send_access_status: 'revoked' });
      const reapply = await request.post(`${WORKER_URL}/user_api/address/${mailbox.address_id}/request_send_mail_access`, {
        headers: user.headers,
      });
      expect(reapply.ok()).toBe(true);
      const reload = await request.get(`${WORKER_URL}/api/settings`, {
        headers: { Authorization: `Bearer ${mailbox.jwt}` },
      });
      expect(await reload.json()).toMatchObject({ send_balance: 0, send_access_status: 'pending' });
      const current = await getAddressSender(request, address);
      expect(current).toMatchObject({ id: sender.id, mailbox_id: mailbox.address_id, enabled: 0, balance: 0, review_status: 'pending' });
      await deleteAddressSender(request, current);
      await requestSendAccess(request, mailbox.jwt);
      expect(await getAddressSender(request, address)).toMatchObject({ balance: 5, review_status: 'reviewed' });
    } finally {
      if (cleanupJwt) await deleteAddress(request, cleanupJwt);
      if (userId) await request.delete(`${WORKER_URL}/admin/users/${userId}`);
    }
  });
});
