import { createPortal } from 'react-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import useDoubleClick, { DOUBLE_TAP_DELAY } from 'common/hooks/useDoubleClick'

function Item({ callback }: { callback: () => void }) {
  const handlers = useDoubleClick(callback)

  return (
    <div {...handlers}>
      <span>Item</span>
      {createPortal(<button type="button">Menu entry</button>, document.body)}
    </div>
  )
}

describe('useDoubleClick', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function setup() {
    const callback = vi.fn()
    const user = userEvent.setup()
    render(<Item callback={callback} />)

    const tap = (target: Element) => user.pointer({ keys: '[TouchA]', target })

    return { callback, user, tap }
  }

  it('calls the callback on a mouse double click', async () => {
    const { callback, user } = setup()

    await user.dblClick(screen.getByText('Item'))

    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('calls the callback on a touch double tap', async () => {
    const { callback, tap } = setup()
    const item = screen.getByText('Item')

    await tap(item)
    expect(callback).not.toHaveBeenCalled()

    await tap(item)
    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('does not call the callback when the taps are too far apart', async () => {
    const { callback, tap } = setup()
    const item = screen.getByText('Item')

    await tap(item)
    vi.setSystemTime(Date.now() + DOUBLE_TAP_DELAY + 1)
    await tap(item)

    expect(callback).not.toHaveBeenCalled()
  })

  it('calls the callback once on a triple tap', async () => {
    const { callback, tap } = setup()
    const item = screen.getByText('Item')

    await tap(item)
    await tap(item)
    await tap(item)

    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('ignores the dblclick fired by the browser after a double tap', async () => {
    const { callback, tap } = setup()
    const item = screen.getByText('Item')

    await tap(item)
    await tap(item)
    // User-event can't emit the dblclick some touch browsers synthesize.
    fireEvent.dblClick(item)

    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('ignores taps in a portal rendered by the item', async () => {
    const { callback, tap } = setup()
    const menuEntry = screen.getByRole('button', { name: 'Menu entry' })

    await tap(menuEntry)
    await tap(menuEntry)

    expect(callback).not.toHaveBeenCalled()
  })
})
