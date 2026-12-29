// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, h } from 'vue'
import {
  DARK_THEME_PRESETS,
  LIGHT_THEME_PRESETS,
  applyThemeCssVariables,
  getContrastForeground,
  getDarkThemePreset,
  getLightThemePreset,
  resolveThemePalette,
} from '../presets'
import { getNaiveThemeOverrides } from '../naive'
import { useGlobalState } from '../../store'
import Appearance from '../../views/common/Appearance.vue'
import i18n from '../../i18n'

describe('theme presets and palette resolver', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style')
    window.localStorage?.clear?.()
  })

  it('provides 5 light presets and 5 dark presets with Emerald as default', () => {
    expect(Object.keys(LIGHT_THEME_PRESETS)).toHaveLength(5)
    expect(Object.keys(DARK_THEME_PRESETS)).toHaveLength(5)
    expect(resolveThemePalette(false).id).toBe('emerald-light')
    expect(resolveThemePalette(true).id).toBe('emerald-dark')
  })

  it.each(['unknown-id', 'constructor', '__proto__'])(
    'falls back to Emerald for invalid or inherited key %s in light and dark modes',
    (invalidId) => {
      expect(getLightThemePreset(invalidId).id).toBe('emerald-light')
      expect(getDarkThemePreset(invalidId).id).toBe('emerald-dark')
      expect(resolveThemePalette(false, invalidId, invalidId).id).toBe('emerald-light')
      expect(resolveThemePalette(true, invalidId, invalidId).id).toBe('emerald-dark')
    },
  )

  it('keeps Appearance preview in sync with applied Emerald fallback after invalid saved preset IDs', () => {
    const state = useGlobalState()
    for (const invalidId of ['constructor', '__proto__']) {
      state.lightThemePreset.value = invalidId
      state.darkThemePreset.value = invalidId

      const container = document.createElement('div')
      document.body.appendChild(container)
      const app = createApp({ render: () => h(Appearance) })
      app.use(i18n)
      app.mount(container)

      const appliedLight = resolveThemePalette(false, state.lightThemePreset.value, state.darkThemePreset.value)
      const appliedDark = resolveThemePalette(true, state.lightThemePreset.value, state.darkThemePreset.value)
      expect(appliedLight.id).toBe('emerald-light')
      expect(appliedDark.id).toBe('emerald-dark')
      expect(container.textContent).toContain(i18n.global.t('views.common.Appearance.emerald-light'))
      expect(container.textContent).toContain(i18n.global.t('views.common.Appearance.emerald-dark'))

      app.unmount()
      container.remove()
    }
  })

  it('chooses readable WCAG contrast foregrounds for light, dark, and mid-tone colors', () => {
    expect(getContrastForeground('#047857')).toBe('#ffffff')
    expect(getContrastForeground('#10b981')).toBe('#09090b')
    expect(getContrastForeground('#fafafa')).toBe('#09090b')
    expect(getContrastForeground('#18181b')).toBe('#ffffff')
    expect(getContrastForeground('#777777')).toBe('#000000')
  })

  it('writes CSS variables to documentElement and syncs Naive UI overrides', () => {
    const palette = resolveThemePalette(true, 'emerald-light', 'apple-dark')
    applyThemeCssVariables(palette)
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('#38bdf8')
    expect(document.documentElement.style.getPropertyValue('--background')).toBe('#111214')

    const ltrOverrides = getNaiveThemeOverrides(true, false, palette)
    expect(ltrOverrides.common?.primaryColor).toBe('#38bdf8')
    expect(ltrOverrides.common?.errorColor).toBe('#f87171')
    expect(ltrOverrides.common?.fontFamily).toBeUndefined()

    const rtlOverrides = getNaiveThemeOverrides(true, true, palette)
    expect(rtlOverrides.common?.fontFamily).toContain('Noto Sans Arabic')
  })
})
