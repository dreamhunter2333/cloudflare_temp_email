import { createI18n } from 'vue-i18n'

import {
    FALLBACK_LOCALE,
    getInitialLocale,
} from './utils'
import { BASE_I18N_MESSAGES, loadAdditionalLocaleMessages } from './lazy-messages'
import type { SupportedLocale } from './locale-registry'

const initialLocale = getInitialLocale()

const i18n = createI18n({
    legacy: false, // you must set `false`, to use Composition API
    locale: initialLocale,
    fallbackLocale: FALLBACK_LOCALE,
    messages: BASE_I18N_MESSAGES,
    missingWarn: false,
    fallbackWarn: false,
})

export async function ensureLocaleLoaded(locale: SupportedLocale): Promise<void> {
    await loadAdditionalLocaleMessages(locale, (loc, messages) => {
        i18n.global.setLocaleMessage(loc, messages)
    })
}

void ensureLocaleLoaded(initialLocale).catch((error) => {
    console.error(`Failed to preload initial locale "${initialLocale}":`, error)
})

export default i18n;
