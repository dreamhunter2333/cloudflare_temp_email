import type { GlobalThemeOverrides } from 'naive-ui'
import { resolveThemePalette, type ResolvedThemePalette } from './presets'

const ARABIC_FONT = "'Noto Sans Arabic', system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif"

/**
 * Builds Naive UI theme overrides directly from the active resolved palette
 * so Naive UI and CSS token themes stay synchronized while preserving existing
 * system fonts and Arabic RTL font loading.
 */
export function getNaiveThemeOverrides(
  isDark: boolean,
  isRtl = false,
  palette: ResolvedThemePalette | null = null,
): GlobalThemeOverrides {
  const p = palette || resolveThemePalette(isDark)

  return {
    common: {
      ...(isRtl ? { fontFamily: ARABIC_FONT } : {}),
      borderRadius: '8px',
      borderRadiusSmall: '6px',
      primaryColor: p.primary,
      primaryColorHover: p.primaryHover,
      primaryColorPressed: p.primaryPressed,
      primaryColorSuppl: p.primaryHover,
      infoColor: p.info,
      infoColorHover: p.info,
      infoColorPressed: p.info,
      successColor: p.success,
      warningColor: p.warning,
      errorColor: p.destructive,
      errorColorHover: p.destructive,
      errorColorPressed: p.destructive,
      bodyColor: p.background,
      cardColor: p.card,
      modalColor: p.card,
      popoverColor: p.popover,
      tableColor: p.card,
      tableColorHover: p.tableHover,
      tableHeaderColor: p.tableHeader,
      inputColor: p.inputBg,
      inputColorDisabled: p.inputDisabled,
      borderColor: p.border,
      dividerColor: p.border,
      textColorBase: p.foreground,
      textColor1: p.foreground,
      textColor3: p.mutedForeground,
      placeholderColor: p.placeholder,
      pressedColor: isDark ? 'rgba(255, 255, 255, 0.1)' : p.border,
      tagColor: p.secondary,
    },
    Card: {
      borderRadius: '12px',
      borderColor: p.border,
      color: p.card,
      colorEmbedded: p.card,
      titleFontWeight: '600',
    },
    Button: {
      borderRadiusMedium: '8px',
      borderRadiusSmall: '7px',
      borderRadiusTiny: '6px',
      fontWeight: '500',
      textColorPrimary: p.primaryForeground,
      textColorHoverPrimary: p.primaryHoverForeground,
      textColorPressedPrimary: p.primaryPressedForeground,
      textColorFocusPrimary: p.primaryHoverForeground,
      textColorDisabledPrimary: p.primaryForeground,
      textColorError: p.destructiveForeground,
      textColorHoverError: p.destructiveForeground,
      textColorPressedError: p.destructiveForeground,
      textColorFocusError: p.destructiveForeground,
      textColorDisabledError: p.destructiveForeground,
    },
    Input: {
      borderRadius: '8px',
      color: p.inputBg,
      colorFocus: p.inputBg,
      border: `1px solid ${p.border}`,
      borderHover: `1px solid ${p.input}`,
      borderFocus: `1px solid ${p.primary}`,
      boxShadowFocus: `0 0 0 2px ${p.focusRing}`,
      groupLabelColor: p.secondary,
      groupLabelBorder: `1px solid ${p.border}`,
      groupLabelTextColor: p.text2,
    },
    InternalSelection: {
      borderRadius: '8px',
      color: p.inputBg,
      colorActive: p.inputBg,
      border: `1px solid ${p.border}`,
      borderHover: `1px solid ${p.input}`,
      borderActive: `1px solid ${p.primary}`,
      borderFocus: `1px solid ${p.primary}`,
      boxShadowFocus: `0 0 0 2px ${p.focusRing}`,
    },
    DataTable: {
      borderRadius: '10px',
      thColor: p.tableHeader,
      thTextColor: p.mutedForeground,
      tdColor: p.card,
      tdColorHover: p.tableHover,
      borderColor: p.border,
    },
    Dialog: {
      borderRadius: '12px',
      color: p.card,
    },
    Modal: {
      borderRadius: '12px',
      color: p.card,
    },
    Dropdown: {
      borderRadius: '10px',
      color: p.popover,
    },
    Popover: {
      borderRadius: '10px',
      color: p.popover,
    },
    Tabs: {
      tabBorderRadius: '8px',
    },
  }
}
