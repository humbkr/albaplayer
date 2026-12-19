import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Mock } from 'vitest'
import type * as SettingsStore from 'modules/settings/store'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import Administration from 'modules/settings/scenes/Administration'
import { useGetAppConfigQuery } from 'modules/settings/api'
import { useGetUserQuery } from 'modules/user/api'

vi.mock('modules/library/components/LibrarySettings', () => ({
  default: () => <div data-testid="LibrarySettings" />,
}))
vi.mock('modules/user/scenes/UsersSettings', () => ({
  default: () => <div data-testid="UsersSettings" />,
}))
vi.mock('modules/logs/components/LogsSettings', () => ({
  default: () => <div data-testid="LogsSettings" />,
}))
vi.mock('modules/settings/store', async (importOriginal) => ({
  ...(await importOriginal<typeof SettingsStore>()),
  initSettings: () => ({ type: 'settings/init/mock' }),
}))
vi.mock('modules/settings/api', () => ({
  useGetAppConfigQuery: vi.fn(),
}))
vi.mock('modules/user/api', () => ({
  useGetUserQuery: vi.fn(),
}))

const useGetAppConfigQueryMock = useGetAppConfigQuery as Mock
const useGetUserQueryMock = useGetUserQuery as Mock

describe('Administration scene', () => {
  beforeEach(() => {
    useGetAppConfigQueryMock.mockReturnValue({ data: { authEnabled: true } })
    useGetUserQueryMock.mockReturnValue({
      data: { id: '1', name: 'admin', roles: ['admin'] },
    })
  })

  it('shows the Logs tab between Users and About', () => {
    renderWithProviders(<Administration />)

    const tabs = [
      'settings.library.title',
      'user.usersManagement.title',
      'settings.logs.title',
      'settings.about.title',
    ].map((label) => screen.getByText(label))

    for (let i = 1; i < tabs.length; i++) {
      expect(
        tabs[i - 1].compareDocumentPosition(tabs[i]) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    }
  })

  it('shows the logs settings when the Logs tab is selected', async () => {
    renderWithProviders(<Administration />)

    await userEvent.click(screen.getByText('settings.logs.title'))

    expect(screen.getByTestId('LogsSettings')).toBeInTheDocument()
  })

  it('keeps the Logs tab when authentication is disabled', () => {
    useGetAppConfigQueryMock.mockReturnValue({ data: { authEnabled: false } })

    renderWithProviders(<Administration />)

    expect(screen.queryByText('user.usersManagement.title')).toBeNull()
    expect(screen.getByText('settings.logs.title')).toBeInTheDocument()
  })
})
