import { screen } from '@testing-library/react'
// Load the store before the component to avoid a circular import.
import { renderWithProviders } from 'common/utils/testing/test-utils'
import { initialState as settingsInitialState } from 'modules/settings/store'
import GlobalSettings from 'modules/settings/components/GlobalSettings'

const renderSettings = () =>
  renderWithProviders(<GlobalSettings />, {
    preloadedState: {
      settings: {
        ...settingsInitialState,
        theme: { mode: 'dark', highlight: 'teal', highContrast: false },
      },
    },
  })

describe('GlobalSettings', () => {
  it('displays the current theme mode and highlight color', () => {
    renderSettings()

    expect(
      screen.getByText('settings.global.themeModes.dark')
    ).toBeInTheDocument()
    expect(
      screen.getByRole('radio', {
        name: 'settings.global.highlightColors.teal',
      })
    ).toBeChecked()
    expect(
      screen.getByRole('radio', {
        name: 'settings.global.highlightColors.orange',
      })
    ).not.toBeChecked()
  })

  it('changes the theme mode', async () => {
    const { store, user } = renderSettings()

    await user.click(
      screen.getByRole('combobox', { name: 'settings.global.themeMode' })
    )
    await user.click(screen.getByText('settings.global.themeModes.system'))

    expect(store.getState().settings.theme).toEqual({
      mode: 'system',
      highlight: 'teal',
      highContrast: false,
    })
  })

  it('changes the highlight color', async () => {
    const { store, user } = renderSettings()

    await user.click(
      screen.getByRole('radio', {
        name: 'settings.global.highlightColors.purple',
      })
    )

    expect(store.getState().settings.theme).toEqual({
      mode: 'dark',
      highlight: 'purple',
      highContrast: false,
    })
    expect(
      screen.getByRole('radio', {
        name: 'settings.global.highlightColors.purple',
      })
    ).toBeChecked()
  })

  it('toggles the high contrast mode', async () => {
    const { store, user } = renderSettings()
    const checkbox = screen.getByRole('checkbox', {
      name: 'settings.global.highContrast',
    })

    expect(checkbox).not.toBeChecked()

    await user.click(checkbox)

    expect(checkbox).toBeChecked()
    expect(store.getState().settings.theme.highContrast).toBe(true)
  })
})
