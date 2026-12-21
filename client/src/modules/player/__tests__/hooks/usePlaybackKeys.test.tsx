import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import usePlaybackKeys from 'modules/player/hooks/usePlaybackKeys'
import { playerInitialState } from 'modules/player/store/player.store'
import { renderWithProviders } from 'common/utils/testing/test-utils'

const track: Track = {
  id: '1',
  title: 'Track 1',
  src: '/stream/1',
  number: 1,
  disc: '',
  duration: 123,
  cover: '',
}

function PlaybackKeysHarness() {
  usePlaybackKeys()

  return (
    <>
      <input type="text" aria-label="text field" />
      <input type="checkbox" aria-label="toggle" />
      <button type="button">button</button>
    </>
  )
}

const renderHarness = () =>
  renderWithProviders(<PlaybackKeysHarness />, {
    preloadedState: {
      player: { ...playerInitialState, track, loading: false },
    },
  })

// Returns whether the default action of the key was prevented.
const pressKey = (target: Element, init: KeyboardEventInit) =>
  !target.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
  )

describe('usePlaybackKeys', () => {
  it('toggles playback when Space is pressed', async () => {
    const { store } = renderWithProviders(<PlaybackKeysHarness />, {
      preloadedState: {
        player: { ...playerInitialState, track, loading: false },
      },
    })

    await userEvent.keyboard(' ')

    expect(store.getState().player.playing).toBe(true)
  })

  it('does not toggle playback when Space is pressed while a track is loading', async () => {
    const { store } = renderWithProviders(<PlaybackKeysHarness />, {
      preloadedState: {
        player: { ...playerInitialState, track, loading: true },
      },
    })

    await userEvent.keyboard(' ')

    expect(store.getState().player.playing).toBe(false)
  })

  it('toggles playback when Space is pressed on a focused button', async () => {
    const { store } = renderHarness()

    await userEvent.click(screen.getByRole('button'))
    await userEvent.keyboard(' ')

    expect(store.getState().player.playing).toBe(true)
  })

  it('keeps the default behavior of the other keys', () => {
    renderHarness()

    expect(pressKey(document.body, { code: 'Tab', key: 'Tab' })).toBe(false)
    expect(
      pressKey(document.body, { code: 'ArrowDown', key: 'ArrowDown' })
    ).toBe(false)
    expect(
      pressKey(document.body, { code: 'KeyF', key: 'f', metaKey: true })
    ).toBe(false)
  })

  it('prevents the default behavior of Space when it toggles playback', () => {
    renderHarness()

    expect(pressKey(document.body, { code: 'Space', key: ' ' })).toBe(true)
  })

  it('does not toggle playback when a modifier is held', () => {
    const { store } = renderHarness()

    const prevented = pressKey(document.body, {
      code: 'Space',
      key: ' ',
      ctrlKey: true,
    })

    expect(prevented).toBe(false)
    expect(store.getState().player.playing).toBe(false)
  })

  it('prevents the default action but does not toggle playback when the key is held down', () => {
    const { store } = renderHarness()

    const prevented = pressKey(document.body, {
      code: 'Space',
      key: ' ',
      repeat: true,
    })

    expect(prevented).toBe(true)
    expect(store.getState().player.playing).toBe(false)
  })

  it('does not toggle playback when a focused component already handled Space', () => {
    const { store } = renderHarness()
    const button = screen.getByRole('button')
    button.addEventListener('keydown', (e) => e.preventDefault())

    pressKey(button, { code: 'Space', key: ' ' })

    expect(store.getState().player.playing).toBe(false)
  })

  it.each([
    ['a text field', 'textbox'],
    ['a toggle', 'checkbox'],
  ])('lets Space through in %s', async (_, role) => {
    const { store } = renderHarness()
    const element = screen.getByRole(role)

    await userEvent.click(element)

    expect(pressKey(element, { code: 'Space', key: ' ' })).toBe(false)
    expect(store.getState().player.playing).toBe(false)
  })
})
