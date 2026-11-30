import { screen } from '@testing-library/react'
import type React from 'react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import ScanErrors from 'modules/library/components/ScanErrors'

vi.mock('react-modal', () => ({
  __esModule: true,
  default: ({
    isOpen,
    children,
  }: {
    isOpen: boolean
    children: React.ReactNode
  }) => (isOpen ? <div>{children}</div> : null),
}))

describe('ScanErrors', () => {
  it('displays nothing when there are no errors', () => {
    renderWithProviders(<ScanErrors errors={[]} />)

    expect(
      screen.queryByTestId('settings-library-scan-errors')
    ).not.toBeInTheDocument()
  })

  it('displays a message and lists the errors in a popup', async () => {
    const user = userEvent.setup()
    const errors = [
      'open /music/private: permission denied',
      'open /music/other: permission denied',
    ]

    renderWithProviders(<ScanErrors errors={errors} />)

    expect(
      screen.getByText('settings.library.scanErrors.message {"count":2}')
    ).toBeInTheDocument()
    expect(screen.queryByText(errors[0])).not.toBeInTheDocument()

    await user.click(screen.getByTestId('settings-library-scan-errors-details'))

    expect(
      screen.getByText('settings.library.scanErrors.modalTitle')
    ).toBeInTheDocument()
    expect(screen.getByText(errors[0])).toBeInTheDocument()
    expect(screen.getByText(errors[1])).toBeInTheDocument()

    await user.click(screen.getByTestId('modal-close'))

    expect(screen.queryByText(errors[0])).not.toBeInTheDocument()
  })
})
