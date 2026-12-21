import { useMemo, useSyncExternalStore } from 'react'
import type { DefaultTheme } from 'styled-components'
import type { ColorScheme } from 'themes'
import { buildTheme } from 'themes'
import { useAppSelector } from 'store/hooks'

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'

// Not implemented by jsdom.
const supportsMatchMedia = () => typeof window.matchMedia === 'function'

function subscribeToColorScheme(onChange: () => void) {
  if (!supportsMatchMedia()) {
    return () => {}
  }

  const mediaQuery = window.matchMedia(DARK_SCHEME_QUERY)
  mediaQuery.addEventListener('change', onChange)

  return () => mediaQuery.removeEventListener('change', onChange)
}

function getSystemColorScheme(): ColorScheme {
  if (!supportsMatchMedia()) {
    return 'dark'
  }

  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light'
}

/**
 * The color scheme of the operating system. Read synchronously so that the
 * first render already uses the right theme.
 */
export function useSystemColorScheme() {
  return useSyncExternalStore(subscribeToColorScheme, getSystemColorScheme)
}

/**
 * The styled-components theme built from the theme settings of this device.
 */
export default function useAppTheme(): DefaultTheme {
  const { mode, highlight, highContrast } = useAppSelector(
    (state) => state.settings.theme
  )
  const systemScheme = useSystemColorScheme()
  const scheme = mode === 'system' ? systemScheme : mode

  return useMemo(
    () => buildTheme(scheme, highlight, highContrast),
    [scheme, highlight, highContrast]
  )
}
