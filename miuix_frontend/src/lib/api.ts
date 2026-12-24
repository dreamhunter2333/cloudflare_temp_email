import { hashPassword } from './crypto';
import type {
  AdminAddressRow,
  AdminSenderRow,
  AdminStatistics,
  AdminUserRow,
  AutoReplyConfig,
  BoundAddress,
  Lang,
  MailboxSettings,
  OpenSettings,
  RawMailRow,
  SendboxItem,
  UserOpenSettings,
  UserSettings,
  WebhookConfig,
} from './types';

export interface ApiClientConfig {
  apiBase: string;
  jwt: string;
  siteAuth: string;
  userJwt: string;
  userAccessToken: string;
  adminAuth: string;
  lang: Lang;
}

function normalizeBase(base: string): string {
  return (base || '').trim().replace(/\/+$/, '');
}

async function request<T>(
  cfg: ApiClientConfig,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const url = `${normalizeBase(cfg.apiBase)}${path}`;
  const headers: Record<string, string> = {
    'x-lang': cfg.lang,
    ...(init.headers as Record<string, string> | undefined),
  };
  if (init.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (cfg.jwt) headers['Authorization'] = `Bearer ${cfg.jwt}`;
  if (cfg.siteAuth) headers['x-custom-auth'] = cfg.siteAuth;
  if (cfg.userJwt) headers['x-user-token'] = cfg.userJwt;
  if (cfg.userAccessToken) headers['x-user-access-token'] = cfg.userAccessToken;
  if (cfg.adminAuth) headers['x-admin-auth'] = cfg.adminAuth;

  const res = await fetch(url, { ...init, headers });
  const text = await res.text();
  if (!res.ok) {
    let msg = text || `HTTP ${res.status}`;
    try {
      const parsed = JSON.parse(text);
      if (parsed?.message) msg = parsed.message;
      else if (parsed?.error) msg = parsed.error;
    } catch {
      /* plain text error */
    }
    throw new Error(msg);
  }
  if (!text) return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

export const tempMailApi = {
  // ---- Public / Open API ----
  getOpenSettings(cfg: ApiClientConfig) {
    return request<OpenSettings>(cfg, '/open_api/settings');
  },

  async verifyAdminLogin(cfg: ApiClientConfig, rawPassword: string, cfToken?: string) {
    return request<{ status?: string }>(cfg, '/open_api/admin_login', {
      method: 'POST',
      body: JSON.stringify({
        password: await hashPassword(rawPassword),
        ...(cfToken ? { cf_token: cfToken } : {}),
      }),
    });
  },

  // ---- Mailbox API (/api/*) ----
  createAddress(
    cfg: ApiClientConfig,
    params: { name?: string; domain: string; expiresAt?: string; cfToken?: string },
  ) {
    return request<{ jwt: string; address: string; password?: string }>(cfg, '/api/new_address', {
      method: 'POST',
      body: JSON.stringify({
        name: params.name || '',
        domain: params.domain,
        ...(params.expiresAt ? { expiresAt: params.expiresAt } : {}),
        ...(params.cfToken ? { cf_token: params.cfToken } : {}),
      }),
    });
  },

  async loginAddress(cfg: ApiClientConfig, email: string, rawPassword: string, cfToken?: string) {
    return request<{ jwt: string; address: string }>(cfg, '/api/address_login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password: await hashPassword(rawPassword),
        ...(cfToken ? { cf_token: cfToken } : {}),
      }),
    });
  },

  async changeAddressPassword(cfg: ApiClientConfig, rawPassword: string) {
    return request<{ success: boolean }>(cfg, '/api/address_change_password', {
      method: 'POST',
      body: JSON.stringify({ new_password: await hashPassword(rawPassword) }),
    });
  },

  getMailboxSettings(cfg: ApiClientConfig) {
    return request<MailboxSettings>(cfg, '/api/settings');
  },

  getSendBalance(cfg: ApiClientConfig) {
    return request<{ send_balance: number }>(cfg, '/api/send_balance');
  },

  listMails(cfg: ApiClientConfig, limit = 30, offset = 0) {
    return request<{ results: RawMailRow[]; count: number }>(
      cfg,
      `/api/mails?limit=${limit}&offset=${offset}`,
    );
  },

  deleteMail(cfg: ApiClientConfig, id: number | string) {
    return request<{ success: boolean }>(cfg, `/api/mails/${id}`, { method: 'DELETE' });
  },

  setMailReadStatus(cfg: ApiClientConfig, id: number | string, isUnread: boolean) {
    return request<{ success: boolean }>(cfg, `/api/mails/${id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ isUnread }),
    });
  },

  clearInbox(cfg: ApiClientConfig) {
    return request<{ success: boolean }>(cfg, '/api/clear_inbox', { method: 'DELETE' });
  },

  clearSentItems(cfg: ApiClientConfig) {
    return request<{ success: boolean }>(cfg, '/api/clear_sent_items', { method: 'DELETE' });
  },

  deleteAddress(cfg: ApiClientConfig) {
    return request<{ success: boolean }>(cfg, '/api/delete_address', { method: 'DELETE' });
  },

  sendMail(
    cfg: ApiClientConfig,
    payload: {
      from_name: string;
      to_name: string;
      to_mail: string;
      subject: string;
      content: string;
      is_html: boolean;
      in_reply_to?: string;
      references?: string;
    },
  ) {
    return request<{ status: string }>(cfg, '/api/send_mail', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  listSendbox(cfg: ApiClientConfig, limit = 30, offset = 0) {
    return request<{ results: SendboxItem[]; count: number }>(
      cfg,
      `/api/sendbox?limit=${limit}&offset=${offset}`,
    );
  },

  deleteSendboxItem(cfg: ApiClientConfig, id: number | string) {
    return request<{ success: boolean }>(cfg, `/api/sendbox/${id}`, { method: 'DELETE' });
  },

  summarizeMail(
    cfg: ApiClientConfig,
    mailId: number | string,
    payload: { subject: string; text: string },
  ) {
    return request<{ summary?: string; result?: string; text?: string }>(
      cfg,
      `/api/mails/${mailId}/summarize`,
      {
        method: 'POST',
        body: JSON.stringify({
          subject: payload.subject,
          text: payload.text,
        }),
      },
    );
  },

  translateMail(
    cfg: ApiClientConfig,
    mailId: number | string,
    payload: {
      subject: string;
      text?: string;
      html?: string;
      targetLanguage: string;
    },
  ) {
    const body: Record<string, string> = {
      subject: payload.subject,
      targetLanguage: payload.targetLanguage,
    };
    if (payload.html !== undefined) {
      body.html = payload.html;
      body.format = 'html';
    } else {
      body.text = payload.text ?? '';
      body.format = 'text';
    }
    return request<{ translation?: string; html?: string; text?: string; result?: string }>(
      cfg,
      `/api/mails/${mailId}/translate`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );
  },

  getAutoReply(cfg: ApiClientConfig) {
    return request<AutoReplyConfig>(cfg, '/api/auto_reply');
  },

  saveAutoReply(cfg: ApiClientConfig, data: AutoReplyConfig) {
    return request<unknown>(cfg, '/api/auto_reply', {
      method: 'POST',
      body: JSON.stringify({ auto_reply: data }),
    });
  },

  getWebhook(cfg: ApiClientConfig) {
    return request<WebhookConfig>(cfg, '/api/webhook/settings');
  },

  saveWebhook(cfg: ApiClientConfig, data: WebhookConfig) {
    return request<unknown>(cfg, '/api/webhook/settings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // ---- User System API (/user_api/*) ----
  getUserOpenSettings(cfg: ApiClientConfig) {
    return request<UserOpenSettings>(cfg, '/user_api/open_settings');
  },

  getUserSettings(cfg: ApiClientConfig) {
    return request<UserSettings>(cfg, '/user_api/settings');
  },

  sendUserVerifyCode(cfg: ApiClientConfig, email: string, cfToken?: string) {
    return request<{ success: boolean }>(cfg, '/user_api/verify_code', {
      method: 'POST',
      body: JSON.stringify({
        email,
        ...(cfToken ? { cf_token: cfToken } : {}),
      }),
    });
  },

  async registerUser(
    cfg: ApiClientConfig,
    email: string,
    rawPassword: string,
    code?: string,
    cfToken?: string,
  ) {
    return request<{ success: boolean }>(cfg, '/user_api/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password: await hashPassword(rawPassword),
        ...(code ? { code } : {}),
        ...(cfToken ? { cf_token: cfToken } : {}),
      }),
    });
  },

  async loginUser(cfg: ApiClientConfig, email: string, rawPassword: string, cfToken?: string) {
    return request<{ jwt: string }>(cfg, '/user_api/login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password: await hashPassword(rawPassword),
        ...(cfToken ? { cf_token: cfToken } : {}),
      }),
    });
  },

  listBoundAddresses(cfg: ApiClientConfig, limit = 50, offset = 0, query = '') {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (query) q.set('query', query);
    return request<{ results: BoundAddress[]; count: number }>(cfg, `/user_api/bind_address?${q}`);
  },

  bindCurrentAddress(cfg: ApiClientConfig) {
    return request<{ success: boolean }>(cfg, '/user_api/bind_address', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  getBoundAddressJwt(cfg: ApiClientConfig, addressId: number) {
    return request<{ jwt: string }>(cfg, `/user_api/bind_address_jwt/${addressId}`);
  },

  unbindAddress(cfg: ApiClientConfig, addressId: number) {
    return request<{ success: boolean }>(cfg, '/user_api/unbind_address', {
      method: 'POST',
      body: JSON.stringify({ address_id: addressId }),
    });
  },

  transferAddress(cfg: ApiClientConfig, addressId: number, targetUserEmail: string) {
    return request<{ success: boolean }>(cfg, '/user_api/transfer_address', {
      method: 'POST',
      body: JSON.stringify({ address_id: addressId, target_user_email: targetUserEmail }),
    });
  },

  listUserMails(cfg: ApiClientConfig, limit = 30, offset = 0, address = '') {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (address) q.set('address', address);
    return request<{ results: RawMailRow[]; count: number }>(cfg, `/user_api/mails?${q}`);
  },

  deleteUserMail(cfg: ApiClientConfig, id: number | string) {
    return request<{ success: boolean }>(cfg, `/user_api/mails/${id}`, { method: 'DELETE' });
  },

  listUserSendbox(cfg: ApiClientConfig, limit = 30, offset = 0) {
    return request<{ results: SendboxItem[]; count: number }>(
      cfg,
      `/user_api/sendbox?limit=${limit}&offset=${offset}`,
    );
  },

  // ---- Admin API (/admin/*) ----
  getAdminStatistics(cfg: ApiClientConfig, days = 7) {
    const now = new Date();
    const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
    const from = new Date(to.getTime() - days * 86400 * 1000);
    const fmt = (d: Date) => `${d.toISOString().slice(0, 10)} 00:00:00`;
    const q = new URLSearchParams({
      from: fmt(from),
      to: fmt(to),
      granularity: 'day',
      includeTotals: 'true',
    });
    return request<AdminStatistics>(cfg, `/admin/statistics?${q}`);
  },

  adminListAddresses(cfg: ApiClientConfig, limit = 20, offset = 0, query = '') {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (query) q.set('query', query);
    return request<{ results: AdminAddressRow[]; count: number }>(cfg, `/admin/address?${q}`);
  },

  adminCreateAddress(cfg: ApiClientConfig, name: string, domain: string) {
    return request<{ jwt: string; address: string; password?: string }>(cfg, '/admin/new_address', {
      method: 'POST',
      body: JSON.stringify({ name, domain, enablePrefix: false }),
    });
  },

  adminShowAddressJwt(cfg: ApiClientConfig, id: number) {
    return request<{ jwt: string }>(cfg, `/admin/show_password/${id}`);
  },

  async adminResetAddressPassword(cfg: ApiClientConfig, id: number, rawPassword: string) {
    return request<{ success: boolean }>(cfg, `/admin/address/${id}/reset_password`, {
      method: 'POST',
      body: JSON.stringify({ password: await hashPassword(rawPassword) }),
    });
  },

  adminClearInbox(cfg: ApiClientConfig, id: number) {
    return request<{ success: boolean }>(cfg, `/admin/clear_inbox/${id}`, { method: 'DELETE' });
  },

  adminClearSent(cfg: ApiClientConfig, id: number) {
    return request<{ success: boolean }>(cfg, `/admin/clear_sent_items/${id}`, { method: 'DELETE' });
  },

  adminDeleteAddress(cfg: ApiClientConfig, id: number) {
    return request<{ success: boolean }>(cfg, `/admin/delete_address/${id}`, { method: 'DELETE' });
  },

  adminListMails(cfg: ApiClientConfig, limit = 20, offset = 0, address = '', unknownOnly = false) {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (address && !unknownOnly) q.set('address', address);
    return request<{ results: RawMailRow[]; count: number }>(
      cfg,
      `${unknownOnly ? '/admin/mails_unknow' : '/admin/mails'}?${q}`,
    );
  },

  adminDeleteMail(cfg: ApiClientConfig, id: number | string) {
    return request<{ success: boolean }>(cfg, `/admin/mails/${id}`, { method: 'DELETE' });
  },

  adminListSendbox(cfg: ApiClientConfig, limit = 20, offset = 0, address = '') {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (address) q.set('address', address);
    return request<{ results: SendboxItem[]; count: number }>(cfg, `/admin/sendbox?${q}`);
  },

  adminDeleteSendbox(cfg: ApiClientConfig, id: number | string) {
    return request<{ success: boolean }>(cfg, `/admin/sendbox/${id}`, { method: 'DELETE' });
  },

  adminSendMail(
    cfg: ApiClientConfig,
    payload: {
      from_name: string;
      from_mail: string;
      to_name: string;
      to_mail: string;
      subject: string;
      content: string;
      is_html: boolean;
      in_reply_to?: string;
      references?: string;
    },
  ) {
    return request<{ status: string }>(cfg, '/admin/send_mail', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminListSenders(cfg: ApiClientConfig, limit = 20, offset = 0, address = '') {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (address) q.set('address', address);
    return request<{ results: AdminSenderRow[]; count: number }>(cfg, `/admin/address_sender?${q}`);
  },

  adminUpdateSender(
    cfg: ApiClientConfig,
    payload: { address_id: number; address: string; balance: number; enabled: boolean },
  ) {
    return request<{ success: boolean }>(cfg, '/admin/address_sender', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminDeleteSender(cfg: ApiClientConfig, id: number) {
    return request<{ success: boolean }>(cfg, `/admin/address_sender/${id}`, { method: 'DELETE' });
  },

  adminListUsers(cfg: ApiClientConfig, limit = 20, offset = 0, query = '') {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (query) q.set('query', query);
    return request<{ results: AdminUserRow[]; count: number }>(cfg, `/admin/users?${q}`);
  },

  async adminCreateUser(cfg: ApiClientConfig, email: string, rawPassword: string) {
    return request<{ success: boolean }>(cfg, '/admin/users', {
      method: 'POST',
      body: JSON.stringify({ email, password: await hashPassword(rawPassword) }),
    });
  },

  async adminResetUserPassword(cfg: ApiClientConfig, userId: number, rawPassword: string) {
    return request<{ success: boolean }>(cfg, `/admin/users/${userId}/reset_password`, {
      method: 'POST',
      body: JSON.stringify({ password: await hashPassword(rawPassword) }),
    });
  },

  adminDeleteUser(cfg: ApiClientConfig, userId: number) {
    return request<{ success: boolean }>(cfg, `/admin/users/${userId}`, { method: 'DELETE' });
  },

  adminGetRoles(cfg: ApiClientConfig) {
    return request<{ role: string; prefix?: string }[]>(cfg, '/admin/user_roles');
  },

  adminUpdateUserRole(cfg: ApiClientConfig, userId: number, roleText: string) {
    return request<{ success: boolean }>(cfg, '/admin/user_roles', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, role_text: roleText }),
    });
  },

  adminBindAddressToUser(cfg: ApiClientConfig, userEmail: string, address: string) {
    return request<{ success: boolean }>(cfg, '/admin/users/bind_address', {
      method: 'POST',
      body: JSON.stringify({ user_email: userEmail, address }),
    });
  },

  adminGetAccountSettings(cfg: ApiClientConfig) {
    return request<Record<string, unknown>>(cfg, '/admin/account_settings');
  },

  adminSaveAccountSettings(cfg: ApiClientConfig, data: Record<string, unknown>) {
    return request<{ success: boolean }>(cfg, '/admin/account_settings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  adminCleanup(cfg: ApiClientConfig, cleanType: string, cleanDays: number) {
    return request<{ success: boolean }>(cfg, '/admin/cleanup', {
      method: 'POST',
      body: JSON.stringify({ cleanType, cleanDays }),
    });
  },

  adminGetWorkerConfig(cfg: ApiClientConfig) {
    return request<Record<string, unknown>>(cfg, '/admin/worker/configs');
  },

  adminInitTelegramWebhook(cfg: ApiClientConfig) {
    return request<{ message: string }>(cfg, '/admin/telegram/init', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
};
