// Control characters (0x00-0x1F, plus DEL 0x7F) are forbidden in HTTP header
// values per RFC 7230. Sending them through axios / fetch raises
// "Invalid character in header content".
const hasControlChar = (str: string): boolean => {
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    if (code < 32 || code === 127) return true
  }
  return false
}

/**
 * Returns a header value that is safe to attach to an outgoing request, or
 * `undefined` to mean "skip this header".
 */
export const safeHeaderValue = (value: unknown): string | undefined => {
  if (value === null || value === undefined) return undefined
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (trimmed === '' || trimmed === 'undefined' || trimmed === 'null') {
    return undefined
  }
  if (hasControlChar(trimmed)) return undefined
  return trimmed
}

/**
 * Build an Authorization: Bearer ... header from a raw JWT, or `undefined` if
 * the JWT is missing or unsafe.
 */
export const safeBearerHeader = (jwt: unknown): string | undefined => {
  const safe = safeHeaderValue(jwt)
  return safe ? `Bearer ${safe}` : undefined
}
