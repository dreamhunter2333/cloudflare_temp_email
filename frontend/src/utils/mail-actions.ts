import DOMPurify from 'dompurify'

export interface MailActionInput {
  source: string
  originalSource?: string
  subject?: string
  message?: string
  text?: string
}

export interface ReplyModelFields {
  toName: string
  toMail: string
  subject: string
  contentType: 'html' | 'rich'
  content: string
}

export interface ForwardModelFields {
  subject: string
  contentType: 'html' | 'text'
  content: string
}

/**
 * HTML-escape special characters for plain text content.
 */
function escapeHtml(str: unknown): string {
  const text = String(str ?? '')
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/**
 * Sanitize mail content: HTML-escape plain text, whitelist-sanitize HTML.
 */
function sanitizeContent(mail: MailActionInput): string {
  if (mail.message) {
    return DOMPurify.sanitize(mail.message)
  }
  if (mail.text) {
    return escapeHtml(mail.text)
  }
  return ''
}

/**
 * Build the send-mail model for replying to an email.
 */
export function buildReplyModel(mail: MailActionInput, replyLabel: string): ReplyModelFields {
  const emailRegex = /(.+?) <(.+?)>/
  let toMail = mail.originalSource || ''
  let toName = ''
  const match = emailRegex.exec(mail.source)
  if (match) {
    toName = match[1]
    toMail = match[2]
  }
  const safeContent = sanitizeContent(mail)
  return {
    toName,
    toMail,
    subject: `${replyLabel}: ${mail.subject}`,
    contentType: mail.message ? 'html' : 'rich',
    content: safeContent
      ? `<p><br></p><blockquote>${safeContent}</blockquote><p><br></p>`
      : '',
  }
}

/**
 * Build the send-mail model for forwarding an email.
 */
export function buildForwardModel(mail: MailActionInput, forwardLabel: string): ForwardModelFields {
  return {
    subject: `${forwardLabel}: ${mail.subject}`,
    contentType: mail.message ? 'html' : 'text',
    content: sanitizeContent(mail),
  }
}
