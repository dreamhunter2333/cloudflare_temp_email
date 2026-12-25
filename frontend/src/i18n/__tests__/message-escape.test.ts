import { describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import { I18N_MESSAGES } from '../messages'

// Vue I18n reads a bare "@" as linked-message syntax and throws
// "Invalid linked format" when the message is rendered. A literal at-sign must
// be written as {'@'}. This test renders every message of every locale through
// vue-i18n (the same path the UI uses), so any unescaped "@" fails the suite.
const flatten = (tree: Record<string, unknown>, prefix = ''): string[] => {
  const keys: string[] = []
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') keys.push(path)
    else if (value && typeof value === 'object') keys.push(...flatten(value as Record<string, unknown>, path))
  }
  return keys
}

describe.each(Object.keys(I18N_MESSAGES) as Array<keyof typeof I18N_MESSAGES>)('message escaping (%s)', locale => {
  it('contains the same message keys as English', () => {
    expect(flatten(I18N_MESSAGES[locale]).sort()).toEqual(flatten(I18N_MESSAGES.en).sort())
  })

  it('renders every message without a compilation error', () => {
    const i18n = createI18n({ legacy: false, locale, fallbackLocale: false, messages: I18N_MESSAGES, missingWarn: false, fallbackWarn: false })
    const failures: string[] = []
    for (const key of flatten(I18N_MESSAGES[locale])) {
      try {
        i18n.global.t(key)
      } catch (error) {
        failures.push(`${key}: ${(error as Error).message}`)
      }
    }
    expect(failures).toEqual([])
  })

  it('preserves literal addresses, regexes, SQL, and protocol names', () => {
    const i18n = createI18n({ legacy: false, locale, fallbackLocale: false, messages: I18N_MESSAGES, missingWarn: false, fallbackWarn: false })
    expect(i18n.global.t('views.admin.AccountSettings.forward_placeholder')).toBe('forward@example.com')
    expect(i18n.global.t('views.admin.UserOauth2Settings.userEmailFormatTip')).toContain('@old')
    expect(i18n.global.t('views.admin.UserOauth2Settings.userEmailFormatTip')).toContain('$1@new.com')
    expect(i18n.global.t('views.admin.AiExtractSettings.allowListTip')).toContain('*@example.com')
    expect(i18n.global.t('views.admin.UserSettings.emailCheckRegex')).toContain('^[^.]+@.+$')
    expect(i18n.global.t('views.admin.IpBlacklistSettings.ip_whitelist_placeholder')).toContain('^192\\.168\\.1\\.\\d+$')
    expect(i18n.global.t('views.admin.Maintenance.sqlPlaceholder')).toContain("DELETE FROM raw_mails WHERE source GLOB '*@example.com' AND created_at < datetime('now', '-3 day')")
    expect(i18n.global.t('components.AddressCredentialModal.starttls')).toBe('STARTTLS')
  })
})
