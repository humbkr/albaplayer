import { screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import Collections from 'modules/collections/scenes/Collections'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import {
  COLLECTION_SECTION,
  playlistsInitialState,
} from 'modules/collections/store'

vi.mock('modules/collections/scenes/Playlists', () => ({
  default: () => <div data-testid="Playlists" />,
}))
vi.mock('modules/collections/utils/libraryCollectionConfigs', () => ({
  albumCollectionConfig: { type: 'albums' },
  artistCollectionConfig: { type: 'artists' },
}))
vi.mock('modules/collections/scenes/LibraryCollections', () => ({
  default: ({ config }: { config: { type: string } }) => (
    <div data-testid={`LibraryCollections-${config.type}`} />
  ),
}))

function CurrentPath() {
  const location = useLocation()

  return <div data-testid="current-path">{location.pathname}</div>
}

const renderCollections = (
  path: string,
  currentSection = COLLECTION_SECTION.playlists
) =>
  renderWithProviders(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/collections" element={<Collections />} />
        <Route path="/collections/:section" element={<Collections />} />
      </Routes>
      <CurrentPath />
    </MemoryRouter>,
    {
      preloadedState: {
        playlist: { ...playlistsInitialState, currentSection },
      },
    }
  )

describe('Collections', () => {
  it('opens the section from the URL', () => {
    renderCollections('/collections/playlists')

    expect(
      screen.getByRole('button', { name: /collections.playlists.title/ })
    ).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('Playlists')).toBeInTheDocument()
  })

  it('displays the album collections in the albums section', () => {
    renderCollections('/collections/albums')

    expect(
      screen.getByRole('button', { name: /collections.artists.title/ })
    ).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('LibraryCollections-albums')).toBeInTheDocument()
    expect(
      screen.queryByTestId('LibraryCollections-artists')
    ).not.toBeInTheDocument()
    expect(screen.queryByTestId('Playlists')).not.toBeInTheDocument()
  })

  it('displays the artist collections in the artists section', () => {
    renderCollections('/collections/artists')

    expect(screen.getByTestId('LibraryCollections-artists')).toBeInTheDocument()
  })

  it('navigates to a section when its header is clicked and remembers it', async () => {
    const { user, store } = renderCollections('/collections/playlists')

    await user.click(
      screen.getByRole('button', { name: /collections.artists.title/ })
    )

    expect(screen.getByTestId('current-path')).toHaveTextContent(
      '/collections/artists'
    )
    expect(store.getState().playlist.currentSection).toBe(
      COLLECTION_SECTION.artists
    )
  })

  it('redirects to the last section opened when no section is in the URL', () => {
    renderCollections('/collections', COLLECTION_SECTION.albums)

    expect(screen.getByTestId('current-path')).toHaveTextContent(
      '/collections/albums'
    )
  })

  it('redirects to the last section opened when the section is unknown', () => {
    renderCollections('/collections/unknown')

    expect(screen.getByTestId('current-path')).toHaveTextContent(
      '/collections/playlists'
    )
  })
})
