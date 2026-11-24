import { screen } from '@testing-library/react'
// Load the store before the component to avoid a circular import.
import { renderWithProviders } from 'common/utils/testing/test-utils'
import { initialState } from 'modules/settings/store'
import type { ScanStep } from 'modules/settings/store'
import libraryAPI from 'modules/library/api'
import LibrarySettings from 'modules/library/components/LibrarySettings'

const mockScanProgress = (
  step: ScanStep,
  filesProcessed: number,
  filesTotal: number
) => {
  vi.mocked(libraryAPI.getScanProgress).mockResolvedValue({
    status: 200,
    data: {
      scanProgress: {
        isUpdating: true,
        step,
        filesProcessed,
        filesTotal,
        errors: [],
      },
    },
  })
}

const renderWhileUpdating = () =>
  renderWithProviders(<LibrarySettings />, {
    preloadedState: {
      settings: {
        ...initialState,
        library: { ...initialState.library, isUpdating: true },
      },
    },
  })

describe('LibrarySettings', () => {
  it('does not poll the scan progress while the scan is starting', () => {
    vi.mocked(libraryAPI.getScanProgress).mockClear()
    mockScanProgress('COUNTING', 0, 0)

    renderWithProviders(<LibrarySettings />, {
      preloadedState: {
        settings: {
          ...initialState,
          library: {
            ...initialState.library,
            isUpdating: true,
            isStartingScan: true,
          },
        },
      },
    })

    // Only the mount status check is sent.
    expect(libraryAPI.getScanProgress).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['COUNTING', 0, 0, 'settings.library.scanSteps.counting'],
    [
      'SCANNING',
      3,
      5,
      'settings.library.scanSteps.scanning {"processed":3,"total":5}',
    ],
    ['CLEANING_UP', 0, 0, 'settings.library.scanSteps.cleaningUpStarting'],
    [
      'CLEANING_UP',
      2,
      5,
      'settings.library.scanSteps.cleaningUp {"processed":2,"total":5}',
    ],
  ] as const)(
    'displays the progress of the %s step (%i / %i)',
    async (step, filesProcessed, filesTotal, expectedLabel) => {
      mockScanProgress(step, filesProcessed, filesTotal)

      renderWhileUpdating()

      expect(await screen.findByText(expectedLabel)).toBeInTheDocument()
    }
  )
})
