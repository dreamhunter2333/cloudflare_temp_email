import React, { useEffect, useState } from 'react';
import { Copy, KeyRound, Save, Trash2 } from 'lucide-react';
import type { ApiClientConfig } from '../lib/api';
import { tempMailApi } from '../lib/api';
import type { AutoReplyConfig, Lang, OpenSettings, ThemeMode, WebhookConfig } from '../lib/types';
import { MiuixCard, MiuixSwitch } from './MiuixUI';

export function SettingsView({
  lang,
  themeMode,
  apiBase,
  siteAuth,
  jwt,
  address,
  openSettings,
  apiCfg,
  onChangeLang,
  onChangeTheme,
  onSaveConnection,
  onClearInbox,
  onClearSent,
  onDeleteMailbox,
  onToast,
}: {
  lang: Lang;
  themeMode: ThemeMode;
  apiBase: string;
  siteAuth: string;
  jwt: string;
  address: string;
  openSettings: OpenSettings | null;
  apiCfg: ApiClientConfig;
  onChangeLang: (l: Lang) => void;
  onChangeTheme: (m: ThemeMode) => void;
  onSaveConnection: (base: string, auth: string) => void;
  onClearInbox: () => void;
  onClearSent: () => void;
  onDeleteMailbox: () => void;
  onToast: (msg: string) => void;
}) {
  const [baseInput, setBaseInput] = useState(apiBase);
  const [authInput, setAuthInput] = useState(siteAuth);
  const [newPassword, setNewPassword] = useState('');

  const [autoReply, setAutoReply] = useState<AutoReplyConfig>({
    enabled: false,
    name: '',
    subject: '',
    message: '',
    source_prefix: '',
  });
  const [webhook, setWebhook] = useState<WebhookConfig>({
    enabled: false,
    url: '',
    method: 'POST',
    headers: '{}',
    body: '{}',
  });

  useEffect(() => {
    setBaseInput(apiBase);
    setAuthInput(siteAuth);
  }, [apiBase, siteAuth]);

  useEffect(() => {
    if (!jwt) return;
    if (openSettings?.enableAutoReply) {
      tempMailApi.getAutoReply(apiCfg).then((res) => {
        if (res) setAutoReply((prev) => ({ ...prev, ...res }));
      }).catch(() => {});
    }
    if (openSettings?.enableWebhook) {
      tempMailApi.getWebhook(apiCfg).then((res) => {
        if (res) setWebhook((prev) => ({ ...prev, ...res }));
      }).catch(() => {});
    }
  }, [jwt, openSettings?.enableAutoReply, openSettings?.enableWebhook]);

  const handleChangePassword = async () => {
    if (!newPassword.trim()) return;
    try {
      await tempMailApi.changeAddressPassword(apiCfg, newPassword.trim());
      setNewPassword('');
      onToast(lang === 'zh' ? '邮箱密码修改成功' : 'Mailbox password updated');
    } catch (e: unknown) {
      onToast(e instanceof Error ? e.message : 'Update failed');
    }
  };

  return (
    <div className="stage-scroll">
      <div className="stage-container" style={{ maxWidth: 860 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>{lang === 'zh' ? '偏好与邮箱设置' : 'Settings'}</h2>

        {/* Appearance */}
        <MiuixCard>
          <div className="miuix-pref-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 15.5 }}>{lang === 'zh' ? '外观模式' : 'Theme'}</div>
              <div style={{ fontSize: 13.5, color: 'var(--miuix-on-surface-summary)', marginTop: 3 }}>
                {lang === 'zh' ? '支持浅色、深色或跟随系统自动切换' : 'Light, dark, or follow OS'}
              </div>
            </div>
            <div className="miuix-segmented">
              {(['system', 'light', 'dark'] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`miuix-segmented-btn ${themeMode === mode ? 'active' : ''}`}
                  onClick={() => onChangeTheme(mode)}
                >
                  {mode === 'system'
                    ? lang === 'zh' ? '系统' : 'System'
                    : mode === 'light'
                    ? lang === 'zh' ? '浅色' : 'Light'
                    : lang === 'zh' ? '深色' : 'Dark'}
                </button>
              ))}
            </div>
          </div>

          <div className="miuix-pref-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: 15.5 }}>{lang === 'zh' ? '界面语言' : 'Language'}</div>
            </div>
            <div className="miuix-segmented">
              <button
                type="button"
                className={`miuix-segmented-btn ${lang === 'zh' ? 'active' : ''}`}
                onClick={() => onChangeLang('zh')}
              >
                中文
              </button>
              <button
                type="button"
                className={`miuix-segmented-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => onChangeLang('en')}
              >
                English
              </button>
            </div>
          </div>
        </MiuixCard>

        {/* Mailbox Credential & Password */}
        {address && (
          <MiuixCard>
            <div className="miuix-pref-row">
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 15.5 }}>{lang === 'zh' ? '当前邮箱凭证 (JWT)' : 'Current Mailbox JWT'}</div>
                <div style={{ fontSize: 14, color: 'var(--miuix-on-surface-summary)', marginTop: 3 }}>
                  {address}
                </div>
              </div>
              <button
                type="button"
                className="miuix-btn miuix-btn-outline miuix-btn-sm"
                onClick={async () => {
                  await navigator.clipboard.writeText(jwt);
                  onToast(lang === 'zh' ? '已复制 JWT' : 'JWT copied');
                }}
              >
                <Copy size={14} />
                {lang === 'zh' ? '复制 JWT' : 'Copy JWT'}
              </button>
            </div>

            {openSettings?.enableAddressPassword && (
              <div className="miuix-pref-row" style={{ flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15.5 }}>{lang === 'zh' ? '修改邮箱密码' : 'Change Mailbox Password'}</div>
                  <div style={{ fontSize: 13.5, color: 'var(--miuix-on-surface-summary)', marginTop: 3 }}>
                    {lang === 'zh' ? '可用于下次直接通过邮箱+密码登录' : 'Used for email + password login'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    className="miuix-input"
                    type="password"
                    style={{ width: 210, height: 36, minHeight: 36, padding: '0 12px' }}
                    placeholder={lang === 'zh' ? '输入新密码' : 'New password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button type="button" className="miuix-btn miuix-btn-primary miuix-btn-sm" onClick={handleChangePassword}>
                    <KeyRound size={14} />
                    {lang === 'zh' ? '更新' : 'Update'}
                  </button>
                </div>
              </div>
            )}

            {openSettings?.enableUserDeleteEmail && (
              <div className="miuix-pref-row" style={{ flexWrap: 'wrap' }}>
                <div style={{ fontWeight: 600, fontSize: 15.5 }}>{lang === 'zh' ? '危险操作' : 'Danger Zone'}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="miuix-btn miuix-btn-outline miuix-btn-sm" onClick={onClearInbox}>
                    {lang === 'zh' ? '清空收件箱' : 'Clear Inbox'}
                  </button>
                  <button type="button" className="miuix-btn miuix-btn-outline miuix-btn-sm" onClick={onClearSent}>
                    {lang === 'zh' ? '清空发件箱' : 'Clear Sent'}
                  </button>
                  <button type="button" className="miuix-btn miuix-btn-danger miuix-btn-sm" onClick={onDeleteMailbox}>
                    <Trash2 size={13} />
                    {lang === 'zh' ? '删除邮箱' : 'Delete Mailbox'}
                  </button>
                </div>
              </div>
            )}
          </MiuixCard>
        )}

        {/* Auto Reply */}
        {address && openSettings?.enableAutoReply && (
          <MiuixCard padded>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontWeight: 700, fontSize: 16 }}>{lang === 'zh' ? '自动回复' : 'Auto Reply'}</span>
              <MiuixSwitch checked={autoReply.enabled} onChange={(enabled) => setAutoReply({ ...autoReply, enabled })} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                className="miuix-input"
                placeholder={lang === 'zh' ? '发件人过滤（留空匹配全部，支持 /regex/）' : 'Source filter (blank = all)'}
                value={autoReply.source_prefix}
                onChange={(e) => setAutoReply({ ...autoReply, source_prefix: e.target.value })}
              />
              <input
                className="miuix-input"
                placeholder={lang === 'zh' ? '回复主题' : 'Reply subject'}
                value={autoReply.subject}
                onChange={(e) => setAutoReply({ ...autoReply, subject: e.target.value })}
              />
              <textarea
                className="miuix-textarea"
                style={{ minHeight: 88 }}
                placeholder={lang === 'zh' ? '自动回复内容' : 'Auto-reply message'}
                value={autoReply.message}
                onChange={(e) => setAutoReply({ ...autoReply, message: e.target.value })}
              />
              <div>
                <button
                  type="button"
                  className="miuix-btn miuix-btn-primary miuix-btn-sm"
                  onClick={async () => {
                    try {
                      await tempMailApi.saveAutoReply(apiCfg, autoReply);
                      onToast(lang === 'zh' ? '已保存自动回复' : 'Saved');
                    } catch (e: unknown) {
                      onToast(e instanceof Error ? e.message : 'Save failed');
                    }
                  }}
                >
                  <Save size={13} />
                  {lang === 'zh' ? '保存' : 'Save'}
                </button>
              </div>
            </div>
          </MiuixCard>
        )}

        {/* Webhook */}
        {address && openSettings?.enableWebhook && (
          <MiuixCard padded>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontWeight: 700, fontSize: 16 }}>Webhook</span>
              <MiuixSwitch checked={webhook.enabled} onChange={(enabled) => setWebhook({ ...webhook, enabled })} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                className="miuix-input"
                placeholder="https://example.com/webhook"
                value={webhook.url}
                onChange={(e) => setWebhook({ ...webhook, url: e.target.value })}
              />
              <div>
                <button
                  type="button"
                  className="miuix-btn miuix-btn-primary miuix-btn-sm"
                  onClick={async () => {
                    try {
                      await tempMailApi.saveWebhook(apiCfg, webhook);
                      onToast(lang === 'zh' ? '已保存 Webhook' : 'Saved');
                    } catch (e: unknown) {
                      onToast(e instanceof Error ? e.message : 'Save failed');
                    }
                  }}
                >
                  <Save size={13} />
                  {lang === 'zh' ? '保存' : 'Save'}
                </button>
              </div>
            </div>
          </MiuixCard>
        )}

        {/* Advanced Connection */}
        <MiuixCard padded>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>
            {lang === 'zh' ? '连接配置（高级）' : 'Connection (Advanced)'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '后端 API 地址' : 'API Base URL'}</label>
              <input
                className="miuix-input"
                placeholder={lang === 'zh' ? '留空默认使用当前域名同源代理（推荐）' : 'Leave blank for same-origin proxy (recommended)'}
                value={baseInput}
                onChange={(e) => setBaseInput(e.target.value)}
              />
            </div>
            <div>
              <label className="miuix-label">{lang === 'zh' ? '站点访问密码（如站点开启了密码保护）' : 'Site Password (x-custom-auth)'}</label>
              <input
                className="miuix-input"
                type="password"
                placeholder="Optional"
                value={authInput}
                onChange={(e) => setAuthInput(e.target.value)}
              />
            </div>
            <div>
              <button
                type="button"
                className="miuix-btn miuix-btn-dark miuix-btn-sm"
                onClick={() => onSaveConnection(baseInput.trim(), authInput)}
              >
                <Save size={13} />
                {lang === 'zh' ? '保存连接' : 'Save Connection'}
              </button>
            </div>
          </div>
        </MiuixCard>
      </div>
    </div>
  );
}
