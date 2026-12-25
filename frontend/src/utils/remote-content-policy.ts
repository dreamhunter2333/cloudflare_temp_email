import DOMPurify, { type DOMPurify as DOMPurifyInstance } from 'dompurify'

export interface BlockRemoteContentOptions {
  allowRemoteImages?: boolean
  preserveDirection?: boolean
}

export interface BlockRemoteContentResult {
  html: string
  blocked: number
  direction?: string
}

// 1x1 transparent GIF, substituted for blocked remote images.
const TRANSPARENT_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBTAA7'

// Attributes whose value the browser resolves into a request.
const URL_ATTRIBUTES = new Set([
  'src', 'srcset', 'imagesrcset', 'href', 'xlink:href',
  'poster', 'background', 'data', 'action', 'formaction',
])
const NAVIGATION_HREF_ELEMENTS = new Set(['A', 'AREA'])

// Elements that fetch on their own, redirect the frame, or re-base every
// relative URL in the document.
const FORBIDDEN = [
  'base', 'meta', 'script', 'link', 'iframe', 'frame', 'frameset',
  'object', 'embed', 'noscript', 'template', 'portal',
]

// DOMPurify's default scheme list has no blob:, but email-parser rewrites
// cid: attachments into blob: URLs.
const ALLOWED_URI_REGEXP =
  /^(?:(?:https?|mailto|tel|callto|sms|cid|xmpp|blob|data):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i

// CSS constructs that can load a resource.
const CSS_FETCHES = /url\(|image-set|image\(|cross-fade|element\(|@import/i
const CSS_TOKEN = /url\(\s*(['"]?)([^'")]*)\1\s*\)|(['"])([^'"]*)\3/g
const CSS_ESCAPE = /\\([0-9a-f]{1,6})[ \t\r\n\f]?|\\([^\r\n\f0-9a-f])/gi
const CSS_ESCAPED_IDENTIFIER =
  /@?(?:[-_a-z0-9]|\\(?:[0-9a-f]{1,6}[ \t\r\n\f]?|[^\r\n\f0-9a-f]))+/gi
const CSS_FETCH_IDENTIFIERS = new Set([
  'url', 'image-set', '-webkit-image-set', 'image', 'cross-fade',
  '-webkit-cross-fade', 'element', '-moz-element', '@import',
])

function decodeCssEscapes(value: string): string {
  return value.replace(CSS_ESCAPE, (_match, hex: string | undefined, escaped: string) => {
    if (!hex) {
      return escaped
    }
    const codePoint = Number.parseInt(hex, 16)
    if (
      codePoint === 0
      || codePoint > 0x10FFFF
      || (codePoint >= 0xD800 && codePoint <= 0xDFFF)
    ) {
      return '\uFFFD'
    }
    return String.fromCodePoint(codePoint)
  })
}

function normalizeCssFetchIdentifiers(value: string): string {
  return value.replace(CSS_ESCAPED_IDENTIFIER, (identifier) => {
    if (!identifier.includes('\\')) {
      return identifier
    }
    const decoded = decodeCssEscapes(identifier)
    return CSS_FETCH_IDENTIFIERS.has(decoded.toLowerCase()) ? decoded : identifier
  })
}

function provablyLocal(value: unknown): boolean {
  const url = String(value ?? '').trim()
  if (url === '') {
    return true
  }
  if (/^(?:cid:|blob:|data:image\/)/i.test(url)) {
    return true
  }
  if (/^[/.?#]/.test(url)) {
    return !/^[/\\]{2}/.test(url)
  }
  return !/[:\\]/.test(url)
}

function srcsetIsLocal(value: unknown): boolean {
  return String(value ?? '')
    .split(',')
    .map((candidate) => candidate.trim().split(/\s+/)[0])
    .filter(Boolean)
    .every(provablyLocal)
}

function blockCssUrls(cssText: string, onBlocked: () => void): string {
  const normalizedCssText = normalizeCssFetchIdentifiers(cssText)
  if (!CSS_FETCHES.test(normalizedCssText)) {
    return cssText
  }
  return normalizedCssText.replace(
    CSS_TOKEN,
    (match, urlQuote: string, urlValue: string | undefined, strQuote: string, strValue: string) => {
      const isUrlToken = urlValue !== undefined
      const token = isUrlToken ? urlValue : strValue
      if (provablyLocal(token)) {
        return match
      }
      onBlocked()
      return isUrlToken
        ? `url(${urlQuote}${TRANSPARENT_PIXEL}${urlQuote})`
        : `${strQuote}${TRANSPARENT_PIXEL}${strQuote}`
    },
  )
}

let purifier: DOMPurifyInstance | null = null
let previewPurifier: DOMPurifyInstance | null = null
let blockedCount = 0

function getPreviewPurifier(): DOMPurifyInstance {
  if (previewPurifier) return previewPurifier
  previewPurifier = DOMPurify(window)

  previewPurifier.addHook('beforeSanitizeElements', (node) => {
    if (!(node instanceof Element)) return
    if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || node.localName !== 'style') return
    const legacyCss = /^\s*<!--([\s\S]*?)-->\s*$/.exec(node.textContent || '')
    if (legacyCss) node.textContent = legacyCss[1]
  })

  previewPurifier.addHook('afterSanitizeAttributes', (node) => {
    if (!(node instanceof Element) || !node.hasAttribute('target')) return
    if (
      node.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      || !NAVIGATION_HREF_ELEMENTS.has(node.tagName)
      || !node.hasAttribute('href')
      || (node.getAttribute('target') || '').toLowerCase() !== '_blank'
    ) {
      node.removeAttribute('target')
      return
    }
    const anchor = node as HTMLAnchorElement | HTMLAreaElement
    const rel = [...anchor.relList].filter(token => token.toLowerCase() !== 'opener')
    if (!rel.some(token => token.toLowerCase() === 'noopener')) rel.push('noopener')
    node.setAttribute('rel', rel.join(' '))
  })

  return previewPurifier
}

function getPurifier(): DOMPurifyInstance {
  if (purifier) {
    return purifier
  }
  purifier = DOMPurify(window)

  purifier.addHook('uponSanitizeAttribute', (node, data) => {
    if (!URL_ATTRIBUTES.has(data.attrName)) {
      return
    }
    if (data.attrName === 'href' && NAVIGATION_HREF_ELEMENTS.has(node.tagName)) {
      return
    }
    const isSrcset = data.attrName === 'srcset' || data.attrName === 'imagesrcset'
    if (isSrcset ? srcsetIsLocal(data.attrValue) : provablyLocal(data.attrValue)) {
      return
    }

    blockedCount += 1
    data.keepAttr = false
    if (data.attrName === 'src' && node.tagName === 'IMG') {
      node.setAttribute('src', TRANSPARENT_PIXEL)
    }
  })

  purifier.addHook('afterSanitizeElements', (node) => {
    if (node instanceof Element && node.tagName === 'STYLE') {
      const cleaned = blockCssUrls(node.textContent || '', () => { blockedCount += 1 })
      if (cleaned !== node.textContent) {
        node.textContent = cleaned
      }
    }
  })

  purifier.addHook('afterSanitizeAttributes', (node) => {
    const style = node.getAttribute && node.getAttribute('style')
    if (!style) {
      return
    }
    const cleaned = blockCssUrls(style, () => { blockedCount += 1 })
    if (cleaned !== style) {
      node.setAttribute('style', cleaned)
    }
  })

  return purifier
}

export function blockRemoteContent(
  html: string,
  { allowRemoteImages = false, preserveDirection = false }: BlockRemoteContentOptions = {},
): BlockRemoteContentResult {
  if (!html || typeof html !== 'string') {
    return { html: html || '', blocked: 0 }
  }

  blockedCount = 0
  const mailPurifier = allowRemoteImages ? getPreviewPurifier() : getPurifier()
  const config = {
    FORBID_TAGS: FORBIDDEN,
    ADD_TAGS: ['style'],
    ...(allowRemoteImages ? { ADD_ATTR: ['target'] } : {}),
    FORCE_BODY: true,
    ALLOWED_URI_REGEXP,
    ALLOW_DATA_ATTR: true,
  }

  if (!preserveDirection) {
    const sanitised = mailPurifier.sanitize(html, config)
    return { html: sanitised, blocked: blockedCount }
  }

  const sanitised = mailPurifier.sanitize(html, { ...config, RETURN_DOM: true }) as HTMLElement | null
  if (!sanitised) return { html: '', blocked: blockedCount }

  const direction = [sanitised.dir, sanitised.ownerDocument.documentElement.dir]
    .map(value => value.toLowerCase())
    .find(value => ['ltr', 'rtl', 'auto'].includes(value))
  if (direction === 'auto' && window.CSS?.supports('selector(:dir(rtl))')) {
    sanitised.dir = 'auto'
    return {
      html: sanitised.innerHTML,
      blocked: blockedCount,
      direction: sanitised.matches(':dir(rtl)') ? 'rtl' : 'ltr',
    }
  }
  return { html: sanitised.innerHTML, blocked: blockedCount, direction }
}
