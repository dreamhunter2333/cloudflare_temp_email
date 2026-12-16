import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Copy,
  Download,
  Forward,
  Languages,
  Mail,
  MailOpen,
  Maximize2,
  Minimize2,
  Paperclip,
  Reply,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ApiClientConfig } from '../lib/api';
import { tempMailApi } from '../lib/api';
import { downloadBlob, formatBytes, htmlToReadableText, sanitizeEmailHtml } from '../lib/mail';
import type { Lang, ParsedMail } from '../lib/types';

function senderInitial(source: string): string {
  const clean = source.replace(/^["'\s]+/, '');
  return (clean[0] || '?').toUpperCase();
}

function splitSender(source: string): { name: string; addr: string } {
  const m = /^(.+?)\s*<([^>]+)>$/.exec(source);
  if (m) return { name: m[1].replace(/^"|"$/g, '').trim(), addr: m[2].trim() };
  return { name: source, addr: '' };
}

export function MailReader({
  mail,
  lang,
  apiCfg,
  enableDelete,
  enableReadStatus,
  enableAi,
  showReplyActions = true,
  onClose,
  onReply,
  onForward,
  onDelete,
  onToggleUnread,
  onToast,
}: {
  mail: ParsedMail;
  lang: Lang;
  apiCfg: ApiClientConfig;
  enableDelete: boolean;
  enableReadStatus: boolean;
  enableAi: boolean;
  showReplyActions?: boolean;
  onClose: () => void;
  onReply?: (mail: ParsedMail) => void;
  onForward?: (mail: ParsedMail) => void;
  onDelete?: (mail: ParsedMail) => void;
  onToggleUnread?: (mail: ParsedMail) => void;
  onToast: (msg: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'html' | 'text'>(mail.html ? 'html' : 'text');
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [summary, setSummary] = useState('');
  const [translated, setTranslated] = useState('');
  const [showTranslated, setShowTranslated] = useState(false);
  const activeMailIdRef = useRef(mail.id);
  const aiReqGenRef = useRef(0);

  useEffect(() => {
    activeMailIdRef.current = mail.id;
    aiReqGenRef.current += 1;
    setAiBusy(false);
    setViewMode(mail.html ? 'html' : 'text');
    setZoom(100);
    setSummary('');
    setTranslated('');
    setShowTranslated(false);
  }, [mail.id, mail.html]);

  const { name: senderName, addr: senderAddr } = splitSender(mail.source);

  const downloadEml = () => {
    const blob = new Blob([mail.raw], { type: 'message/rfc822' });
    downloadBlob(
      blob,
      `${(mail.subject || 'mail').replace(/[\\/:*?"<>|]/g, '_').slice(0, 48)}.eml`,
    );
  };

  const handleSummarize = async () => {
    if (aiBusy) return;
    const reqMailId = mail.id;
    const reqGen = ++aiReqGenRef.current;
    const textContent = (mail.text || '').trim() || (mail.html ? htmlToReadableText(mail.html) : '');
    setAiBusy(true);
    try {
      const res = await tempMailApi.summarizeMail(apiCfg, mail.id, {
        subject: mail.subject || '',
        text: textContent,
      });
      if (activeMailIdRef.current !== reqMailId || aiReqGenRef.current !== reqGen) return;
      setSummary(res.summary || res.text || res.result || '');
    } catch (e: unknown) {
      if (activeMailIdRef.current !== reqMailId || aiReqGenRef.current !== reqGen) return;
      onToast(e instanceof Error ? e.message : 'AI summary failed');
    } finally {
      if (activeMailIdRef.current === reqMailId && aiReqGenRef.current === reqGen) setAiBusy(false);
    }
  };

  const handleTranslate = async () => {
    if (aiBusy) return;
    if (translated) {
      setShowTranslated((v) => !v);
      return;
    }
    const reqMailId = mail.id;
    const reqGen = ++aiReqGenRef.current;
    const targetLanguage = lang === 'zh' ? 'zh' : 'en';
    const useHtml = viewMode === 'html' && Boolean(mail.html);
    setAiBusy(true);
    try {
      const res = await tempMailApi.translateMail(apiCfg, mail.id, {
        subject: mail.subject || '',
        targetLanguage,
        ...(useHtml ? { html: mail.html } : { text: mail.text || mail.raw }),
      });
      if (activeMailIdRef.current !== reqMailId || aiReqGenRef.current !== reqGen) return;
      const out = res.html || res.translation || res.text || res.result || '';
      if (out) {
        setTranslated(out);
        setShowTranslated(true);
      }
    } catch (e: unknown) {
      if (activeMailIdRef.current !== reqMailId || aiReqGenRef.current !== reqGen) return;
      onToast(e instanceof Error ? e.message : 'AI translate failed');
    } finally {
      if (activeMailIdRef.current === reqMailId && aiReqGenRef.current === reqGen) setAiBusy(false);
    }
  };

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    onToast(lang === 'zh' ? `已复制验证码: ${code}` : `Copied code: ${code}`);
  };

  const renderedHtml = sanitizeEmailHtml(showTranslated && translated ? translated : mail.html);
  const iframeDoc = `<!doctype html><html><head><meta charset="utf-8"><style>
    html { zoom: ${zoom}%; }
    body { margin: 18px 22px; line-height: 1.65; color: #111827; word-break: break-word; overflow-wrap: anywhere; }
    img { max-width: 100%; height: auto; }
    pre { overflow-x: auto; background: #f3f4f6; padding: 12px; border-radius: 8px; }
    a { color: #2563eb; }
  </style></head><body>${renderedHtml}</body></html>`;

  const containerStyle: React.CSSProperties = fullscreen
    ? {
        position: 'fixed',
        inset: 0,
        zIndex: 110,
        background: 'var(--miuix-bg)',
        display: 'flex',
        flexDirection: 'column',
      }
    : { display: 'flex', flexDirection: 'column', height: '100%' };

  return (
    <div style={containerStyle}>
      {/* Top Action Icon Bar */}
      <div className="reader-toolbar">
        <button
          type="button"
          className="miuix-btn miuix-btn-ghost miuix-btn-icon"
          onClick={onClose}
          title={lang === 'zh' ? '返回' : 'Back'}
        >
          <ArrowLeft size={16} />
        </button>

        {enableReadStatus && onToggleUnread && (
          <button
            type="button"
            className="miuix-btn miuix-btn-ghost miuix-btn-icon"
            onClick={() => onToggleUnread(mail)}
            title={mail.isUnread ? (lang === 'zh' ? '标为已读' : 'Mark Read') : (lang === 'zh' ? '标为未读' : 'Mark Unread')}
          >
            {mail.isUnread ? <MailOpen size={16} /> : <Mail size={16} />}
          </button>
        )}

        <button
          type="button"
          className="miuix-btn miuix-btn-ghost miuix-btn-icon"
          onClick={downloadEml}
          title={lang === 'zh' ? '下载 EML 原文' : 'Download EML'}
        >
          <Download size={16} />
        </button>

        {enableDelete && onDelete && (
          <button
            type="button"
            className="miuix-btn miuix-btn-ghost miuix-btn-icon"
            style={{ color: 'var(--miuix-error)' }}
            onClick={() => onDelete(mail)}
            title={lang === 'zh' ? '删除邮件' : 'Delete'}
          >
            <Trash2 size={16} />
          </button>
        )}

        <div style={{ width: 1, height: 18, background: 'var(--miuix-divider)', margin: '0 6px' }} />

        {mail.html && mail.text && (
          <div className="miuix-segmented">
            <button
              type="button"
              className={`miuix-segmented-btn ${viewMode === 'html' ? 'active' : ''}`}
              onClick={() => setViewMode('html')}
            >
              HTML
            </button>
            <button
              type="button"
              className={`miuix-segmented-btn ${viewMode === 'text' ? 'active' : ''}`}
              onClick={() => setViewMode('text')}
            >
              {lang === 'zh' ? '纯文本' : 'Text'}
            </button>
          </div>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
          {viewMode === 'html' && mail.html && (
            <div className="miuix-segmented" style={{ marginRight: 4 }}>
              <button
                type="button"
                className="miuix-segmented-btn"
                onClick={() => setZoom((z) => Math.max(70, z - 10))}
                title="Zoom Out"
              >
                <ZoomOut size={13} />
              </button>
              <span style={{ fontSize: 12.5, padding: '0 6px', color: 'var(--miuix-on-surface-summary)' }} className="miuix-tabular">
                {zoom}%
              </span>
              <button
                type="button"
                className="miuix-segmented-btn"
                onClick={() => setZoom((z) => Math.min(150, z + 10))}
                title="Zoom In"
              >
                <ZoomIn size={13} />
              </button>
            </div>
          )}

          <button
            type="button"
            className="miuix-btn miuix-btn-ghost miuix-btn-icon"
            onClick={() => setFullscreen((f) => !f)}
            title={fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
          <button
            type="button"
            className="miuix-btn miuix-btn-ghost miuix-btn-icon"
            onClick={onClose}
            title="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Sender & Subject Header */}
      <div className="reader-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div className="mail-avatar mail-avatar-lg">{senderInitial(senderName)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 15.5 }}>{senderName}</span>
              {senderAddr && (
                <span style={{ fontSize: 13.5, color: 'var(--miuix-on-surface-summary)' }}>
                  &lt;{senderAddr}&gt;
                </span>
              )}
              <button
                type="button"
                className="miuix-badge miuix-badge-neutral miuix-tabular"
                style={{ border: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 500 }}
                title={
                  mail.messageId
                    ? `ID: ${mail.id} · Message-ID: ${mail.messageId}`
                    : `ID: ${mail.id}`
                }
                onClick={async () => {
                  const val = String(mail.id);
                  await navigator.clipboard.writeText(val);
                  onToast(lang === 'zh' ? `已复制邮件ID: ${val}` : `Copied Mail ID: ${val}`);
                }}
              >
                {lang === 'zh' ? `邮件ID: ${mail.id}` : `Mail ID: ${mail.id}`}
              </button>
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 700, marginTop: 5, lineHeight: 1.35 }}>
              {mail.subject}
            </h1>
          </div>
        </div>

        {/* AI Code / Trust Strip */}
        {mail.aiExtract?.result && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              flexWrap: 'wrap',
              gap: 14,
              padding: '9px 14px',
              borderRadius: 10,
              background: 'var(--miuix-success-soft)',
              color: 'var(--miuix-success)',
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={16} />
              {lang === 'zh' ? 'AI 提取验证码 / 关键信息' : 'AI Extracted Code'}
            </span>
            <button
              type="button"
              className="miuix-btn miuix-btn-sm miuix-btn-outline"
              style={{ color: 'var(--miuix-success)', borderColor: 'currentColor', height: 32 }}
              onClick={() => copyCode(mail.aiExtract!.result!)}
            >
              <span className="miuix-tabular" style={{ fontSize: 14, fontWeight: 700, letterSpacing: '0.06em' }}>
                {mail.aiExtract.result}
              </span>
              <Copy size={13} />
            </button>
          </div>
        )}

        {/* Meta Row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '8px 16px',
            fontSize: 13.5,
            color: 'var(--miuix-on-surface-summary)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span>{lang === 'zh' ? '收件邮箱：' : 'To:'}</span>
            <span className="miuix-badge miuix-badge-success" style={{ fontSize: 13, fontWeight: 500, padding: '3px 10px' }}>
              {mail.address}
            </span>
          </span>
          <span className="miuix-tabular">
            {lang === 'zh' ? '时间：' : 'Date: '}
            {mail.createdAt}
          </span>
        </div>

        {summary && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--miuix-tertiary-container)',
              color: 'var(--miuix-on-surface)',
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--miuix-on-tertiary-container)', marginBottom: 4 }}>
              ✨ {lang === 'zh' ? 'AI 邮件摘要' : 'AI Summary'}
            </div>
            {summary}
          </div>
        )}

        {mail.attachments.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {mail.attachments.map((att) => (
              <button
                key={att.id}
                type="button"
                className="miuix-btn miuix-btn-outline miuix-btn-sm"
                onClick={() => downloadBlob(att.blob, att.filename)}
              >
                <Paperclip size={13} />
                {att.filename} ({formatBytes(att.size)})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Message Body */}
      <div className="reader-body-wrap">
        {viewMode === 'html' && mail.html ? (
          <iframe
            title="mail-html-viewer"
            className="reader-iframe"
            sandbox="allow-popups allow-popups-to-escape-sandbox"
            srcDoc={iframeDoc}
          />
        ) : (
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: 'inherit',
              fontSize: 15,
              lineHeight: 1.72,
              color: 'var(--miuix-on-surface)',
              WebkitFontSmoothing: 'auto',
            }}
          >
            {showTranslated && translated ? translated : mail.text || mail.raw}
          </pre>
        )}
      </div>

      {/* Pinned Bottom Reply / Forward Bar */}
      {showReplyActions && (
        <div className="reader-footer-bar">
          {onReply && (
            <button
              type="button"
              className="miuix-btn miuix-btn-dark"
              style={{ flex: 1, height: 38, fontSize: 14 }}
              onClick={() => onReply(mail)}
            >
              <Reply size={15} />
              {lang === 'zh' ? '回复' : 'Reply'}
            </button>
          )}
          {onForward && (
            <button
              type="button"
              className="miuix-btn miuix-btn-outline"
              style={{ flex: 1, height: 38, fontSize: 14 }}
              onClick={() => onForward(mail)}
            >
              <Forward size={15} />
              {lang === 'zh' ? '转发' : 'Forward'}
            </button>
          )}
          {enableAi && (
            <>
              <button
                type="button"
                className="miuix-btn miuix-btn-outline"
                style={{ height: 38 }}
                disabled={aiBusy}
                onClick={handleSummarize}
                title={lang === 'zh' ? 'AI 摘要' : 'AI Summary'}
              >
                <Sparkles size={15} />
                <span>{lang === 'zh' ? '摘要' : 'AI'}</span>
              </button>
              <button
                type="button"
                className="miuix-btn miuix-btn-outline"
                style={{ height: 38 }}
                disabled={aiBusy}
                onClick={handleTranslate}
                title={lang === 'zh' ? 'AI 翻译' : 'Translate'}
              >
                <Languages size={15} />
                <span>
                  {showTranslated
                    ? lang === 'zh'
                      ? '原文'
                      : 'Orig'
                    : lang === 'zh'
                    ? '翻译'
                    : 'Trans'}
                </span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
