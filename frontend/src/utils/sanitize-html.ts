import DOMPurify from 'dompurify'

export const sanitizeHtml = (html: unknown): string => {
  return DOMPurify.sanitize(typeof html === 'string' ? html : '')
}
