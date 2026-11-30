import { act, screen } from '@testing-library/react'
import HorizontalAccordion, {
  ANIMATION_DURATION_MS,
} from 'common/components/HorizontalAccordion'
import { renderWithProviders } from 'common/utils/testing/test-utils'

const sections = [
  {
    id: 'first',
    title: 'First',
    icon: 'person',
    content: <div>First content</div>,
  },
  {
    id: 'second',
    title: 'Second',
    icon: 'album',
    content: <div>Second content</div>,
  },
]

describe('HorizontalAccordion', () => {
  it('displays a header with icon and title for every section', () => {
    renderWithProviders(
      <HorizontalAccordion
        sections={sections}
        openSection="first"
        onOpen={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'person First' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'album Second' })).toBeVisible()
  })

  it('displays only the content of the open section', () => {
    renderWithProviders(
      <HorizontalAccordion
        sections={sections}
        openSection="second"
        onOpen={vi.fn()}
      />
    )

    expect(screen.getByRole('region', { name: 'Second' })).toHaveTextContent(
      'Second content'
    )
    expect(screen.queryByText('First content')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'album Second' })
    ).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('button', { name: 'person First' })
    ).toHaveAttribute('aria-expanded', 'false')
  })

  it('separates the open section content from the next header', () => {
    renderWithProviders(
      <HorizontalAccordion
        sections={[
          ...sections,
          { id: 'third', title: 'Third', icon: 'queue_music', content: null },
        ]}
        openSection="second"
        onOpen={vi.fn()}
      />
    )

    expect(
      screen.getByRole('button', { name: 'queue_music Third' })
    ).toHaveStyle({ borderLeftStyle: 'solid' })
    // Shadow on every header but the first.
    expect(screen.getByRole('button', { name: 'person First' })).toHaveStyle({
      boxShadow: 'none',
    })
    expect(screen.getByRole('button', { name: 'album Second' })).toHaveStyle({
      boxShadow: '-6px 0 8px -4px rgba(0, 0, 0, 0.4)',
    })
    expect(
      screen.getByRole('button', { name: 'queue_music Third' })
    ).toHaveStyle({ boxShadow: '-6px 0 8px -4px rgba(0, 0, 0, 0.4)' })
    expect(screen.getByRole('button', { name: 'album Second' })).toHaveStyle({
      borderLeftStyle: 'none',
    })
    expect(screen.getByRole('button', { name: 'person First' })).toHaveStyle({
      borderLeftStyle: 'none',
    })
  })

  it('calls onOpen with the section id when a header is clicked', async () => {
    const onOpen = vi.fn()
    const { user } = renderWithProviders(
      <HorizontalAccordion
        sections={sections}
        openSection="first"
        onOpen={onOpen}
      />
    )

    await user.click(screen.getByRole('button', { name: 'album Second' }))

    expect(onOpen).toHaveBeenCalledWith('second')
  })

  it('keeps the content of the closing section until the end of the animation', () => {
    vi.useFakeTimers()
    const { rerender } = renderWithProviders(
      <HorizontalAccordion
        sections={sections}
        openSection="first"
        onOpen={vi.fn()}
      />
    )

    rerender(
      <HorizontalAccordion
        sections={sections}
        openSection="second"
        onOpen={vi.fn()}
      />
    )

    expect(screen.getByText('First content')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Second' })).toHaveTextContent(
      'Second content'
    )

    act(() => {
      vi.advanceTimersByTime(ANIMATION_DURATION_MS)
    })

    expect(screen.queryByText('First content')).not.toBeInTheDocument()
    vi.useRealTimers()
  })
})
