import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import Toggle from 'common/components/forms/Toggle'

function ControlledToggle({ disabled = false }: { disabled?: boolean }) {
  const [checked, setChecked] = useState(false)

  return (
    <Toggle
      checked={checked}
      onChange={setChecked}
      label="Record logs"
      disabled={disabled}
    />
  )
}

describe('Toggle', () => {
  it('is a switch reflecting its checked state', () => {
    renderWithProviders(
      <Toggle checked onChange={vi.fn()} label="Record logs" />
    )

    expect(screen.getByRole('switch', { name: 'Record logs' })).toBeChecked()
  })

  it('switches when clicked, including on its label', async () => {
    renderWithProviders(<ControlledToggle />)
    const toggle = screen.getByRole('switch')

    await userEvent.click(toggle)
    expect(toggle).toBeChecked()

    await userEvent.click(screen.getByText('Record logs'))
    expect(toggle).not.toBeChecked()
  })

  it('switches with the keyboard', async () => {
    renderWithProviders(<ControlledToggle />)

    await userEvent.tab()
    await userEvent.keyboard(' ')

    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('calls onChange with the new state', async () => {
    const onChange = vi.fn()
    renderWithProviders(<Toggle checked={false} onChange={onChange} />)

    await userEvent.click(screen.getByRole('switch'))

    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('cannot be switched when disabled', async () => {
    renderWithProviders(<ControlledToggle disabled />)
    const toggle = screen.getByRole('switch')

    await userEvent.click(screen.getByText('Record logs'))

    expect(toggle).toBeDisabled()
    expect(toggle).not.toBeChecked()
  })
})
