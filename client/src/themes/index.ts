import type { DefaultTheme } from 'styled-components'
import type { HighlightColorId, HighlightColor } from 'themes/highlightColors'
import {
  DEFAULT_HIGHLIGHT_COLOR,
  highlightColors,
} from 'themes/highlightColors'
import type { NeutralColors } from 'themes/neutralColors'
import {
  darkColors,
  highContrastDarkColors,
  highContrastLightColors,
  lightColors,
} from 'themes/neutralColors'
import { ensureContrast, mix, readableTextColor } from 'themes/contrast'

export type ColorScheme = 'light' | 'dark'
// 'system' follows the color scheme of the operating system.
export type ThemeMode = ColorScheme | 'system'

export type ThemeSettings = {
  mode: ThemeMode
  highlight: HighlightColorId
  highContrast: boolean
}

export const defaultThemeSettings: ThemeSettings = {
  mode: 'dark',
  highlight: DEFAULT_HIGHLIGHT_COLOR,
  highContrast: false,
}

type HighlightThemeColors = Omit<ThemeColors, keyof NeutralColors>

function getHighlightThemeColors(
  isDark: boolean,
  highlight: HighlightColor,
  neutrals: NeutralColors
): HighlightThemeColors {
  const focus = isDark ? highlight.main : highlight.light

  return {
    elementHighlightFocus: focus,
    elementHighlightFocusTextColor: highlight.dark,
    elementHighlightFocusTextPrimary: neutrals.textPrimary,
    highlightText: focus,
    info: highlight.main,
    buttonBackground: highlight.main,
    buttonBackgroundHover: highlight.light,
  }
}

function getHighContrastHighlightThemeColors(
  isDark: boolean,
  highlight: HighlightColor,
  neutrals: NeutralColors
): HighlightThemeColors {
  const highlightText = ensureContrast(
    isDark ? highlight.light : highlight.dark,
    neutrals.background
  )
  // Buttons and selects also use their color for texts and borders over the
  // page background: it must stay readable there.
  const buttonHover = ensureContrast(
    mix(highlightText, isDark ? '#ffffff' : '#000000', 0.3),
    neutrals.background
  )

  return {
    // Also used over the sidebar, which is dark in both modes.
    elementHighlightFocus: ensureContrast(
      highlight.light,
      neutrals.sidebarBackground
    ),
    elementHighlightFocusTextColor: '#000000',
    elementHighlightFocusTextPrimary: '#000000',
    highlightText,
    info: highlightText,
    buttonBackground: highlightText,
    buttonBackgroundHover: buttonHover,
  }
}

export function buildTheme(
  scheme: ColorScheme,
  highlightId: HighlightColorId,
  highContrast = false
): DefaultTheme {
  const isDark = scheme === 'dark'
  // Unknown ids can come from a stored theme saved by another app version.
  const highlight =
    highlightColors[highlightId] ?? highlightColors[DEFAULT_HIGHLIGHT_COLOR]

  let neutrals = isDark ? darkColors : lightColors
  if (highContrast) {
    neutrals = isDark ? highContrastDarkColors : highContrastLightColors
  }

  const colors: ThemeColors = {
    ...neutrals,
    ...(highContrast
      ? getHighContrastHighlightThemeColors(isDark, highlight, neutrals)
      : getHighlightThemeColors(isDark, highlight, neutrals)),
  }

  return {
    colors,

    // Type of theme.
    isDark,

    layout: {
      // Used for all list items.
      itemHeight: '50px',
      // Max witch for the content area when not full page.
      contentMaxWidth: '1060px',
      sidebarWidth: '280px',
    },

    buttons: {
      height: '32px',
      padding: '0 16px',
      fontSize: '1em',
      iconSize: 24,
      // Text of the raised buttons.
      color: highContrast
        ? readableTextColor(colors.buttonBackground)
        : colors.buttonText,
      backgroundColor: colors.buttonBackground,
      backgroundColorHover: colors.buttonBackgroundHover,
      backgroundColorDisabled: colors.disabled,
      colorDisabled: readableTextColor(colors.disabled),
    },

    actionBar: {
      // The light theme background is too bright over the dark top bar.
      buttonBackgroundHover: isDark
        ? colors.background
        : `color-mix(in srgb, ${colors.background} 10%, transparent)`,
    },

    player: {
      buttons: {
        color: colors.sidebarTextPrimary,
        colorHover: colors.elementHighlightFocus,
        colorDisabled: colors.playerButtonDisabled,
        colorEnabled: colors.elementHighlightFocus,
      },
      timeline: {
        color: colors.playerButtonDisabled,
        colorElapsed: colors.playerTimelineElapsed,
      },
    },

    nowPlaying: {
      backgroundColor: colors.cardDarkBackground,
      textPrimaryColor: colors.cardDarkTextPrimary,
      textSecondaryColor: colors.cardDarkTextSecondary,
    },

    dashboard: {
      backgroundColor: colors.cardDarkBackground,
      textPrimaryColor: colors.cardDarkTextPrimary,
      textSecondaryColor: colors.cardDarkTextSecondary,
    },
  }
}

// Fixed themes of the previous app versions, stored by name.
const legacyThemes: Record<string, ThemeSettings> = {
  default: { mode: 'dark', highlight: 'teal', highContrast: false },
  darkOrange: { mode: 'dark', highlight: 'orange', highContrast: false },
  light: { mode: 'light', highlight: 'teal', highContrast: false },
}

export function themeSettingsFromLegacyName(name: string): ThemeSettings {
  return legacyThemes[name] ?? defaultThemeSettings
}
