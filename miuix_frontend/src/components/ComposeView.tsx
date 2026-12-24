import React, { useEffect, useRef, useState } from 'react';
import { Eye, Link2, Send, X } from 'lucide-react';
import type { ApiClientConfig } from '../lib/api';
import { tempMailApi } from '../lib/api';
import { sanitizeEmailHtml } from '../lib/mail';
import type { ComposeDraft, Lang } from '../lib/types';
import { MiuixCard } from './MiuixUI';

export function ComposeView({
  lang,
  apiCfg,
  address,
  draft,
  draftVersion,
  sending,
  onChangeDraft,
  onSendStart,
  onSendEnd,
  onSent,
  onToast,
}: {
  lang: Lang;
  apiCfg: ApiClientConfig;
  address: string;
  draft: ComposeDraft;
  draftVersion: number;
  sending: boolean;
  onChangeDraft: (next: ComposeDraft) => void;
  onSendStart: (submittedVersion: number, mailboxKey: string) => boolean;
  onSendEnd: (submittedVersion: number, mailboxKey: string) => void;
  onSent: (submittedVersion: number, sentContext: { address: string; apiBase: string; jwt: string }) => void;
  onToast: (msg: string) => void;
}) {
  const [preview, setPreview] = useState(false);
  const [sendBalance, setSendBalance] = useState<number | 'error' | null>(null);
  const [balanceRetry, setBalanceRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setSendBalance(null);
    tempMailApi.getSendBalance(apiCfg).then(
      ({ send_balance }) => { if (active) setSendBalance(send_balance); },
      () => { if (active) setSendBalance('error'); },
    );
    return () => { active = false; };
  }, [apiCfg, address, balanceRetry]);
  const latestVersionRef = useRef(draftVersion);
  latestVersionRef.current = draftVersion;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!draft.toMail.trim() || !draft.subject.trim() || !draft.content.trim()) {
      onToast(lang === 'zh' ? '请填写收件人、主题和正文' : 'Recipient, subject, and body are required');
      return;
    }
    const submittedVersion = draftVersion;
    const sendCfg = apiCfg;
    const sentContext = {
      address,
      apiBase: sendCfg.apiBase,
      jwt: sendCfg.jwt,
    };
    const mailboxKey = `${(sendCfg.apiBase || '').trim().replace(/\/+$/, '')}|${address.trim().toLowerCase()}`;
    if (!onSendStart(submittedVersion, mailboxKey)) return;
    const payload = {
      from_name: draft.fromName.trim(),
      to_name: draft.toName.trim(),
      to_mail: draft.toMail.trim(),
      subject: draft.subject.trim(),
      content: draft.content,
      is_html: draft.isHtml,
      ...(draft.inReplyTo ? { in_reply_to: draft.inReplyTo } : {}),
      ...(draft.references ? { references: draft.references } : {}),
    };
    try {
      await tempMailApi.sendMail(sendCfg, payload);
      onToast(lang === 'zh' ? '邮件发送成功' : 'Email sent');
      if (latestVersionRef.current === submittedVersion) {
        setPreview(false);
      }
      onSent(submittedVersion, sentContext);
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : 'Send failed');
    } finally {
      onSendEnd(submittedVersion, mailboxKey);
    }
  };

  return (
    <div className="stage-scroll">
      <div className="stage-container" style={{ maxWidth: 880 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700 }}>{lang === 'zh' ? '撰写邮件' : 'Compose Mail'}</h2>
            <div style={{ fontSize: 14, color: 'var(--miuix-on-surface-summary)', marginTop: 4 }}>
              <span style={{ fontWeight: 500 }}>{address}</span> ·{' '}
              {lang === 'zh' ? '发件额度' : 'Quota'}: {sendBalance === 'error' ? (
                <>
                  <span role="alert">{lang === 'zh' ? '加载失败' : 'Failed to load'}</span>{' '}
                  <button type="button" className="miuix-btn miuix-btn-outline miuix-btn-sm" onClick={() => setBalanceRetry(n => n + 1)}>
                    {lang === 'zh' ? '重试' : 'Retry'}
                  </button>
                </>
              ) : (
                <span className="miuix-tabular">{sendBalance == null ? '…' : sendBalance < 0 ? '∞' : sendBalance}</span>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="miuix-segmented">
              <button
                type="button"
                className={`miuix-segmented-btn ${!draft.isHtml ? 'active' : ''}`}
                onClick={() => {
                  onChangeDraft({ ...draft, isHtml: false });
                  setPreview(false);
                }}
              >
                {lang === 'zh' ? '纯文本' : 'Plain Text'}
              </button>
              <button
                type="button"
                className={`miuix-segmented-btn ${draft.isHtml ? 'active' : ''}`}
                onClick={() => onChangeDraft({ ...draft, isHtml: true })}
              >
                HTML
              </button>
            </div>
            {draft.isHtml && (
              <button
                type="button"
                className={`miuix-btn miuix-btn-sm ${preview ? 'miuix-btn-tinted' : 'miuix-btn-outline'}`}
                onClick={() => setPreview((v) => !v)}
              >
                <Eye size={13} />
                {lang === 'zh' ? '预览' : 'Preview'}
              </button>
            )}
          </div>
        </div>

        {draft.inReplyTo && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 14px',
              borderRadius: 11,
              background: 'var(--miuix-tertiary-container)',
              color: 'var(--miuix-on-tertiary-container)',
              fontSize: 12.5,
              fontWeight: 500,
            }}
          >
            <Link2 size={15} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {lang === 'zh' ? '正在回复邮件：' : 'Replying to: '}
              <code className="miuix-mono">{draft.inReplyTo}</code>
            </span>
            <button
              type="button"
              className="miuix-btn miuix-btn-ghost miuix-btn-sm"
              onClick={() => onChangeDraft({ ...draft, inReplyTo: '', references: '' })}
            >
              <X size={13} />
              {lang === 'zh' ? '清除标记' : 'Clear'}
            </button>
          </div>
        )}

        <MiuixCard padded>
          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="miuix-label">{lang === 'zh' ? '收件人邮箱' : 'To Email'}</label>
                <input
                  className="miuix-input"
                  type="email"
                  required
                  placeholder="recipient@example.com"
                  value={draft.toMail}
                  onChange={(e) => onChangeDraft({ ...draft, toMail: e.target.value })}
                />
              </div>
              <div>
                <label className="miuix-label">{lang === 'zh' ? '收件人名称（可选）' : 'To Name'}</label>
                <input
                  className="miuix-input"
                  placeholder="Alice"
                  value={draft.toName}
                  onChange={(e) => onChangeDraft({ ...draft, toName: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
              <div>
                <label className="miuix-label">{lang === 'zh' ? '发件人显示名（可选）' : 'From Name'}</label>
                <input
                  className="miuix-input"
                  placeholder="My Name"
                  value={draft.fromName}
                  onChange={(e) => onChangeDraft({ ...draft, fromName: e.target.value })}
                />
              </div>
              <div>
                <label className="miuix-label">{lang === 'zh' ? '邮件主题' : 'Subject'}</label>
                <input
                  className="miuix-input"
                  required
                  placeholder={lang === 'zh' ? '输入主题' : 'Subject'}
                  value={draft.subject}
                  onChange={(e) => onChangeDraft({ ...draft, subject: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="miuix-label">{lang === 'zh' ? '正文内容' : 'Body'}</label>
              {preview && draft.isHtml ? (
                <div
                  style={{
                    minHeight: 220,
                    padding: 16,
                    borderRadius: 10,
                    border: '1px solid var(--miuix-border)',
                    background: '#ffffff',
                    color: '#111827',
                  }}
                  dangerouslySetInnerHTML={{ __html: sanitizeEmailHtml(draft.content) }}
                />
              ) : (
                <textarea
                  className="miuix-textarea"
                  required
                  rows={12}
                  placeholder={lang === 'zh' ? '输入正文内容...' : 'Write your message...'}
                  value={draft.content}
                  onChange={(e) => onChangeDraft({ ...draft, content: e.target.value })}
                />
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="submit" className="miuix-btn miuix-btn-dark" disabled={sending}>
                <Send size={14} />
                {sending
                  ? lang === 'zh' ? '发送中...' : 'Sending...'
                  : lang === 'zh' ? '发送邮件' : 'Send Email'}
              </button>
            </div>
          </form>
        </MiuixCard>
      </div>
    </div>
  );
}
