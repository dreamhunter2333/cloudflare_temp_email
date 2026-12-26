// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import {
  DARK_THEME_PRESETS,
  LIGHT_THEME_PRESETS,
  applyThemeCssVariables,
  getContrastForeground,
  resolveThemePalette,
} from '../presets'
import { getNaiveThemeOverrides } from '../naive'

describe('theme presets and palette resolver', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style')
  })

  it('provides 5 light presets and 5 dark presets with Emerald as default', () => {
    expect(Object.keys(LIGHT_THEME_PRESETS)).toHaveLength(5)
    expect(Object.keys(DARK_THEME_PRESETS)).toHaveLength(5)
    expect(resolveThemePalette(false).id).toBe('emerald-light')
    expect(resolveThemePalette(true).id).toBe('emerald-dark')
  })

  it('falls back to default preset when unknown preset id is given', () => {
    expect(resolveThemePalette(false, 'unknown-light').id).toBe('emerald-light')
    expect(resolveThemePalette(true, 'emerald-light', 'unknown-dark').id).toBe('emerald-dark')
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
