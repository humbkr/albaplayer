// Curated highlight colors: each one keeps a readable contrast with the
// button text and both light and dark backgrounds.
// - main: buttons, focused elements in dark mode, info notifications
// - light: hover state, focused elements in light mode
// - dark: text displayed over a focused element
export type HighlightColor = {
  main: string
  light: string
  dark: string
}

// Ordered by wavelength, from the longest (red) to the shortest (purple).
// Pink is not a spectral color: it comes last.
export const highlightColors = {
  red: { main: '#d64545', light: '#e86060', dark: '#5a1a1a' },
  orange: { main: '#e96a38', light: '#f97c4b', dark: '#7e2806' },
  green: { main: '#3f9b4a', light: '#52b85e', dark: '#1a4820' },
  teal: { main: '#019a8b', light: '#00bdab', dark: '#004740' },
  cyan: { main: '#00aba9', light: '#1fc7c4', dark: '#005655' },
  blue: { main: '#2f7fd1', light: '#4a97e8', dark: '#10355d' },
  indigo: { main: '#5c6bc0', light: '#7584d6', dark: '#1f254d' },
  purple: { main: '#8e5cc4', light: '#a476d9', dark: '#36214f' },
  pink: { main: '#d14d8a', light: '#e468a2', dark: '#5c1e3b' },
} satisfies Record<string, HighlightColor>

export type HighlightColorId = keyof typeof highlightColors

export const DEFAULT_HIGHLIGHT_COLOR: HighlightColorId = 'teal'
