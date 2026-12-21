// Colors that only depend on the theme mode. The highlight color completes them.
export type NeutralColors = Omit<
  ThemeColors,
  | 'elementHighlightFocus'
  | 'elementHighlightFocusTextColor'
  | 'elementHighlightFocusTextPrimary'
  | 'highlightText'
  | 'info'
  | 'buttonBackground'
  | 'buttonBackgroundHover'
>

const sharedColors = {
  textSecondary: '#92929d',
  cardDarkBackground: 'rgba(0,0,0,0.65)',
  cardDarkTextPrimary: '#f3f3f3',
  cardDarkTextSecondary: '#92929d',
  disabled: '#b2b2b2',
  success: '#5caa68',
  warning: '#dba00b',
  buttonText: '#f3f3f3',
  sidebarBackground: '#2a2a2a',
  sidebarTextPrimary: '#d9d9d9',
  sidebarTextPrimaryHover: '#333333',
  sidebarSeparator: '#3f4248',
  playerButtonDisabled: '#92929d',
  playerTimeline: '#747474',
  playerTimelineElapsed: '#fff',
  scrollbarBackground: 'transparent',
  scrollbarColor: 'rgba(0,0,0,0.5)',
}

export const darkColors: NeutralColors = {
  ...sharedColors,
  background: '#323638',
  separator: '#292c2f',
  textPrimary: '#eee',
  elementHighlight: '#202124',
  cardLightBackground: '#4c5052',
  error: '#ec6262',
  buttonActionBackgroundHover: 'rgba(255,255,255,0.05)',
  selectOptionBackgroundHover: '#eee',
  inputBackground: '#eee',
  contextMenuBackground: '#292c2f',
  contextMenuSeparator: '#747474',
  contextMenuItemHoverBackground: '#d9d9d9',
  contextMenuItemHoverText: '#333333',
}

export const lightColors: NeutralColors = {
  ...sharedColors,
  background: '#f3f3f3',
  separator: '#e1e1e1',
  textPrimary: '#000',
  elementHighlight: '#e1e1e1',
  cardLightBackground: '#e0dfdf',
  error: '#cb2a2a',
  buttonActionBackgroundHover: 'rgba(0,0,0,0.05)',
  selectOptionBackgroundHover: '#d9d9d9',
  inputBackground: '#f3f3f3',
  contextMenuBackground: '#e1e1e1',
  contextMenuSeparator: '#b2b2b2',
  contextMenuItemHoverBackground: '#747474',
  contextMenuItemHoverText: '#f3f3f3',
}

// Every text reaches a contrast ratio of at least 4.5:1 with its background.
export const highContrastDarkColors: NeutralColors = {
  ...darkColors,
  textPrimary: '#ffffff',
  textSecondary: '#c4c4cc',
  separator: '#5a5e62',
  selectOptionBackgroundHover: '#202124',
  buttonText: '#ffffff',
  sidebarTextPrimaryHover: '#000000',
  contextMenuSeparator: '#a0a0a0',
  contextMenuItemHoverText: '#000000',
}

export const highContrastLightColors: NeutralColors = {
  ...lightColors,
  textPrimary: '#000000',
  textSecondary: '#4a4a52',
  separator: '#9a9a9a',
  buttonText: '#ffffff',
  sidebarTextPrimaryHover: '#000000',
  contextMenuSeparator: '#6a6a6a',
  contextMenuItemHoverBackground: '#4a4a4a',
  contextMenuItemHoverText: '#ffffff',
}
