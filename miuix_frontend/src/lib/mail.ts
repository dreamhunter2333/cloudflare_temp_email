import PostalMime from 'postal-mime';
import DOMPurify from 'dompurify';
import type { ComposeDraft, ParsedMail, RawMailRow, SendboxItem } from './types';

function parseAddressString(rawAddr: string): { name: string; address: string } {
  const trimmed = (rawAddr || '').trim();
  if (!trimmed) return { name: '', address: '' };
  const angleMatch = /^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/.exec(trimmed);
  if (angleMatch) {
    return {
      name: angleMatch[1].replace(/^["']|["']$/g, '').trim(),
      address: angleMatch[2].trim(),
    };
  }
  const bareMatch = /([^\s<>,;]+@[^\s<>,;]+)/.exec(trimmed);
  if (bareMatch) {
    return { name: '', address: bareMatch[1].trim() };
  }
  return { name: '', address: trimmed };
}

export function htmlToReadableText(html: string): string {
  if (!html) return '';
  const clean = sanitizeEmailHtml(html);
  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(clean, 'text/html');
      doc.querySelectorAll('style, script, noscript').forEach((el) => el.remove());
      doc.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
      doc.querySelectorAll('p, div, li, tr, h1, h2, h3, h4, h5, h6, blockquote').forEach((el) => {
        el.append('\n');
      });
      const text = (doc.body?.textContent || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      if (text) return text;
    } catch {
      /* fallback below */
    }
  }
  return clean
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6]|blockquote)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function normalizeSendboxItem(row: SendboxItem): SendboxItem {
  try {
    const data = JSON.parse(row.raw) as Record<string, unknown>;
    if (!data || typeof data !== 'object') return row;

    let content = '';
    let isHtml = Boolean(data.is_html);
    if (typeof data.content === 'string') {
      content = data.content;
    } else if (Array.isArray(data.content) && data.content.length > 0) {
      // Legacy MailChannels / v1 sendbox payload: content: [{ type, value }]
      const entries = data.content as Array<{ type?: unknown; value?: unknown }>;
      const htmlEntry = entries.find((e) => typeof e?.type === 'string' && e.type.toLowerCase().includes('html') && typeof e?.value === 'string');
      const firstEntry = htmlEntry || entries.find((e) => typeof e?.value === 'string') || entries[0];
      if (firstEntry && typeof firstEntry.value === 'string') {
        content = firstEntry.value;
      }
      if (firstEntry && typeof firstEntry.type === 'string' && firstEntry.type.toLowerCase().includes('html')) {
        isHtml = true;
      }
    } else if (data.content != null) {
      content = String(data.content);
    }

    let toMail = typeof data.to_mail === 'string' ? data.to_mail : '';
    let toName = typeof data.to_name === 'string' ? data.to_name : '';
    if (!toMail && Array.isArray(data.personalizations)) {
      const firstP = data.personalizations[0] as { to?: Array<{ email?: unknown; name?: unknown }> } | undefined;
      const firstTo = Array.isArray(firstP?.to) ? firstP.to[0] : undefined;
      if (firstTo) {
        if (typeof firstTo.email === 'string') toMail = firstTo.email;
        if (!toName && typeof firstTo.name === 'string') toName = firstTo.name;
      }
    }

    let fromName = typeof data.from_name === 'string' ? data.from_name : '';
    if (!fromName && data.from && typeof data.from === 'object') {
      const fromObj = data.from as { name?: unknown };
      if (typeof fromObj.name === 'string') fromName = fromObj.name;
    }

    return {
      ...row,
      parsed: {
        to_mail: toMail || undefined,
        to_name: toName || undefined,
        from_name: fromName || undefined,
        subject: typeof data.subject === 'string' ? data.subject : undefined,
        content,
        is_html: isHtml,
        in_reply_to: typeof data.in_reply_to === 'string' ? data.in_reply_to : undefined,
        references: typeof data.references === 'string' ? data.references : undefined,
      },
    };
  } catch {
    return row;
  }
}

function extractHeaderFromRaw(raw: string, headerName: string): string {
  if (!raw) return '';
  const sep = raw.search(/\r?\n\r?\n/);
  const block = sep === -1 ? raw : raw.slice(0, sep);
  const lines = block.split(/\r?\n/);
  const target = headerName.toLowerCase();
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    while (i + 1 < lines.length && /^[ \t]/.test(lines[i + 1])) {
      line += ' ' + lines[i + 1].trim();
      i++;
    }
    const colon = line.indexOf(':');
    if (colon > 0 && line.slice(0, colon).trim().toLowerCase() === target) {
      return line.slice(colon + 1).trim();
    }
  }
  return '';
}

function splitMessageIds(value: string): string[] {
  if (!value.trim()) return [];
  const matches = value.match(/<[^<>\s]+>/g);
  if (matches && matches.length > 0) return matches;
  return value.trim().split(/\s+/).filter(Boolean);
}

function toUint8Array(
  content: ArrayBuffer | Uint8Array | string | undefined,
  encoding?: 'base64' | 'utf8',
): Uint8Array<ArrayBuffer> {
  if (content instanceof Uint8Array) {
    const copy = new Uint8Array(new ArrayBuffer(content.byteLength));
    copy.set(content);
    return copy;
  }
  if (content instanceof ArrayBuffer) {
    const copy = new Uint8Array(new ArrayBuffer(content.byteLength));
    copy.set(new Uint8Array(content));
    return copy;
  }
  if (ArrayBuffer.isView(content)) {
    const view = content as ArrayBufferView;
    const copy = new Uint8Array(new ArrayBuffer(view.byteLength));
    copy.set(new Uint8Array(view.buffer, view.byteOffset, view.byteLength));
    return copy;
  }
  if (typeof content === 'string') {
    if (encoding === 'base64') {
      const bin = atob(content.replace(/\s+/g, ''));
      const bytes = new Uint8Array(new ArrayBuffer(bin.length));
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }
    const encoded = new TextEncoder().encode(content);
    const copy = new Uint8Array(new ArrayBuffer(encoded.byteLength));
    copy.set(encoded);
    return copy;
  }
  return new Uint8Array(new ArrayBuffer(0));
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
  }
  return btoa(chunks.join(''));
}

function inferMimeType(mimeType?: string, filename?: string | null): string {
  const clean = (mimeType || '').split(';')[0].trim().toLowerCase();
  if (clean && clean !== 'application/octet-stream') return clean;
  const ext = (filename || '').split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'gif':
      return 'image/gif';
    case 'webp':
      return 'image/webp';
    case 'svg':
      return 'image/svg+xml';
    case 'bmp':
      return 'image/bmp';
    case 'ico':
      return 'image/x-icon';
    case 'avif':
      return 'image/avif';
    default:
      return clean || 'application/octet-stream';
  }
}

export async function parseRawMail(row: RawMailRow): Promise<ParsedMail> {
  const raw = row.raw || '';
  let aiExtract: ParsedMail['aiExtract'];
  if (row.metadata) {
    try {
      const meta = JSON.parse(row.metadata);
      if (meta?.ai_extract?.result) {
        aiExtract = meta.ai_extract;
      }
    } catch {
      /* ignore invalid metadata json */
    }
  }

  const fallbackMsgId = extractHeaderFromRaw(raw, 'message-id');
  const fallbackInReplyTo = extractHeaderFromRaw(raw, 'in-reply-to');
  const fallbackReferences = extractHeaderFromRaw(raw, 'references');

  try {
    const parsed = await PostalMime.parse(raw);
    const fromAddress = parsed.from?.address?.trim() || '';
    const fromName = parsed.from?.name?.trim() || '';
    const displayAddr = fromAddress || row.source;
    const displaySource = fromName && fromAddress
      ? `${fromName} <${fromAddress}>`
      : displayAddr;

    // Resolve explicit reply target: Reply-To -> From -> stored envelope source
    const firstReplyTo = (parsed.replyTo || []).find((entry) => entry?.address?.trim());
    const replyToAddress = firstReplyTo?.address?.trim() || fromAddress || row.source;
    const replyToName = firstReplyTo?.address?.trim()
      ? (firstReplyTo.name?.trim() || '')
      : fromAddress
      ? fromName
      : '';

    let html = parsed.html || '';
    const cidMap = new Map<string, string>();
    const attachments = (parsed.attachments || []).map((att, idx) => {
      const contentBytes = toUint8Array(att.content, att.encoding);
      const resolvedMime = inferMimeType(att.mimeType, att.filename);
      const blob = new Blob([contentBytes], { type: resolvedMime });

      // Build inline data: URI map so cid: images render reliably inside sandboxed iframe srcDoc
      if (att.contentId || att.disposition === 'inline' || att.related) {
        const dataUrl = `data:${resolvedMime};base64,${bytesToBase64(contentBytes)}`;
        if (att.contentId) {
          const cleanCid = att.contentId.replace(/^<|>$/g, '').trim();
          if (cleanCid) {
            cidMap.set(cleanCid.toLowerCase(), dataUrl);
            try {
              cidMap.set(decodeURIComponent(cleanCid).toLowerCase(), dataUrl);
            } catch {
              /* ignore invalid URI encoding */
            }
          }
        }
        if (att.filename) {
          const fname = att.filename.trim().toLowerCase();
          if (fname && !cidMap.has(fname)) {
            cidMap.set(fname, dataUrl);
          }
        }
      }

      return {
        id: att.contentId || `${row.id}-${idx}`,
        filename: att.filename || `attachment-${idx + 1}`,
        mimeType: resolvedMime,
        size: contentBytes.byteLength,
        blob,
      };
    });

    if (html && cidMap.size > 0) {
      html = html.replace(
        /cid:\s*(?:<([^<>]+)>|((?:(?!&(?:quot|apos|#39|#34);)[^\s"'`<>()\\])+))/gi,
        (match, bracketed, bare) => {
        const rawCid = String(bracketed || bare || '').trim();
        if (!rawCid) return match;
        const lower = rawCid.toLowerCase();
        if (cidMap.has(lower)) return cidMap.get(lower)!;
        try {
          const decoded = decodeURIComponent(rawCid).toLowerCase();
          if (cidMap.has(decoded)) return cidMap.get(decoded)!;
        } catch {
          /* ignore */
        }
        return match;
      });
    }

    return {
      id: row.id,
      source: displaySource,
      originalSource: row.source,
      replyToAddress,
      replyToName,
      address: row.address,
      subject: parsed.subject || '(No Subject)',
      text: parsed.text || '',
      html,
      messageId: parsed.messageId || fallbackMsgId,
      inReplyTo: parsed.inReplyTo || fallbackInReplyTo,
      references: parsed.references || fallbackReferences,
      raw,
      isUnread: Boolean(row.is_unread),
      createdAt: row.created_at,
      attachments,
      aiExtract,
    };
  } catch {
    const rawReplyTo = parseAddressString(extractHeaderFromRaw(raw, 'reply-to'));
    const rawFrom = parseAddressString(extractHeaderFromRaw(raw, 'from'));
    const replyTarget = rawReplyTo.address ? rawReplyTo : rawFrom.address ? rawFrom : parseAddressString(row.source);
    return {
      id: row.id,
      source: rawFrom.address ? (rawFrom.name ? `${rawFrom.name} <${rawFrom.address}>` : rawFrom.address) : row.source,
      originalSource: row.source,
      replyToAddress: replyTarget.address || row.source,
      replyToName: replyTarget.name,
      address: row.address,
      subject: extractHeaderFromRaw(raw, 'subject') || '(No Subject)',
      text: raw,
      html: '',
      messageId: fallbackMsgId,
      inReplyTo: fallbackInReplyTo,
      references: fallbackReferences,
      raw,
      isUnread: Boolean(row.is_unread),
      createdAt: row.created_at,
      attachments: [],
      aiExtract,
    };
  }
}

export function sanitizeEmailHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick'],
    ADD_DATA_URI_TAGS: ['img', 'source'],
  });
}

export function buildReplyDraft(mail: ParsedMail): ComposeDraft {
  const fallbackParsed = parseAddressString(mail.source);
  const toMail = (mail.replyToAddress || fallbackParsed.address || mail.originalSource).trim();
  const toName = mail.replyToAddress
    ? (mail.replyToName || '').trim()
    : fallbackParsed.name;

  const rawSubject = (mail.subject || '').trim();
  const hasPrefix = /^(re|回复|回覆)\s*[:：]/i.test(rawSubject);
  const subject = hasPrefix ? rawSubject : `Re: ${rawSubject}`;

  const originalMessageId = (mail.messageId || extractHeaderFromRaw(mail.raw, 'message-id')).trim();
  const existingRefs = splitMessageIds(mail.references || extractHeaderFromRaw(mail.raw, 'references'));
  const refChain = [...new Set([...existingRefs, ...(originalMessageId ? [originalMessageId] : [])])].join(' ');

  const quotedText = (mail.text || '').trim() || (mail.html ? htmlToReadableText(mail.html) : '');
  const quoteBlock = quotedText
    ? `\n\n--- On ${mail.createdAt}, ${mail.source} wrote ---\n` +
      quotedText.split(/\r?\n/).map((l) => `> ${l}`).join('\n')
    : '';

  return {
    fromName: '',
    toName,
    toMail,
    subject,
    content: quoteBlock,
    isHtml: false,
    inReplyTo: originalMessageId,
    references: refChain,
  };
}

export function buildForwardDraft(mail: ParsedMail): ComposeDraft {
  const rawSubject = (mail.subject || '').trim();
  const subject = /^(fwd|fw|转发)\s*[:：]/i.test(rawSubject) ? rawSubject : `Fwd: ${rawSubject}`;
  const headerInfo = `---------- Forwarded message ----------\nFrom: ${mail.source}\nDate: ${mail.createdAt}\nSubject: ${mail.subject}\n\n`;
  const plainBody = (mail.text || '').trim();
  const body = plainBody || (mail.html ? htmlToReadableText(mail.html) : '');
  return {
    fromName: '',
    toName: '',
    toMail: '',
    subject,
    content: `${headerInfo}${body}`,
    isHtml: false,
    inReplyTo: '',
    references: '',
  };
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}
