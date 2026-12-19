import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VirtuosoMockContext } from 'react-virtuoso'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import { notify } from 'common/utils/notifications'
import LogsSettings from 'modules/logs/components/LogsSettings'
import {
  clearLogs,
  flushLogs,
  getLogEntries,
  isLoggingEnabled,
  log,
  setLoggingEnabled,
} from 'modules/logs/logger'

vi.mock('common/utils/notifications', () => ({
  notify: vi.fn(),
}))

function renderLogsSettings() {
  return renderWithProviders(
    <VirtuosoMockContext.Provider
      value={{ viewportHeight: 2000, itemHeight: 30 }}
    >
      <LogsSettings />
    </VirtuosoMockContext.Provider>
  )
}

async function addEntries() {
  setLoggingEnabled(true)
  log.info('player', 'Playing', { trackId: '42' })
  log.warn('player', 'Unexpected stop: playback paused without user action', {
    unexpectedStop: true,
  })
  log.error('network', 'GraphQL request failed', { status: 500 })
  await flushLogs()
}

async function chooseMenuAction(
  user: ReturnType<typeof userEvent.setup>,
  label: string
) {
  await user.click(screen.getByTestId('logs-actions-button'))
  await user.click(await screen.findByText(label))
}

describe('LogsSettings', () => {
  afterEach(async () => {
    setLoggingEnabled(false)
    await clearLogs()
  })

  it('turns logging on and off for this device', async () => {
    renderLogsSettings()
    const toggle = screen.getByTestId('logs-enabled-toggle')
    expect(toggle).not.toBeChecked()

    await userEvent.click(toggle)
    expect(toggle).toBeChecked()
    expect(isLoggingEnabled()).toBe(true)

    await userEvent.click(toggle)
    expect(toggle).not.toBeChecked()
    expect(isLoggingEnabled()).toBe(false)
  })

  it('shows a message when there are no entries', async () => {
    renderLogsSettings()

    expect(await screen.findByText('settings.logs.empty')).toBeInTheDocument()
  })

  it('lists the stored entries, newest first', async () => {
    await addEntries()
    renderLogsSettings()

    await screen.findByText('GraphQL request failed')
    const messages = screen
      .getAllByTestId('log-entry')
      .map((entry) => entry.textContent)
    expect(messages[0]).toContain('GraphQL request failed')
    expect(messages[2]).toContain('Playing')
    expect(
      screen.getByText('settings.logs.count {"count":3,"max":5000}')
    ).toBeInTheDocument()
  })

  it('shows new entries as they are recorded', async () => {
    await addEntries()
    renderLogsSettings()
    await screen.findByText('Playing')

    await act(async () => {
      log.info('lifecycle', 'Page hidden')
      await flushLogs()
    })

    expect(await screen.findByText('Page hidden')).toBeInTheDocument()
  })

  it('shows the details of an entry when it is clicked', async () => {
    await addEntries()
    renderLogsSettings()

    await userEvent.click(await screen.findByText('GraphQL request failed'))

    expect(screen.getByTestId('log-entry-details')).toHaveTextContent(
      '"status": 500'
    )
  })

  it('filters unexpected stops', async () => {
    await addEntries()
    renderLogsSettings()
    await screen.findByText('Playing')

    await userEvent.click(screen.getByTestId('logs-unexpected-stops-filter'))

    expect(screen.getAllByTestId('log-entry')).toHaveLength(1)
    expect(
      screen.getByText('Unexpected stop: playback paused without user action')
    ).toBeInTheDocument()
  })

  it('filters by level', async () => {
    await addEntries()
    renderLogsSettings()
    await screen.findByText('Playing')

    // The first select is the level one.
    await userEvent.click(screen.getAllByText('settings.logs.filters.all')[0])
    await userEvent.click(
      screen.getByRole('option', { name: 'settings.logs.levels.error' })
    )

    expect(screen.getAllByTestId('log-entry')).toHaveLength(1)
    expect(screen.getByText('GraphQL request failed')).toBeInTheDocument()
  })

  it('opens its menu without entries, with the actions unavailable', async () => {
    const user = userEvent.setup()
    renderLogsSettings()
    await screen.findByText('settings.logs.empty')

    await user.click(screen.getByTestId('logs-actions-button'))

    for (const label of [
      'settings.logs.copy',
      'settings.logs.download',
      'settings.logs.clear',
    ]) {
      expect(screen.getByRole('menuitem', { name: label })).toHaveAttribute(
        'aria-disabled',
        'true'
      )
    }
    await user.click(screen.getByText('settings.logs.copy'))
    expect(notify).not.toHaveBeenCalled()
  })

  it('copies all the entries as JSON', async () => {
    // User-event installs its own clipboard stub, read back below.
    const user = userEvent.setup()
    await addEntries()
    renderLogsSettings()
    await screen.findByText('Playing')

    await chooseMenuAction(user, 'settings.logs.copy')

    const copied = JSON.parse(await navigator.clipboard.readText())
    expect(copied).toHaveLength(3)
    expect(copied[0].message).toBe('GraphQL request failed')
    expect(notify).toHaveBeenCalledWith('settings.logs.copied', 'success')
  })

  it('downloads all the entries as a JSON file', async () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:logs')
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = vi.fn()
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
    await addEntries()
    renderLogsSettings()
    await screen.findByText('Playing')

    await chooseMenuAction(userEvent.setup(), 'settings.logs.download')

    expect(click).toHaveBeenCalled()
    const link = click.mock.contexts[0] as HTMLAnchorElement
    expect(link.download).toMatch(/^alba-logs-\d{4}-\d{2}-\d{2}\.json$/)
    expect((createObjectURL.mock.calls[0][0] as Blob).type).toBe(
      'application/json'
    )
    click.mockRestore()
  })

  it('clears the entries after confirmation', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm')
    await addEntries()
    renderLogsSettings()
    await screen.findByText('Playing')

    confirm.mockReturnValue(false)
    await chooseMenuAction(user, 'settings.logs.clear')
    expect(confirm).toHaveBeenCalledWith('settings.logs.clearConfirm')
    expect(screen.getAllByTestId('log-entry')).toHaveLength(3)

    confirm.mockReturnValue(true)
    await chooseMenuAction(user, 'settings.logs.clear')
    await waitFor(() =>
      expect(screen.queryAllByTestId('log-entry')).toHaveLength(0)
    )
    expect(await getLogEntries()).toEqual([])
    confirm.mockRestore()
  })
})
