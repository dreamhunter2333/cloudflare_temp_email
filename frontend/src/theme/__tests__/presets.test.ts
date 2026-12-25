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

  it('applies valid hex custom overrides and ignores malformed values', () => {
    const palette = resolveThemePalette(
      false,
      'emerald-light',
      'emerald-dark',
      { primary: '#2563eb', background: 'not-a-color', card: '#fefefe' },
    )
    expect(palette.primary).toBe('#2563eb')
    expect(palette.brand).toBe('#2563eb')
    expect(palette.card).toBe('#fefefe')
    expect(palette.inputBg).toBe('#fefefe')
    expect(palette.background).toBe(LIGHT_THEME_PRESETS['emerald-light'].background)
  })

  it('derives readable dark surfaces, text colors, and hover foregrounds for custom colors', () => {
    const darkCardOnLight = resolveThemePalette(
      false,
      'emerald-light',
      'emerald-dark',
      { card: '#334155' },
    )
    expect(darkCardOnLight.inputBg).toBe('#334155')
    expect(darkCardOnLight.popover).not.toBe('#ffffff')
    expect(darkCardOnLight.text2).toBe('#e2e8f0')
    expect(darkCardOnLight.mutedForeground).toBe('#b4bfce')
    expect(darkCardOnLight.hasCustomSurfaceText).toBe(true)

    const overrides = getNaiveThemeOverrides(false, false, darkCardOnLight)
    expect(overrides.common?.textColor2).toBe('#e2e8f0')

    expect(getContrastForeground('#777777')).toBe('#000000')

    const midGrayDark = resolveThemePalette(
      true,
      'emerald-light',
      'emerald-dark',
      {},
      { primary: '#777777' },
    )
    expect(midGrayDark.primaryHoverForeground).toBe(getContrastForeground(midGrayDark.primaryHover))
  })

  it('chooses readable WCAG contrast foregrounds for light and dark primary colors', () => {
    expect(getContrastForeground('#047857')).toBe('#ffffff')
    expect(getContrastForeground('#10b981')).toBe('#09090b')
    expect(getContrastForeground('#fafafa')).toBe('#09090b')
    expect(getContrastForeground('#18181b')).toBe('#ffffff')
  })

  it('writes CSS variables to documentElement and syncs Naive UI overrides', () => {
    const palette = resolveThemePalette(true, 'emerald-light', 'apple-dark')
    applyThemeCssVariables(palette)
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('#0a84ff')
    expect(document.documentElement.style.getPropertyValue('--background')).toBe('#111214')

    const ltrOverrides = getNaiveThemeOverrides(true, false, palette)
    expect(ltrOverrides.common?.primaryColor).toBe('#0a84ff')
    expect(ltrOverrides.common?.fontFamily).toBeUndefined()

    const rtlOverrides = getNaiveThemeOverrides(true, true, palette)
    expect(rtlOverrides.common?.fontFamily).toContain('Noto Sans Arabic')
  })
})
