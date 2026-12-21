import { BrowserRouter } from 'react-router'
import { screen } from '@testing-library/react'
// Load the store before the component to avoid a circular import.
import { renderWithProviders } from 'common/utils/testing/test-utils'
import TrackTeaser from 'modules/browser/components/TrackTeaser'
import { playerInitialState } from 'modules/player/store/player.store'

const testTrack: Track = {
  id: '1',
  title: 'Track title',
  src: '',
  number: 3,
  duration: 205,
}

describe('TrackTeaser', () => {
  it('displays the track duration', () => {
    renderWithProviders(
      <BrowserRouter>
        <TrackTeaser item={testTrack} index={0} onContextMenu={vi.fn()} />
      </BrowserRouter>
    )

    expect(screen.getByText('Track title')).toBeInTheDocument()
    expect(screen.getByText('03:25')).toBeInTheDocument()
  })

  it('does not display the duration when it is unknown', () => {
    renderWithProviders(
      <BrowserRouter>
        <TrackTeaser
          item={{ ...testTrack, duration: 0 }}
          index={0}
          onContextMenu={vi.fn()}
        />
      </BrowserRouter>
    )

    expect(screen.getByText('Track title')).toBeInTheDocument()
    expect(screen.queryByText('00:00')).not.toBeInTheDocument()
  })

  it('replaces the track number with an animated icon while the track is playing', () => {
    renderWithProviders(
      <BrowserRouter>
        <TrackTeaser item={testTrack} index={0} onContextMenu={vi.fn()} />
      </BrowserRouter>,
      {
        preloadedState: {
          player: { ...playerInitialState, playing: true, track: testTrack },
        },
      }
    )

    expect(screen.getByTestId('animated-eq-icon')).toBeInTheDocument()
    expect(screen.getByText('3')).not.toBeVisible()
  })

  it('displays the track number while the track is paused', () => {
    renderWithProviders(
      <BrowserRouter>
        <TrackTeaser item={testTrack} index={0} onContextMenu={vi.fn()} />
      </BrowserRouter>,
      {
        preloadedState: {
          player: { ...playerInitialState, playing: false, track: testTrack },
        },
      }
    )

    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.queryByTestId('animated-eq-icon')).not.toBeInTheDocument()
  })
})
