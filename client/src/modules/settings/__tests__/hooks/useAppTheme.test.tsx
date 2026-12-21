import type { PropsWithChildren } from 'react'
import { act, renderHook } from '@testing-library/react'
import { Provider } from 'react-redux'
import { makeStore } from 'store/store'
import { setTheme } from 'modules/settings/store'
import useAppTheme from 'modules/settings/hooks/useAppTheme'

// Jsdom doesn't implement window.matchMedia.
const mockSystemColorScheme = (isDark: boolean) => {
  const listeners = new Set<() => void>()
  const mediaQuery = {
    matches: isDark,
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      listeners.delete(listener),
  }
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mediaQuery)
  )

  return {
    change: (dark: boolean) => {
      mediaQuery.matches = dark
      listeners.forEach((listener) => listener())
    },
  }
}

const renderAppTheme = (store = makeStore()) =>
  renderHook(() => useAppTheme(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <Provider store={store}>{children}</Provider>
    ),
  })

describe('useAppTheme', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('builds the theme from the selected mode and highlight color', () => {
    mockSystemColorScheme(true)
    const store = makeStore()
    store.dispatch(
      setTheme({ mode: 'light', highlight: 'orange', highContrast: false })
    )

    const { result } = renderAppTheme(store)

    expect(result.current.isDark).toBe(false)
    expect(result.current.colors.buttonBackground).toBe('#e96a38')
  })

  it('follows the system color scheme in system mode', () => {
    const system = mockSystemColorScheme(false)
    const store = makeStore()
    store.dispatch(
      setTheme({ mode: 'system', highlight: 'teal', highContrast: false })
    )

    const { result } = renderAppTheme(store)

    expect(result.current.isDark).toBe(false)

    act(() => system.change(true))

    expect(result.current.isDark).toBe(true)
  })

  it('uses the dark theme in system mode when the system scheme is unknown', () => {
    const store = makeStore()
    store.dispatch(
      setTheme({ mode: 'system', highlight: 'teal', highContrast: false })
    )

    const { result } = renderAppTheme(store)

    expect(result.current.isDark).toBe(true)
  })
})
