import 'styled-components'

export declare global {
  type ThemeColors = {
    background: string
    separator: string
    textPrimary: string
    textSecondary: string
    elementHighlight: string
    elementHighlightFocus: string
    elementHighlightFocusTextColor: string
    // Main text of a focused element (secondary texts use the color above).
    elementHighlightFocusTextPrimary: string
    // Highlight color used for texts and icons over the page background.
    highlightText: string
    cardLightBackground: string
    cardDarkBackground: string
    cardDarkTextPrimary: string
    cardDarkTextSecondary: string
    disabled: string
    success: string
    info: string
    warning: string
    error: string
    buttonBackground: string
    buttonBackgroundHover: string
    buttonText: string
    buttonActionBackgroundHover: string
    selectOptionBackgroundHover: string
    inputBackground: string
    sidebarBackground: string
    sidebarTextPrimary: string
    sidebarTextPrimaryHover: string
    sidebarSeparator: string
    playerButtonDisabled: string
    playerTimeline: string
    playerTimelineElapsed: string
    scrollbarBackground: string
    scrollbarColor: string
    contextMenuBackground: string
    contextMenuSeparator: string
    contextMenuItemHoverBackground: string
    contextMenuItemHoverText: string
  }
}

declare module 'styled-components' {
  export interface DefaultTheme {
    colors: ThemeColors

    // Type of theme.
    isDark: boolean

    layout: {
      // Used for all list items.
      itemHeight: string
      // Max witch for the content area when not full page.
      contentMaxWidth: string
      sidebarWidth: string
    }

    buttons: {
      height: string
      padding: string
      fontSize: string
      iconSize: number
      color: string
      backgroundColor: string
      backgroundColorHover: string
      backgroundColorDisabled: string
      colorDisabled: string
    }

    actionBar: {
      // Hover and active background of the buttons at the end of the top bar.
      buttonBackgroundHover: string
    }

    player: {
      buttons: {
        color: string
        colorHover: string
        colorDisabled: string
        colorEnabled: string
      }
      timeline: {
        color: string
        colorElapsed: string
      }
    }

    nowPlaying: {
      backgroundColor: string
      textPrimaryColor: string
      textSecondaryColor: string
    }

    dashboard: {
      backgroundColor: string
      textPrimaryColor: string
      textSecondaryColor: string
    }
  }
}
