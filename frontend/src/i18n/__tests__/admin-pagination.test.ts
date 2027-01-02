import { expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import { I18N_MESSAGES } from '../messages'

it.each(Object.keys(I18N_MESSAGES))('uses the localized address total in admin pagination (%s)', locale => {
  const { global } = createI18n({ legacy: false, locale, fallbackLocale: false, messages: I18N_MESSAGES })
  const total = global.t('views.user.AddressManagement.itemCount')
  for (const view of ['Account', 'SenderAccess', 'UserManagement']) {
    const key = `views.admin.${view}.itemCount`
    expect(global.t(key), key).toBe(total)
  }
})
