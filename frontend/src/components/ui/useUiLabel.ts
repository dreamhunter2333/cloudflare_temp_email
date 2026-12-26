import { useI18n } from 'vue-i18n'

export const useUiLabel = () => {
  try {
    const { t, te } = useI18n({ useScope: 'global' })
    return (key: string, fallback: string) => {
      const fullKey = `components.ui.${key}`
      return te(fullKey) ? t(fullKey) : fallback
    }
  } catch {
    return (_key: string, fallback: string) => fallback
  }
}
