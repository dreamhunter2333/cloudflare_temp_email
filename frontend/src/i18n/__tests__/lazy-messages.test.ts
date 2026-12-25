import { describe, expect, it } from 'vitest'
import { BASE_I18N_MESSAGES, loadAdditionalLocaleMessages, type LocaleTree } from '../lazy-messages'

const getNestedString = (tree: LocaleTree | undefined, ...path: string[]): string | undefined => {
  let current: string | LocaleTree | undefined = tree
  for (const segment of path) {
    if (!current || typeof current === 'string') return undefined
    current = current[segment]
  }
  return typeof current === 'string' ? current : undefined
}

describe('lazy i18n messages', () => {
  it('bundles only en and zh synchronously in base messages', () => {
    expect(Object.keys(BASE_I18N_MESSAGES).sort()).toEqual(['en', 'zh'])
    expect(getNestedString(BASE_I18N_MESSAGES.en, 'views', 'Header', 'mailbox')).toBeTruthy()
    expect(getNestedString(BASE_I18N_MESSAGES.zh, 'views', 'Header', 'mailbox')).toBeTruthy()
  })

  it('loads additional locales on demand and deduplicates concurrent requests', async () => {
    const setCalls: Array<[string, LocaleTree]> = []
    const setter = (locale: string, messages: LocaleTree) => {
      setCalls.push([locale, messages])
    }

    await Promise.all([
      loadAdditionalLocaleMessages('ja', setter),
      loadAdditionalLocaleMessages('ja', setter),
    ])

    expect(setCalls).toHaveLength(1)
    expect(setCalls[0][0]).toBe('ja')
    expect(getNestedString(setCalls[0][1], 'views', 'Header', 'mailbox')).toBeTruthy()

    // Subsequent call is cached and does not invoke setter again
    await loadAdditionalLocaleMessages('ja', setter)
    expect(setCalls).toHaveLength(1)
  })
})
