import { screen } from '@testing-library/react'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import ProgressBar from 'common/components/ProgressBar'

describe('ProgressBar', () => {
  it('displays the progress and the label', () => {
    renderWithProviders(<ProgressBar value={3} max={4} label="3 / 4" />)

    const progressBar = screen.getByRole('progressbar', { name: '3 / 4' })
    expect(progressBar).toHaveAttribute('aria-valuenow', '3')
    expect(progressBar).toHaveAttribute('aria-valuemax', '4')
    expect(screen.getByTestId('progress-bar-fill')).toHaveStyle({
      width: '75%',
    })
    expect(screen.getByText('3 / 4')).toBeInTheDocument()
  })

  it('does not overflow when the value exceeds the max', () => {
    renderWithProviders(<ProgressBar value={5} max={4} />)

    expect(screen.getByTestId('progress-bar-fill')).toHaveStyle({
      width: '100%',
    })
  })

  it('is displayed full without a value when the max is not known', () => {
    renderWithProviders(<ProgressBar value={0} max={0} />)

    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
    expect(screen.getByTestId('progress-bar-fill')).toHaveStyle({
      width: '100%',
    })
  })
})
