import { baseCompile } from '@intlify/message-compiler'
import { describe, expect, it } from 'vitest'
import { I18N_MESSAGES } from '../messages'

// Vue I18n treats a bare "@" as linked-message syntax, so a literal at-sign
// must be written as {'@'}. Compiling every message with the same compiler
// vue-i18n uses in production catches such mistakes before they reach users.
const flatten = (tree: Record<string, unknown>, prefix = ''): Record<string, string> => {
  const messages: Record<string, string> = {}
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') messages[path] = value
    else if (value && typeof value === 'object') Object.assign(messages, flatten(value as Record<string, unknown>, path))
  }
  return messages
}

// Scoped to Arabic for now: en, zh, de, es, ja and pt-BR already contain the same
// unescaped "@" in two messages (see the PR notes); fix those separately.
describe('message compilation (ar)', () => {
  it('compiles every Arabic message with the production message compiler', () => {
    const failures: string[] = []
    for (const [key, message] of Object.entries(flatten(I18N_MESSAGES.ar))) {
      try {
        baseCompile(message, { onError: (error) => { throw error } })
      } catch (error) {
        failures.push(`${key}: ${(error as Error).message}`)
      }
    }
    expect(failures).toEqual([])
  })
})
