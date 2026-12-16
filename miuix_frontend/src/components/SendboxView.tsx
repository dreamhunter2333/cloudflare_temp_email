import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { sanitizeEmailHtml } from '../lib/mail';
import type { Lang, SendboxItem } from '../lib/types';

function recipientInitial(toName?: string, toMail?: string): string {
  const clean = (toName || toMail || '?').replace(/^["'\s]+/, '');
  return (clean[0] || '?').toUpperCase();
}

export function SendboxView({
  item,
  lang,
  enableDelete,
  onClose,
  onDelete,
  onToast,
}: {
  item: SendboxItem;
  lang: Lang;
  enableDelete: boolean;
  onClose: () => void;
  onDelete: (id: number | string) => void;
  onToast: (msg: string) => void;
}) {
  const p = item.parsed;
  const isHtml = Boolean(p?.is_html && p?.content);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setZoom(100);
  }, [item.id]);

  const renderedHtml = isHtml ? sanitizeEmailHtml(p?.content || '') : '';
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

  const toName = p?.to_name || p?.to_mail || '—';
  const toMail = p?.to_name && p?.to_mail ? p.to_mail : '';

  return (
    <div style={containerStyle}>
      {/* Top Action Bar (identical to MailReader) */}
      <div className="reader-toolbar">
        <button
          type="button"
          className="miuix-btn miuix-btn-ghost miuix-btn-icon"
          onClick={onClose}
          title={lang === 'zh' ? '返回' : 'Back'}
        >
          <ArrowLeft size={16} />
        </button>

        {enableDelete && (
          <button
            type="button"
            className="miuix-btn miuix-btn-ghost miuix-btn-icon"
            style={{ color: 'var(--miuix-error)' }}
            onClick={() => onDelete(item.id)}
            title={lang === 'zh' ? '删除记录' : 'Delete'}
          >
            <Trash2 size={16} />
          </button>
        )}

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
          {isHtml && (
            <div className="miuix-segmented" style={{ marginRight: 4 }}>
              <button
                type="button"
                className="miuix-segmented-btn"
                onClick={() => setZoom((z) => Math.max(70, z - 10))}
                title="Zoom Out"
              >
                <ZoomOut size={13} />
              </button>
              <span
                style={{ fontSize: 12.5, padding: '0 6px', color: 'var(--miuix-on-surface-summary)' }}
                className="miuix-tabular"
              >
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

      {/* Header (matching MailReader MiSans hierarchy) */}
      <div className="reader-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div className="mail-avatar mail-avatar-lg">{recipientInitial(p?.to_name, p?.to_mail)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 15.5 }}>{toName}</span>
              {toMail && (
                <span style={{ fontSize: 13.5, color: 'var(--miuix-on-surface-summary)' }}>
                  &lt;{toMail}&gt;
                </span>
              )}
              <button
                type="button"
                className="miuix-badge miuix-badge-neutral miuix-tabular"
                style={{ border: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 500 }}
                title={`ID: ${item.id}`}
                onClick={async () => {
                  const val = String(item.id);
                  await navigator.clipboard.writeText(val);
                  onToast(lang === 'zh' ? `已复制邮件ID: ${val}` : `Copied Mail ID: ${val}`);
                }}
              >
                {lang === 'zh' ? `邮件ID: ${item.id}` : `Mail ID: ${item.id}`}
              </button>
              {p?.in_reply_to && (
                <span className="miuix-badge miuix-badge-primary" style={{ fontSize: 12 }}>
                  {lang === 'zh' ? '回复' : 'Reply'}
                </span>
              )}
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 700, marginTop: 5, lineHeight: 1.35 }}>
              {p?.subject || '(No Subject)'}
            </h1>
          </div>
        </div>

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
            <span>{lang === 'zh' ? '发件邮箱：' : 'From:'}</span>
            <span
              className="miuix-badge miuix-badge-success"
              style={{ fontSize: 13, fontWeight: 500, padding: '3px 10px' }}
            >
              {item.address}
            </span>
          </span>
          <span className="miuix-tabular">
            {lang === 'zh' ? '时间：' : 'Date: '}
            {item.created_at}
          </span>
        </div>
      </div>

      {/* Body (matching MailReader) */}
      <div className="reader-body-wrap">
        {isHtml ? (
          <iframe
            title="sent-mail-html-viewer"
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
            {p?.content || item.raw}
          </pre>
        )}
      </div>
    </div>
  );
}
