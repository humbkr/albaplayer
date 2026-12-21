import {
  createTestPlaylistCollectionConfig,
  testPlaylistItems,
  createTestAlbumCollectionConfig,
  testAlbumCollection,
  testAlbumItems,
} from 'modules/collections/__tests__/collectionTestUtils'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import type { ReactElement } from 'react'
import { screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { VirtuosoMockContext } from 'react-virtuoso'
import { libraryInitialState } from 'modules/library/store'
import {
  COLLECTION_PANE,
  collectionsInitialState,
} from 'modules/collections/store'
import { updateCollectionsConfig } from 'modules/settings/userConfig'
import { playerInitialState } from 'modules/player/store/player.store'
import CollectionItemComponent from '../../components/CollectionItemComponent'
import CollectionListPane from '../../components/CollectionListPane'
import CollectionDetailsPane from '../../components/CollectionDetailsPane'
import CollectionEditModal from '../../components/CollectionEditModal'
import CollectionCarePane from '../../components/CollectionCarePane'

vi.mock('modules/settings/userConfig', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  updateCollectionsConfig: vi.fn(() => ({
    type: 'test/updateCollectionsConfig',
  })),
}))

const render = (
  ui: ReactElement,
  options: Parameters<typeof renderWithProviders>[1] = {}
) =>
  renderWithProviders(
    <MemoryRouter>
      <VirtuosoMockContext.Provider
        value={{ viewportHeight: 500, itemHeight: 50 }}
      >
        {ui}
      </VirtuosoMockContext.Provider>
    </MemoryRouter>,
    options
  )

describe('collection components', () => {
  describe('CollectionItemComponent', () => {
    it('displays the album title, year and artist', () => {
      const { config } = createTestAlbumCollectionConfig()
      render(
        <CollectionItemComponent
          config={config}
          item={testAlbumItems[0]}
          handleRemoveItem={vi.fn()}
          onContextMenu={vi.fn()}
        />
      )

      expect(screen.getByText('Album 1')).toBeInTheDocument()
      expect(screen.getByText('2001 - Artist 1')).toBeInTheDocument()
    })

    it('removes the item when the delete button is clicked', async () => {
      const { config } = createTestAlbumCollectionConfig()
      const handleRemoveItem = vi.fn()
      const { user } = render(
        <CollectionItemComponent
          config={config}
          item={testAlbumItems[1]}
          handleRemoveItem={handleRemoveItem}
          onContextMenu={vi.fn()}
        />
      )

      await user.click(screen.getByText('delete'))

      expect(handleRemoveItem).toHaveBeenCalledWith(2)
    })

    it('does not display an animated icon for an album collection item', () => {
      const { config } = createTestAlbumCollectionConfig()
      render(
        <CollectionItemComponent
          config={config}
          item={testAlbumItems[0]}
          handleRemoveItem={vi.fn()}
          onContextMenu={vi.fn()}
        />,
        {
          preloadedState: {
            player: {
              ...playerInitialState,
              playing: true,
              track: { id: 'album01', title: 'Track', src: '' },
            },
          },
        }
      )

      expect(screen.queryByTestId('animated-eq-icon')).not.toBeInTheDocument()
    })
  })

  describe('CollectionItemComponent with tracks', () => {
    it('displays the track duration when known', () => {
      const { config } = createTestPlaylistCollectionConfig()
      render(
        <CollectionItemComponent
          config={config}
          item={testPlaylistItems[0]}
          handleRemoveItem={vi.fn()}
          onContextMenu={vi.fn()}
        />
      )

      expect(screen.getByText('03:05')).toBeInTheDocument()
      expect(screen.getByText('Artist 1 - Album 1 (2001)')).toBeInTheDocument()
    })

    it('replaces the position with an animated icon while the track is playing', () => {
      const { config } = createTestPlaylistCollectionConfig()
      render(
        <CollectionItemComponent
          config={config}
          item={testPlaylistItems[0]}
          handleRemoveItem={vi.fn()}
          onContextMenu={vi.fn()}
        />,
        {
          preloadedState: {
            player: {
              ...playerInitialState,
              playing: true,
              track: testPlaylistItems[0].track,
            },
          },
        }
      )

      expect(screen.getByTestId('animated-eq-icon')).toBeInTheDocument()
      expect(screen.getByText('1')).not.toBeVisible()
    })

    it('displays the position while the track is paused', () => {
      const { config } = createTestPlaylistCollectionConfig()
      render(
        <CollectionItemComponent
          config={config}
          item={testPlaylistItems[0]}
          handleRemoveItem={vi.fn()}
          onContextMenu={vi.fn()}
        />,
        {
          preloadedState: {
            player: {
              ...playerInitialState,
              playing: false,
              track: testPlaylistItems[0].track,
            },
          },
        }
      )

      expect(screen.getByText('1')).toBeInTheDocument()
      expect(screen.queryByTestId('animated-eq-icon')).not.toBeInTheDocument()
    })
  })

  describe('CollectionListPane', () => {
    it('displays the collections and selects the clicked one', async () => {
      const otherCollection = {
        ...testAlbumCollection,
        id: 'albumCollection02',
        title: 'Other albums',
      }
      const { config } = createTestAlbumCollectionConfig([
        testAlbumCollection,
        otherCollection,
      ])
      const openCollectionModal = vi.fn()
      const { user, store } = render(
        <CollectionListPane
          config={config}
          switchPaneHandler={vi.fn()}
          openCollectionModal={openCollectionModal}
        />
      )

      expect(screen.getByText('My albums')).toBeInTheDocument()

      await user.click(screen.getByText('Other albums'))
      expect(
        store.getState().collections.selection.albums.currentCollection
      ).toBe('albumCollection02')

      await user.click(screen.getByText('add'))
      expect(openCollectionModal).toHaveBeenCalled()
    })
  })

  describe('CollectionListPane sort', () => {
    it('displays the sort order of the collection type and saves its change', async () => {
      const { config } = createTestAlbumCollectionConfig()
      const { user } = render(
        <CollectionListPane
          config={config}
          switchPaneHandler={vi.fn()}
          openCollectionModal={vi.fn()}
        />
      )

      await user.click(screen.getByText('collections.sort.name'))
      expect(
        screen.getAllByRole('option').map((option) => option.textContent)
      ).toEqual([
        'collections.sort.name',
        'collections.sort.dateCreated',
        'collections.sort.dateModified',
      ])

      await user.click(screen.getByText('collections.sort.dateModified'))

      expect(updateCollectionsConfig).toHaveBeenCalledWith({
        sortAlbumCollections: 'dateModified',
      })
    })
  })

  describe('CollectionDetailsPane', () => {
    it('displays the collection header and its items', () => {
      const { config } = createTestAlbumCollectionConfig()
      render(
        <CollectionDetailsPane config={config} switchPaneHandler={vi.fn()} />
      )

      expect(screen.getByText('My albums')).toBeInTheDocument()
      expect(
        screen.getByText(/collections.albums.itemsCount {"count":2}/)
      ).toBeInTheDocument()
      expect(screen.getByText('Album 1')).toBeInTheDocument()
      expect(screen.getByText('Album 2')).toBeInTheDocument()
    })

    it('plays and queues the collection from the header', async () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { user } = render(
        <CollectionDetailsPane config={config} switchPaneHandler={vi.fn()} />
      )

      await user.click(screen.getByText('play_arrow'))
      await user.click(screen.getByText('playlist_add'))

      expect(mocks.playCollection).toHaveBeenCalledWith('albumCollection01')
      expect(mocks.addCollectionToQueue).toHaveBeenCalledWith(
        'albumCollection01'
      )
    })

    it('plays an item that was not selected on double click', async () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { user } = render(
        <CollectionDetailsPane config={config} switchPaneHandler={vi.fn()} />
      )

      // The first click selects the item, the row must not be remounted before the second one.
      await user.dblClick(screen.getByText('Album 2'))

      expect(mocks.playItem).toHaveBeenCalledWith('album02')
    })

    it('gives a distinct drag id to an entity present several times', () => {
      // The test playlist contains track01 twice.
      const { config } = createTestPlaylistCollectionConfig()
      const { container } = render(
        <CollectionDetailsPane config={config} switchPaneHandler={vi.fn()} />
      )

      const draggableIds = Array.from(
        container.querySelectorAll('[data-rfd-draggable-id]')
      ).map((element) => element.getAttribute('data-rfd-draggable-id'))
      expect(draggableIds).toStrictEqual(['track01-0', 'track01-1'])
    })

    it('displays nothing when there is no collection', () => {
      const { config } = createTestAlbumCollectionConfig([])
      render(
        <CollectionDetailsPane config={config} switchPaneHandler={vi.fn()} />
      )

      expect(screen.queryByText('play_arrow')).not.toBeInTheDocument()
    })
  })

  describe('CollectionEditModal', () => {
    it('renames the current collection', async () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { user } = render(
        <CollectionEditModal config={config} isOpen onClose={vi.fn()} />
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, 'Renamed')
      await user.click(screen.getByText('common.edit'))

      expect(mocks.updateCollectionInfo).toHaveBeenCalledWith({
        ...testAlbumCollection,
        title: 'Renamed',
      })
    })
  })

  describe('CollectionCarePane', () => {
    // After a library reset, "Album 1" exists again with a new id, "Album 2" is gone.
    const library = {
      ...libraryInitialState,
      artists: { artist99: { id: 'artist99', name: 'Artist 1' } },
      albums: {
        album99: {
          id: 'album99',
          title: 'Album 1',
          year: '2001',
          artistId: 'artist99',
          dateAdded: 5,
        },
      },
    }

    it('replaces the items found again in the library and keeps the others', async () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { user } = render(<CollectionCarePane config={config} />, {
        preloadedState: { library },
      })

      await user.click(screen.getByText('collections.care.start'))

      expect(mocks.updateCollectionItems).toHaveBeenCalledWith(
        [
          {
            album: {
              id: 'album99',
              title: 'Album 1',
              year: '2001',
              artistId: 'artist99',
              cover: undefined,
              dateAdded: 5,
              artist: { id: 'artist99', name: 'Artist 1' },
            },
            position: 1,
          },
          testAlbumItems[1],
        ],
        'albumCollection01'
      )
      expect(screen.getByText('collections.care.found')).toBeInTheDocument()
      expect(screen.getByText('collections.care.notFound')).toBeInTheDocument()
      expect(screen.getByText('2 / 2')).toBeInTheDocument()
    })

    it('goes back to the collection details', async () => {
      const { config } = createTestAlbumCollectionConfig()
      const { user, store } = render(<CollectionCarePane config={config} />, {
        preloadedState: {
          library,
          collections: {
            ...collectionsInitialState,
            selection: {
              ...collectionsInitialState.selection,
              albums: {
                currentCollection: '',
                currentPane: COLLECTION_PANE.fix,
              },
            },
          },
        },
      })

      await user.click(screen.getByRole('button', { name: 'common.back' }))

      expect(store.getState().collections.selection.albums.currentPane).toBe(
        COLLECTION_PANE.detail
      )
    })
  })
})
