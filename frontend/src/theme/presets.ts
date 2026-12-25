/**
 * 5 Curated Light & Dark Theme Presets + Custom Color Resolver.
 * Default pair: Emerald (Plan C).
 */

export interface ThemePreset {
  id: string
  label: string
  background: string
  card: string
  popover: string
  sidebar: string
  sidebarBorder: string
  secondary: string
  muted: string
  accent: string
  border: string
  input: string
  inputBg: string
  inputDisabled: string
  tableHeader: string
  tableHover: string
  foreground: string
  text2: string
  mutedForeground: string
  placeholder: string
  primary: string
  info: string
  success: string
  warning: string
  destructive: string
}

export type CustomThemeOverrides = Partial<
  Pick<ThemePreset, 'primary' | 'background' | 'card' | 'sidebar' | 'foreground'>
>

export interface ResolvedThemePalette extends ThemePreset {
  brand: string
  brandHover: string
  brandPressed: string
  brandForeground: string
  primaryHover: string
  primaryPressed: string
  primaryForeground: string
  primaryHoverForeground: string
  primaryPressedForeground: string
  brandSoft: string
  focusRing: string
  destructiveForeground: string
  hasCustomSurfaceText: boolean
}

export const LIGHT_THEME_PRESETS: Record<string, ThemePreset> = {
  'emerald-light': {
    id: 'emerald-light',
    label: 'Emerald',
    background: '#f8faf9',
    card: '#ffffff',
    popover: '#ffffff',
    sidebar: '#f2f5f3',
    sidebarBorder: '#e2e8e5',
    secondary: '#eff3f0',
    muted: '#eff3f0',
    accent: '#e6ece8',
    border: '#e2e8e5',
    input: '#cbd5d0',
    inputBg: '#ffffff',
    inputDisabled: '#f2f5f3',
    tableHeader: '#f8faf9',
    tableHover: '#f2f5f3',
    foreground: '#0f172a',
    text2: '#334155',
    mutedForeground: '#525b68',
    placeholder: '#7b8594',
    primary: '#047857',
    info: '#1d4ed8',
    success: '#047857',
    warning: '#d97706',
    destructive: '#dc2626',
  },
  'monochrome-light': {
    id: 'monochrome-light',
    label: 'Minimal',
    background: '#fafafa',
    card: '#ffffff',
    popover: '#ffffff',
    sidebar: '#f4f4f5',
    sidebarBorder: '#e4e4e7',
    secondary: '#f4f4f5',
    muted: '#f4f4f5',
    accent: '#ececee',
    border: '#e4e4e7',
    input: '#d4d4d8',
    inputBg: '#ffffff',
    inputDisabled: '#f4f4f5',
    tableHeader: '#fafafa',
    tableHover: '#f4f4f5',
    foreground: '#09090b',
    text2: '#27272a',
    mutedForeground: '#52525b',
    placeholder: '#7c7c85',
    primary: '#18181b',
    info: '#2563eb',
    success: '#15803d',
    warning: '#d97706',
    destructive: '#dc2626',
  },
  'apple-light': {
    id: 'apple-light',
    label: 'Apple Blue',
    background: '#f5f5f7',
    card: '#ffffff',
    popover: '#ffffff',
    sidebar: '#eeeef1',
    sidebarBorder: '#e2e2e7',
    secondary: '#ececf0',
    muted: '#ececf0',
    accent: '#e4e4ea',
    border: '#e2e2e7',
    input: '#d1d1d8',
    inputBg: '#ffffff',
    inputDisabled: '#f2f2f5',
    tableHeader: '#f7f7f9',
    tableHover: '#f2f2f5',
    foreground: '#1d1d1f',
    text2: '#3a3a3d',
    mutedForeground: '#55555b',
    placeholder: '#808087',
    primary: '#0066cc',
    info: '#0066cc',
    success: '#15803d',
    warning: '#d97706',
    destructive: '#dc2626',
  },
  'indigo-light': {
    id: 'indigo-light',
    label: 'Indigo',
    background: '#f9fafb',
    card: '#ffffff',
    popover: '#ffffff',
    sidebar: '#f3f4f6',
    sidebarBorder: '#e5e7eb',
    secondary: '#f3f4f6',
    muted: '#f3f4f6',
    accent: '#ebedf0',
    border: '#e5e7eb',
    input: '#d1d5db',
    inputBg: '#ffffff',
    inputDisabled: '#f3f4f6',
    tableHeader: '#f9fafb',
    tableHover: '#f3f4f6',
    foreground: '#111827',
    text2: '#374151',
    mutedForeground: '#525866',
    placeholder: '#7e8694',
    primary: '#4f46e5',
    info: '#4f46e5',
    success: '#15803d',
    warning: '#d97706',
    destructive: '#dc2626',
  },
  'amber-light': {
    id: 'amber-light',
    label: 'Amber',
    background: '#faf9f7',
    card: '#ffffff',
    popover: '#ffffff',
    sidebar: '#f3f1ed',
    sidebarBorder: '#e6e2dc',
    secondary: '#f1eee9',
    muted: '#f1eee9',
    accent: '#eae5de',
    border: '#e6e2dc',
    input: '#d6d0c7',
    inputBg: '#ffffff',
    inputDisabled: '#f3f1ed',
    tableHeader: '#faf9f7',
    tableHover: '#f3f1ed',
    foreground: '#1c1917',
    text2: '#3f3a36',
    mutedForeground: '#5d5752',
    placeholder: '#87807a',
    primary: '#c2410c',
    info: '#2563eb',
    success: '#15803d',
    warning: '#d97706',
    destructive: '#dc2626',
  },
}

export const DARK_THEME_PRESETS: Record<string, ThemePreset> = {
  'emerald-dark': {
    id: 'emerald-dark',
    label: 'Supabase Emerald',
    background: '#0c0c0f',
    card: '#141418',
    popover: '#1b1b21',
    sidebar: '#101014',
    sidebarBorder: '#23232a',
    secondary: '#1e1e24',
    muted: '#19191f',
    accent: '#25252d',
    border: '#27272f',
    input: '#30303a',
    inputBg: '#101014',
    inputDisabled: '#18181e',
    tableHeader: '#17171d',
    tableHover: '#1f1f27',
    foreground: '#f8fafc',
    text2: '#e2e8f0',
    mutedForeground: '#b4bfce',
    placeholder: '#8c98aa',
    primary: '#10b981',
    info: '#38bdf8',
    success: '#10b981',
    warning: '#f59e0b',
    destructive: '#dc2626',
  },
  'monochrome-dark': {
    id: 'monochrome-dark',
    label: 'Minimal Dark',
    background: '#09090b',
    card: '#111113',
    popover: '#18181b',
    sidebar: '#0c0c0e',
    sidebarBorder: '#222225',
    secondary: '#1c1c1f',
    muted: '#18181b',
    accent: '#222226',
    border: '#27272a',
    input: '#2e2e32',
    inputBg: '#0d0d0f',
    inputDisabled: '#161619',
    tableHeader: '#141417',
    tableHover: '#1a1a1e',
    foreground: '#ffffff',
    text2: '#e4e4e7',
    mutedForeground: '#b8b8c2',
    placeholder: '#8e8e98',
    primary: '#fafafa',
    info: '#60a5fa',
    success: '#22c55e',
    warning: '#f59e0b',
    destructive: '#dc2626',
  },
  'apple-dark': {
    id: 'apple-dark',
    label: 'Apple Graphite',
    background: '#111214',
    card: '#191b1f',
    popover: '#21242a',
    sidebar: '#141619',
    sidebarBorder: '#262930',
    secondary: '#22252b',
    muted: '#1d2025',
    accent: '#282c34',
    border: '#2a2d34',
    input: '#323640',
    inputBg: '#131518',
    inputDisabled: '#1b1e23',
    tableHeader: '#1c1f24',
    tableHover: '#22262d',
    foreground: '#f8fafc',
    text2: '#e2e6ed',
    mutedForeground: '#b4bcc8',
    placeholder: '#8c94a3',
    primary: '#0a84ff',
    info: '#0a84ff',
    success: '#30d158',
    warning: '#ff9f0a',
    destructive: '#dc2626',
  },
  'indigo-dark': {
    id: 'indigo-dark',
    label: 'Obsidian Indigo',
    background: '#0d1117',
    card: '#151a22',
    popover: '#1c222d',
    sidebar: '#0a0d12',
    sidebarBorder: '#21262d',
    secondary: '#1d232e',
    muted: '#181e28',
    accent: '#232a37',
    border: '#262c36',
    input: '#303744',
    inputBg: '#0e131a',
    inputDisabled: '#161b23',
    tableHeader: '#171d26',
    tableHover: '#1e2530',
    foreground: '#f8fafc',
    text2: '#dce3ec',
    mutedForeground: '#b0bac6',
    placeholder: '#8893a2',
    primary: '#818cf8',
    info: '#60a5fa',
    success: '#22c55e',
    warning: '#f59e0b',
    destructive: '#dc2626',
  },
  'amber-dark': {
    id: 'amber-dark',
    label: 'Warm Amber',
    background: '#111010',
    card: '#1a1917',
    popover: '#22201d',
    sidebar: '#141312',
    sidebarBorder: '#292623',
    secondary: '#24221f',
    muted: '#1e1c1a',
    accent: '#2c2925',
    border: '#2d2a26',
    input: '#38342e',
    inputBg: '#141311',
    inputDisabled: '#1d1b19',
    tableHeader: '#1d1b19',
    tableHover: '#24221f',
    foreground: '#faf9f7',
    text2: '#e5e2dc',
    mutedForeground: '#bcb6ad',
    placeholder: '#948e84',
    primary: '#f97316',
    info: '#60a5fa',
    success: '#22c55e',
    warning: '#f59e0b',
    destructive: '#dc2626',
  },
}

const HEX_RE = /^#([0-9a-fA-F]{6})$/

interface RgbColor {
  r: number
  g: number
  b: number
}

function parseHex(hex: string | undefined): RgbColor | null {
  if (typeof hex !== 'string' || !HEX_RE.test(hex.trim())) return null
  const clean = hex.trim().slice(1)
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  }
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)))
}

function toHex({ r, g, b }: RgbColor): string {
  return '#' + [r, g, b].map(v => clampByte(v).toString(16).padStart(2, '0')).join('')
}

function shiftHex(hex: string, amount: number): string {
  const rgb = parseHex(hex)
  if (!rgb) return hex
  return toHex({
    r: rgb.r + amount,
    g: rgb.g + amount,
    b: rgb.b + amount,
  })
}

function hexToRgba(hex: string, alpha: number): string {
  const rgb = parseHex(hex)
  if (!rgb) return `rgba(24, 24, 27, ${alpha})`
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`
}

function getRelativeLuminance({ r, g, b }: RgbColor): number {
  const toLinear = (channel: number) => {
    const s = channel / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

function getContrastRatio(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

const DARK_INK_LUMINANCE = getRelativeLuminance({ r: 9, g: 9, b: 11 })
const WHITE_LUMINANCE = 1

export function getContrastForeground(hex: string): string {
  const rgb = parseHex(hex)
  if (!rgb) return '#ffffff'
  const lum = getRelativeLuminance(rgb)
  const contrastWithWhite = getContrastRatio(WHITE_LUMINANCE, lum)
  const contrastWithDark = getContrastRatio(lum, DARK_INK_LUMINANCE)
  if (Math.max(contrastWithDark, contrastWithWhite) < 4.5) {
    return '#000000'
  }
  return contrastWithDark > contrastWithWhite ? '#09090b' : '#ffffff'
}

const CUSTOMIZABLE_KEYS = ['primary', 'background', 'card', 'sidebar', 'foreground'] as const

export function resolveThemePalette(
  isDark: boolean,
  lightPresetId = 'emerald-light',
  darkPresetId = 'emerald-dark',
  customLight: CustomThemeOverrides = {},
  customDark: CustomThemeOverrides = {},
): ResolvedThemePalette {
  const base = isDark
    ? (DARK_THEME_PRESETS[darkPresetId] || DARK_THEME_PRESETS['emerald-dark'])
    : (LIGHT_THEME_PRESETS[lightPresetId] || LIGHT_THEME_PRESETS['emerald-light'])

  const custom = isDark ? (customDark || {}) : (customLight || {})
  const merged: ThemePreset = { ...base }

  for (const key of CUSTOMIZABLE_KEYS) {
    const val = custom[key]
    if (val && parseHex(val)) {
      merged[key] = val.trim()
    }
  }

  const hasCustomCard = !!(custom.card && parseHex(custom.card))
  const hasCustomForeground = !!(custom.foreground && parseHex(custom.foreground))

  // Keep popover, inputs, table surfaces, and text colors readable when custom surfaces or foreground are configured
  if (hasCustomCard) {
    const cardHex = custom.card!.trim()
    const cardRgb = parseHex(cardHex)!
    const cardLum = getRelativeLuminance(cardRgb)
    const cardIsDark = cardLum < 0.2
    merged.popover = shiftHex(cardHex, cardIsDark ? 8 : 0)
    merged.inputBg = cardHex
    merged.inputDisabled = shiftHex(cardHex, cardIsDark ? 10 : -10)
    merged.tableHeader = shiftHex(cardHex, cardIsDark ? 6 : -6)
    merged.tableHover = shiftHex(cardHex, cardIsDark ? 12 : -10)
    if (!hasCustomForeground) {
      const currentFgRgb = parseHex(merged.foreground)
      const currentContrast = currentFgRgb ? getContrastRatio(cardLum, getRelativeLuminance(currentFgRgb)) : 0
      if (currentContrast < 4.5) {
        merged.foreground = cardIsDark ? '#f8fafc' : '#0f172a'
      }
    }
    merged.text2 = hasCustomForeground ? merged.foreground : (cardIsDark ? '#e2e8f0' : '#334155')
    merged.mutedForeground = cardIsDark ? '#b4bfce' : '#525b68'
    merged.placeholder = cardIsDark ? '#8c98aa' : '#7b8594'
  } else if (hasCustomForeground) {
    merged.text2 = merged.foreground
  }

  const primaryLum = (() => {
    const rgb = parseHex(merged.primary)
    return rgb ? getRelativeLuminance(rgb) : 0.2
  })()

  const primaryHover = isDark
    ? (primaryLum > 0.6 ? shiftHex(merged.primary, -22) : shiftHex(merged.primary, 18))
    : (primaryLum < 0.05 ? shiftHex(merged.primary, 24) : shiftHex(merged.primary, -16))
  const primaryPressed = isDark
    ? (primaryLum > 0.6 ? shiftHex(merged.primary, -38) : shiftHex(merged.primary, -14))
    : (primaryLum < 0.05 ? shiftHex(merged.primary, 38) : shiftHex(merged.primary, -30))

  const primaryForeground = getContrastForeground(merged.primary)
  const primaryHoverForeground = getContrastForeground(primaryHover)
  const primaryPressedForeground = getContrastForeground(primaryPressed)
  const brandSoft = hexToRgba(merged.primary, isDark ? (primaryLum > 0.6 ? 0.11 : 0.16) : 0.11)
  const focusRing = hexToRgba(merged.primary, isDark ? 0.24 : 0.18)

  return {
    ...merged,
    brand: merged.primary,
    brandHover: primaryHover,
    brandPressed: primaryPressed,
    brandForeground: primaryForeground,
    primaryHover,
    primaryPressed,
    primaryForeground,
    primaryHoverForeground,
    primaryPressedForeground,
    brandSoft,
    focusRing,
    destructiveForeground: getContrastForeground(merged.destructive),
    hasCustomSurfaceText: hasCustomCard || hasCustomForeground,
  }
}

export function applyThemeCssVariables(palette: ResolvedThemePalette | null | undefined): void {
  if (typeof document === 'undefined' || !palette) return
  const root = document.documentElement.style
  const map: Record<string, string> = {
    '--background': palette.background,
    '--foreground': palette.foreground,
    '--card': palette.card,
    '--card-foreground': palette.foreground,
    '--popover': palette.popover,
    '--popover-foreground': palette.foreground,
    '--primary': palette.primary,
    '--primary-foreground': palette.primaryForeground,
    '--brand': palette.brand,
    '--brand-hover': palette.brandHover,
    '--brand-foreground': palette.brandForeground,
    '--brand-soft': palette.brandSoft,
    '--secondary': palette.secondary,
    '--secondary-foreground': palette.foreground,
    '--muted': palette.muted,
    '--muted-foreground': palette.mutedForeground,
    '--accent': palette.accent,
    '--accent-foreground': palette.foreground,
    '--destructive': palette.destructive,
    '--destructive-foreground': palette.destructiveForeground,
    '--border': palette.border,
    '--input': palette.input,
    '--ring': palette.primary,
    '--sidebar': palette.sidebar,
    '--sidebar-border': palette.sidebarBorder,
  }
  for (const [key, val] of Object.entries(map)) {
    if (val) root.setProperty(key, val)
  }
}
