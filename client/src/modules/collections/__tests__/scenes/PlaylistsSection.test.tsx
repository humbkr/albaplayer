// Load the store before the collections modules to avoid a circular import.
import { renderWithProviders } from 'common/utils/testing/test-utils'
import CreateCollectionModalProvider from 'modules/collections/components/CreateCollectionModalProvider'
import { screen, within } from '@testing-library/react'
import type { Mock } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { VirtuosoMockContext } from 'react-virtuoso'
import Collections from 'modules/collections/scenes/Collections'
import {
  useCreateCollectionMutation,
  useDeleteCollectionMutation,
  useGetCollectionsQuery,
  useUpdateCollectionMutation,
} from 'modules/collections/services/api'
import { transformCollectionsResponse } from 'modules/collections/services/utils'
import { libraryInitialState } from 'modules/library/store'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'

/**
 * Behaviour of the playlists section, tested through the UI so the tests do not depend on how the
 * screens are implemented.
 */

vi.mock('modules/collections/services/api', () => ({
  useGetCollectionsQuery: vi.fn(),
  useCreateCollectionMutation: vi.fn(),
  useUpdateCollectionMutation: vi.fn(),
  useDeleteCollectionMutation: vi.fn(),
}))

// Adding tracks to an empty queue loads the first one.
vi.mock('modules/library/api', () => ({
  default: { getFullTrackInfo: vi.fn(() => new Promise(() => {})) },
}))

const mockCreateCollection = vi.fn()
const mockUpdateCollection = vi.fn()
const mockDeleteCollection = vi.fn()

const library = {
  ...libraryInitialState,
  isInitialized: true,
  artists: {
    artist01: { id: 'artist01', name: 'Artist 1' },
  },
  albums: {
    album01: {
      id: 'album01',
      title: 'Album 1',
      year: '2001',
      artistId: 'artist01',
      dateAdded: 0,
    },
  },
  tracks: {
    track01: {
      id: 'track01',
      title: 'Track 1',
      src: '/stream/track01',
      duration: 185,
      artistId: 'artist01',
      albumId: 'album01',
    },
    track02: {
      id: 'track02',
      title: 'Track 2',
      src: '/stream/track02',
      duration: 61,
      artistId: 'artist01',
      albumId: 'album01',
    },
    // Same title as a track of the desynchronised playlist, with a new id.
    track99: {
      id: 'track99',
      title: 'Dead track',
      src: '/stream/track99',
      artistId: 'artist01',
      albumId: 'album01',
    },
  },
}

const hydratedTrack = (id: 'track01' | 'track02') => ({
  ...library.tracks[id],
  artist: library.artists.artist01,
  album: library.albums.album01,
})

const playlistItems = [
  { track: hydratedTrack('track01'), position: 1 },
  { track: hydratedTrack('track02'), position: 2 },
]

const apiCollections: ApiCollection[] = [
  {
    id: 'playlist01',
    type: COLLECTION_TYPE.tracks,
    title: 'Morning',
    items: JSON.stringify(playlistItems),
    dateAdded: 1709394179,
    dateModified: 0,
  },
  {
    id: 'playlist02',
    type: COLLECTION_TYPE.tracks,
    title: 'Running',
    items: JSON.stringify([
      {
        track: { id: 'track00', title: 'Dead track', src: '' },
        position: 1,
      },
    ]),
    dateAdded: 1709394179,
    dateModified: 0,
  },
]

const renderPlaylists = () =>
  renderWithProviders(
    <CreateCollectionModalProvider>
      <MemoryRouter initialEntries={['/collections/playlists']}>
        <VirtuosoMockContext.Provider
          value={{ viewportHeight: 500, itemHeight: 50 }}
        >
          <Routes>
            <Route path="/collections/:section" element={<Collections />} />
          </Routes>
        </VirtuosoMockContext.Provider>
      </MemoryRouter>
    </CreateCollectionModalProvider>,
    { preloadedState: { library } }
  )

const getPlaylistList = () => screen.getByTestId('tracks-collection-list')

describe('Collections > playlists section', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(useGetCollectionsQuery as Mock).mockReturnValue({
      data: transformCollectionsResponse({ collections: apiCollections }),
    })
    mockCreateCollection.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({ id: 'new-id' }),
    })
    ;(useCreateCollectionMutation as Mock).mockReturnValue([
      mockCreateCollection,
    ])
    ;(useUpdateCollectionMutation as Mock).mockReturnValue([
      mockUpdateCollection,
    ])
    ;(useDeleteCollectionMutation as Mock).mockReturnValue([
      mockDeleteCollection,
    ])
  })

  it('lists the playlists and displays the first one with its tracks', () => {
    renderPlaylists()

    const list = getPlaylistList()
    expect(within(list).getByText('Morning')).toBeInTheDocument()
    expect(within(list).getByText('Running')).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Morning' })).toBeInTheDocument()
    expect(screen.getByText('Track 1')).toBeInTheDocument()
    expect(screen.getByText('Track 2')).toBeInTheDocument()
    expect(screen.getByText('03:05')).toBeInTheDocument()
    expect(screen.getAllByText(/Artist 1/).length).toBeGreaterThan(0)
  })

  it('displays the playlist clicked in the list', async () => {
    const { user } = renderPlaylists()

    await user.click(within(getPlaylistList()).getByText('Running'))

    expect(screen.getByRole('heading', { name: 'Running' })).toBeInTheDocument()
    expect(screen.queryByText('Track 1')).not.toBeInTheDocument()
  })

  it('removes a track and recomputes the positions', async () => {
    const { user } = renderPlaylists()

    await user.click(screen.getAllByText('delete')[0])

    expect(mockUpdateCollection).toHaveBeenCalledWith({
      id: 'playlist01',
      type: COLLECTION_TYPE.tracks,
      title: 'Morning',
      items: JSON.stringify([{ ...playlistItems[1], position: 1 }]),
    })
  })

  it('adds the playlist tracks to the queue', async () => {
    const { user, store } = renderPlaylists()

    await user.click(screen.getByText('playlist_add'))

    expect(
      store.getState().queue.items.map((item: QueueItem) => item.track.id)
    ).toEqual(['track01', 'track02'])
  })

  it('creates a playlist', async () => {
    const { user } = renderPlaylists()

    await user.click(within(getPlaylistList()).getByText('add'))
    await user.type(screen.getByRole('textbox'), 'Evening')
    await user.click(screen.getByText('common.create'))

    expect(mockCreateCollection).toHaveBeenCalledWith({
      title: 'Evening',
      type: COLLECTION_TYPE.tracks,
      items: '[]',
    })
  })

  it('offers the playlist actions in the "more" menu', async () => {
    const { user } = renderPlaylists()

    await user.click(screen.getByText('more_horiz'))

    expect(await screen.findByText('player.actions.playAfter')).toBeVisible()
    expect(
      screen.getByText('collections.playlists.actions.addToPlaylist')
    ).toBeInTheDocument()
    expect(
      screen.getByText('collections.playlists.actions.duplicatePlaylist')
    ).toBeInTheDocument()
    expect(
      screen.getByText('collections.playlists.actions.editCollection')
    ).toBeInTheDocument()
    expect(
      screen.getByText('collections.playlists.actions.deleteCollection')
    ).toBeInTheDocument()
    expect(
      screen.getByText('collections.playlists.care.fixDeadItems')
    ).toBeInTheDocument()
  })

  it('renames the playlist from the "more" menu', async () => {
    const { user } = renderPlaylists()

    await user.click(screen.getByText('more_horiz'))
    await user.click(
      await screen.findByText('collections.playlists.actions.editCollection')
    )
    const input = screen.getByRole('textbox')
    await user.clear(input)
    await user.type(input, 'Sunrise')
    await user.click(screen.getByText('common.edit'))

    expect(mockUpdateCollection).toHaveBeenCalledWith({
      id: 'playlist01',
      type: COLLECTION_TYPE.tracks,
      title: 'Sunrise',
      items: JSON.stringify(playlistItems),
    })
  })

  it('repairs a desynchronised playlist', async () => {
    const { user } = renderPlaylists()

    await user.click(within(getPlaylistList()).getByText('Running'))
    await user.click(screen.getByText('more_horiz'))
    await user.click(
      await screen.findByText('collections.playlists.care.fixDeadItems')
    )
    await user.click(screen.getByText('collections.care.start'))

    expect(mockUpdateCollection).toHaveBeenCalledWith({
      id: 'playlist02',
      type: COLLECTION_TYPE.tracks,
      title: 'Running',
      items: JSON.stringify([
        {
          track: {
            ...library.tracks.track99,
            album: library.albums.album01,
            artist: library.artists.artist01,
          },
          position: 1,
        },
      ]),
    })
  })

  it('offers the playlist actions on right click in the list', async () => {
    const { user } = renderPlaylists()
    expect(screen.queryByText('player.actions.playNow')).not.toBeInTheDocument()

    await user.pointer({
      keys: '[MouseRight]',
      target: within(getPlaylistList()).getByText('Running'),
    })

    const menuLabels = [
      'player.actions.playNow',
      'player.actions.playAfter',
      'player.actions.addToQueue',
      'collections.playlists.actions.addToPlaylist',
    ]
    for (const label of menuLabels) {
      expect(await screen.findByText(label)).toBeInTheDocument()
    }
  })

  it('offers the track actions on right click on a track', async () => {
    const { user } = renderPlaylists()
    expect(
      screen.queryByText('collections.playlists.actions.removeFromCollection')
    ).not.toBeInTheDocument()

    await user.pointer({
      keys: '[MouseRight]',
      target: screen.getByText('Track 2'),
    })

    const menuLabels = [
      'player.actions.playNow',
      'player.actions.playAfter',
      'player.actions.addToQueue',
      'collections.playlists.actions.addToPlaylist',
      'browser.actions.findAllByArtist',
      'browser.actions.findAllOnAlbum',
      'collections.playlists.actions.removeFromCollection',
    ]
    for (const label of menuLabels) {
      expect(await screen.findByText(label)).toBeInTheDocument()
    }
  })
})
