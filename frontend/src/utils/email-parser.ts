import PostalMime from 'postal-mime'

export interface ParsedMailAttachment {
  id: string
  filename: string
  size: string
  url: string
  blob: Blob
}

export interface MailItem {
  id?: string | number
  raw: string
  source: string
  originalSource?: string
  address?: string
  subject?: string
  subjectIsPlaceholder?: boolean
  message?: string
  text?: string
  bodyFormat?: 'html' | 'text' | 'both' | string
  attachments?: ParsedMailAttachment[]
  created_at?: string
  checked?: boolean
  is_read?: boolean | number
  metadata?: Record<string, unknown> | string | null
  [key: string]: unknown
}

interface WasmParsedAttachment {
  content: BlobPart & { length?: number }
  content_type?: string
  content_id?: string
  filename?: string
}

interface WasmParsedEmail {
  sender?: string
  subject?: string
  body_html?: string
  text?: string
  bodyFormat?: string
  attachments?: WasmParsedAttachment[]
}

function humanFileSize(size: number): string {
  const i = size === 0 ? 0 : Math.floor(Math.log(size) / Math.log(1024))
  return parseFloat((size / Math.pow(1024, i)).toFixed(2)) + ' ' + ['B', 'KB', 'MB', 'GB', 'TB'][i]
}

export async function processItem(item: MailItem): Promise<MailItem> {
  // Try to parse the email using mail-parser-wasm
  item.originalSource = item.source
  try {
    const { parse_message } = await import('mail-parser-wasm')
    const parsedEmail = parse_message(item.raw) as unknown as WasmParsedEmail
    item.source = parsedEmail.sender || item.source
    item.subject = parsedEmail.subject || ''
    item.message = parsedEmail.body_html || parsedEmail.text || ''
    item.text = parsedEmail.text || ''
    item.bodyFormat = parsedEmail.bodyFormat
    item.attachments = parsedEmail.attachments?.map((a_item) => {
      const blob = new Blob(
        [a_item.content],
        { type: a_item.content_type || 'application/octet-stream' },
      )
      const blob_url = URL.createObjectURL(blob)
      if (a_item.content_id && a_item.content_id.length > 0 && item.message) {
        item.message = item.message.replace(`cid:${a_item.content_id}`, blob_url)
      }
      return {
        id: a_item.content_id || Math.random().toString(36).substring(2, 15),
        filename: a_item.filename || a_item.content_id || '',
        size: humanFileSize(a_item.content?.length || 0),
        url: blob_url,
        blob,
      }
    }) || []
  } catch (error) {
    console.log('Error parsing email with mail-parser-wasm')
    console.error(error)
  }
  if (item.subject && item.subject.length > 0 && item.message && item.message.length > 0) {
    return item
  }
  // Fallback to PostalMime
  try {
    const parsedEmail = await PostalMime.parse(item.raw)
    item.source = parsedEmail.from?.address || item.source
    if (parsedEmail.from?.address && parsedEmail.from.name) {
      item.source = `${parsedEmail.from.name} <${parsedEmail.from.address}>`
    }
    item.subjectIsPlaceholder = !parsedEmail.subject
    item.subject = parsedEmail.subject || 'No Subject'
    item.message = parsedEmail.html || parsedEmail.text || item.raw
    item.text = parsedEmail.text || ''
    item.bodyFormat = parsedEmail.html ? 'html' : undefined
    if (parsedEmail.text) item.bodyFormat = parsedEmail.html ? 'both' : 'text'
    item.attachments = parsedEmail.attachments?.map((a_item) => {
      const contentLen = typeof a_item.content === 'string'
        ? a_item.content.length
        : a_item.content?.byteLength || 0
      const blob = new Blob(
        [a_item.content as BlobPart],
        { type: a_item.mimeType || 'application/octet-stream' },
      )
      const blob_url = URL.createObjectURL(blob)
      if (a_item.contentId && a_item.contentId.length > 0 && item.message) {
        item.message = item.message.replace(`cid:${a_item.contentId}`, blob_url)
      }
      return {
        id: a_item.contentId || Math.random().toString(36).substring(2, 15),
        filename: a_item.filename || a_item.contentId || '',
        size: humanFileSize(contentLen),
        url: blob_url,
        blob,
      }
    }) || []
  } catch (error) {
    console.log('Error parsing email with PostalMime')
    console.error(error)
    item.subjectIsPlaceholder = true
    item.subject = 'No Subject'
    item.message = item.raw
  }
  return item
}

export function getDownloadEmlUrl(raw: BlobPart): string {
  return URL.createObjectURL(new Blob([raw], { type: 'text/plain' }))
}
