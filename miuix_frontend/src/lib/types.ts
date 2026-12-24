export type ThemeMode = 'system' | 'light' | 'dark';
export type Lang = 'zh' | 'en';
export type MainTab = 'inbox' | 'compose' | 'sendbox' | 'user' | 'settings';
export type AdminTab = 'overview' | 'addresses' | 'mails' | 'sendbox' | 'senders' | 'users' | 'system';
export type AppRoute = 'main' | 'admin';

export interface OpenSettings {
  title?: string;
  prefix?: string;
  domains: string[];
  defaultDomains?: string[];
  domainLabels?: string[];
  needAuth?: boolean;
  disableUserSystem?: boolean;
  enableUserCreateEmail?: boolean;
  disableAnonymousUserCreateEmail?: boolean;
  enableUserDeleteEmail?: boolean;
  enableAutoReply?: boolean;
  enableWebhook?: boolean;
  enableMailReadStatus?: boolean;
  enableAddressPassword?: boolean;
  addressPasswordLoginOnly?: boolean;
  enableAddressExpiry?: boolean;
  enableSendMail?: boolean;
  disableAdminPasswordCheck?: boolean;
  cfTurnstileSiteKey?: string;
  enableGlobalTurnstileCheck?: boolean;
  announcement?: string;
  version?: string;
}

export interface UserOpenSettings {
  enable: boolean;
  enableMailVerify: boolean;
  oauth2ClientIDs?: { clientID: string; name: string; icon?: string }[];
}

export interface UserSettings {
  user_id?: number;
  user_email?: string;
  is_admin?: boolean;
  access_token?: string | null;
  new_user_token?: string | null;
  user_role?: { role: string; is_global?: boolean; prefix?: string } | null;
}

export interface BoundAddress {
  id: number;
  name: string;
  mail_count: number;
  send_count: number;
  created_at: string;
  updated_at?: string;
  expires_at?: string | null;
}

export interface MailboxSettings {
  address: string;
  send_balance: number;
  enableMailProcessing?: boolean;
  enableCustomMailProcessing?: boolean;
  new_address_token?: string;
}

export interface SavedMailbox {
  address: string;
  jwt: string;
  password?: string;
  createdAt: string;
}

export interface RawMailRow {
  id: number | string;
  source: string;
  address: string;
  raw: string;
  metadata?: string | null;
  is_unread?: number | boolean;
  created_at: string;
}

export interface ParsedAttachment {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  blob: Blob;
}

export interface ParsedMail {
  id: number | string;
  source: string;
  originalSource: string;
  replyToAddress: string;
  replyToName: string;
  address: string;
  subject: string;
  text: string;
  html: string;
  messageId: string;
  inReplyTo: string;
  references: string;
  raw: string;
  isUnread: boolean;
  createdAt: string;
  attachments: ParsedAttachment[];
  aiExtract?: {
    type?: string;
    result?: string;
  };
}

export interface ComposeDraft {
  fromName: string;
  toName: string;
  toMail: string;
  subject: string;
  content: string;
  isHtml: boolean;
  inReplyTo: string;
  references: string;
}

export interface SendboxItem {
  id: number | string;
  address: string;
  raw: string;
  created_at: string;
  parsed?: {
    to_mail?: string;
    to_name?: string;
    from_name?: string;
    subject?: string;
    content?: string;
    is_html?: boolean;
    in_reply_to?: string;
    references?: string;
  };
}

export interface AutoReplyConfig {
  enabled: boolean;
  name: string;
  subject: string;
  message: string;
  source_prefix: string;
}

export interface WebhookConfig {
  enabled: boolean;
  url: string;
  method: string;
  headers: string;
  body: string;
  filter?: unknown;
  [key: string]: unknown;
}

export interface AdminStatistics {
  totals: {
    mailCount: number;
    addressCount: number;
    activeAddressCount7days?: number;
    activeAddressCount30days?: number;
    sendMailCount: number;
    userCount: number;
    activeUserCount7days?: number;
    activeUserCount30days?: number;
  };
  trends?: {
    mailCount: { day: string; count: number }[];
    addressCount: { day: string; count: number }[];
    userCount: { day: string; count: number }[];
    sendMailCount: { day: string; count: number }[];
  };
}

export interface AdminAddressRow {
  id: number;
  name: string;
  created_at: string;
  updated_at?: string;
  source_meta?: string;
  expires_at?: string | null;
  mail_count: number;
  send_count: number;
}

export interface AdminUserRow {
  id: number;
  user_email: string;
  role_text?: string | null;
  address_count: number;
  created_at: string;
  updated_at?: string;
}

export interface AdminSenderRow {
  id: number;
  mailbox_id: number;
  review_status?: string | null;
  address: string;
  balance: number;
  enabled: number;
  created_at: string;
}
