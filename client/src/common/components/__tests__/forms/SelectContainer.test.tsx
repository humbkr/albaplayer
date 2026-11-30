import SelectContainer from 'common/components/forms/SelectContainer'
import { screen } from '@testing-library/react'
import { renderWithProviders } from 'common/utils/testing/test-utils'

const options = [
  { value: 'test', label: 'Test' },
  { value: 'test2', label: 'Test 2' },
]

describe('SelectContainer', () => {
  it('displays the selected option', () => {
    renderWithProviders(
      <SelectContainer
        value="test"
        options={options}
        onChangeHandler={vi.fn()}
      />
    )

    expect(screen.getByText('Test')).toBeInTheDocument()
    expect(screen.queryByText('Test 2')).not.toBeInTheDocument()
  })

  it('passes the value of the chosen option to the change handler', async () => {
    const mockOnChange = vi.fn()
    const { user } = renderWithProviders(
      <SelectContainer
        value="test"
        options={options}
        onChangeHandler={mockOnChange}
      />
    )

    await user.click(screen.getByText('Test'))
    await user.click(screen.getByText('Test 2'))

    expect(mockOnChange).toHaveBeenCalledWith('test2')
  })
})
