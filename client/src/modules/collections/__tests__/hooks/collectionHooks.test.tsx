import {
  createTestPlaylistCollectionConfig,
  testPlaylist,
  createTestAlbumCollectionConfig,
  createTestArtistCollectionConfig,
  HookWrapper,
  testAlbumCollection,
  testAlbumItems,
} from 'modules/collections/__tests__/collectionTestUtils'
import { renderHook } from '@testing-library/react'
import { Provider } from 'react-redux'
import { makeStore } from 'store/store'
import { COLLECTION_PANE } from 'modules/collections/store'
import type { Mock } from 'vitest'
import { notify } from 'common/utils/notifications'
import { EditCollectionContext } from 'modules/collections/CollectionEditContext'
import type { CreateCollectionRequest } from 'modules/collections/CreateCollectionModalContext'
import useCollectionContextualActions from 'modules/collections/hooks/useCollectionContextualActions'
import useCollectionActionsContextualActions from 'modules/collections/hooks/useCollectionActionsContextualActions'
import useCollectionItemContextualActions from 'modules/collections/hooks/useCollectionItemContextualActions'
import useAddToCollectionsContextualAction from 'modules/collections/hooks/useAddToCollectionsContextualAction'
import { useDeleteCollection } from 'modules/collections/services/collections'
import useAddPlaylistToPlaylistsContextualAction from '../../hooks/useAddPlaylistToPlaylistsContextualAction'

vi.mock('common/utils/notifications', () => ({ notify: vi.fn() }))

const mockOpenCreateCollectionModal = vi.fn()
vi.mock('modules/collections/hooks/useOpenCreateCollectionModal', () => ({
  default: () => mockOpenCreateCollectionModal,
}))

// Request given to the creation popup by the last action.
const getCreateCollectionRequest = (): CreateCollectionRequest =>
  mockOpenCreateCollectionModal.mock.lastCall?.[0]

const mockDeleteCollection = vi.fn()
const mockAddTrackItems = vi.fn()
vi.mock('modules/collections/services/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useDeleteCollection: vi.fn(),
  useGetTrackCollections: () => [
    { id: 'playlist02', title: 'Other playlist', items: [] },
  ],
  useAddTrackItemsToCollection: () => mockAddTrackItems,
}))

const findAction = (
  actions: ContextualActionsItem<any>[],
  id: string
): ContextualActionsItem<any> => {
  const action = actions.find((item) => item.id === id)
  if (!action) {
    throw new Error(`Action ${id} not found`)
  }

  return action
}

describe('collections > hooks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(useDeleteCollection as Mock).mockReturnValue(mockDeleteCollection)
  })

  describe('useCollectionContextualActions', () => {
    it('plays, plays next and queues the collection', () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { result } = renderHook(
        () => useCollectionContextualActions(config),
        { wrapper: HookWrapper }
      )

      findAction(result.current, 'albums-collection-play-now').action?.(
        testAlbumCollection
      )
      findAction(result.current, 'albums-collection-play-after').action?.(
        testAlbumCollection
      )
      findAction(result.current, 'albums-collection-play-last').action?.(
        testAlbumCollection
      )

      expect(mocks.playCollection).toHaveBeenCalledWith('albumCollection01')
      expect(mocks.playCollectionAfterCurrent).toHaveBeenCalledWith(
        'albumCollection01'
      )
      expect(mocks.addCollectionToQueue).toHaveBeenCalledWith(
        'albumCollection01'
      )
      expect(notify).toHaveBeenCalledTimes(3)
    })
  })

  describe('useCollectionActionsContextualActions', () => {
    it('opens the edit modal', () => {
      const { config } = createTestAlbumCollectionConfig()
      const editCollection = vi.fn()
      const { result } = renderHook(
        () => useCollectionActionsContextualActions(config),
        {
          wrapper: ({ children }) => (
            <HookWrapper>
              <EditCollectionContext.Provider value={editCollection}>
                {children}
              </EditCollectionContext.Provider>
            </HookWrapper>
          ),
        }
      )

      findAction(result.current, 'albums-collection-actions-edit').action?.(
        testAlbumCollection
      )

      expect(editCollection).toHaveBeenCalled()
    })

    it('opens the repair pane', () => {
      const { config } = createTestAlbumCollectionConfig()
      const store = makeStore()
      const { result } = renderHook(
        () => useCollectionActionsContextualActions(config),
        {
          wrapper: ({ children }) => (
            <Provider store={store}>{children}</Provider>
          ),
        }
      )

      findAction(result.current, 'albums-collection-actions-fix').action?.(
        testAlbumCollection
      )

      expect(store.getState().collections.selection.albums.currentPane).toBe(
        COLLECTION_PANE.fix
      )
    })

    it('deletes the collection only after confirmation', () => {
      const { config } = createTestAlbumCollectionConfig()
      const confirmSpy = vi.spyOn(window, 'confirm')
      const { result } = renderHook(
        () => useCollectionActionsContextualActions(config),
        { wrapper: HookWrapper }
      )
      const deleteAction = findAction(
        result.current,
        'albums-collection-actions-delete'
      )

      confirmSpy.mockReturnValueOnce(false)
      deleteAction.action?.(testAlbumCollection)
      expect(mockDeleteCollection).not.toHaveBeenCalled()

      confirmSpy.mockReturnValueOnce(true)
      deleteAction.action?.(testAlbumCollection)
      expect(mockDeleteCollection).toHaveBeenCalledWith('albumCollection01')

      confirmSpy.mockRestore()
    })
  })

  describe('useCollectionItemContextualActions', () => {
    it('plays, plays next and queues the album of the item', () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { result } = renderHook(
        () => useCollectionItemContextualActions(config),
        { wrapper: HookWrapper }
      )

      findAction(result.current, 'albums-collection-item-play-now').action?.(
        testAlbumItems[0]
      )
      findAction(result.current, 'albums-collection-item-play-after').action?.(
        testAlbumItems[0]
      )
      findAction(result.current, 'albums-collection-item-play-last').action?.(
        testAlbumItems[0]
      )

      expect(mocks.playItem).toHaveBeenCalledWith('album01')
      expect(mocks.playItemAfterCurrent).toHaveBeenCalledWith('album01')
      expect(mocks.addItemToQueue).toHaveBeenCalledWith('album01')
    })

    it('removes the item from the current collection', () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { result } = renderHook(
        () => useCollectionItemContextualActions(config),
        { wrapper: HookWrapper }
      )

      findAction(result.current, 'albums-collection-item-remove').action?.(
        testAlbumItems[1]
      )

      expect(mocks.removeFromCollection).toHaveBeenCalledWith(
        [2],
        'albumCollection01'
      )
    })

    it('offers to find all on album for albums only', () => {
      const { config: albumConfig } = createTestAlbumCollectionConfig()
      const { config: artistConfig } = createTestArtistCollectionConfig()

      const { result: albumActions } = renderHook(
        () => useCollectionItemContextualActions(albumConfig),
        { wrapper: HookWrapper }
      )
      const { result: artistActions } = renderHook(
        () => useCollectionItemContextualActions(artistConfig),
        { wrapper: HookWrapper }
      )

      const albumIds = albumActions.current.map((action) => action.id)
      const artistIds = artistActions.current.map((action) => action.id)
      expect(albumIds).toContain('albums-collection-item-find-all-on-album')
      expect(albumIds).toContain('albums-collection-item-find-all-by-artist')
      expect(artistIds).not.toContain(
        'artists-collection-item-find-all-on-album'
      )
      expect(artistIds).toContain('artists-collection-item-find-all-by-artist')
    })
  })

  describe('useAddToCollectionsContextualAction', () => {
    const album = { id: 'album05', title: 'Album 5' }

    it('lists the collections and adds the entity to the chosen one', () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      const { result } = renderHook(
        () =>
          useAddToCollectionsContextualAction(
            config,
            (item: typeof album) => item.title
          ),
        { wrapper: HookWrapper }
      )

      expect(result.current.type).toBe('subMenu')
      expect(result.current.subActions?.map((action) => action.label)).toEqual([
        'My albums',
        'collections.albums.actions.createNewCollection',
      ])

      result.current.subActions?.[0].action?.(album)

      expect(mocks.addToCollection).toHaveBeenCalledWith(
        ['album05'],
        'albumCollection01'
      )
      expect(notify).toHaveBeenCalledWith(
        'notifications.addedToCollection {"itemName":"Album 5","collectionName":"My albums"}'
      )
    })

    it('asks the name of the new collection, then creates it with the entity', async () => {
      const { config, mocks } = createTestAlbumCollectionConfig()
      mocks.addToCollection.mockResolvedValue({ id: 'new-id' })
      const { result } = renderHook(
        () =>
          useAddToCollectionsContextualAction(
            config,
            (item: typeof album) => item.title
          ),
        { wrapper: HookWrapper }
      )

      result.current.subActions?.[1].action?.(album)

      expect(mocks.addToCollection).not.toHaveBeenCalled()
      const request = getCreateCollectionRequest()
      expect(request.type).toBe('albums')
      expect(request.initialTitle).toBeUndefined()

      const created = await request.onCreate('My new albums')

      expect(created).toStrictEqual({ id: 'new-id' })
      expect(mocks.addToCollection).toHaveBeenCalledWith(
        ['album05'],
        null,
        'My new albums'
      )
      expect(notify).toHaveBeenCalledWith(
        'notifications.addedToCollection {"itemName":"Album 5","collectionName":"My new albums"}'
      )
    })
  })

  describe('extra collection actions', () => {
    it('adds the extra actions to both collection menus', () => {
      const { config } = createTestPlaylistCollectionConfig()

      const { result: collectionActions } = renderHook(
        () => useCollectionContextualActions(config),
        { wrapper: HookWrapper }
      )
      const { result: moreActions } = renderHook(
        () => useCollectionActionsContextualActions(config),
        { wrapper: HookWrapper }
      )

      expect(collectionActions.current.map((action) => action.id)).toContain(
        'extra-action'
      )
      expect(moreActions.current.map((action) => action.id)).toContain(
        'extra-action'
      )
    })

    it('has no extra action for album collections', () => {
      const { config } = createTestAlbumCollectionConfig()
      const { result } = renderHook(
        () => useCollectionContextualActions(config),
        { wrapper: HookWrapper }
      )

      expect(result.current.map((action) => action.type)).not.toContain(
        'separator'
      )
    })
  })

  describe('useAddPlaylistToPlaylistsContextualAction', () => {
    it('adds the playlist items to another playlist', () => {
      const { result } = renderHook(
        () => useAddPlaylistToPlaylistsContextualAction(),
        { wrapper: HookWrapper }
      )

      result.current.subActions?.[0].action?.(testPlaylist)

      expect(mockAddTrackItems).toHaveBeenCalledWith(
        testPlaylist.items,
        'playlist02'
      )
    })

    it('asks the name of the copy, then duplicates the playlist', async () => {
      const { result } = renderHook(
        () => useAddPlaylistToPlaylistsContextualAction(),
        { wrapper: HookWrapper }
      )

      expect(result.current.subActions?.[1].id).toBe('duplicate-playlist')
      result.current.subActions?.[1].action?.(testPlaylist)

      expect(mockAddTrackItems).not.toHaveBeenCalled()
      const request = getCreateCollectionRequest()
      expect(request.type).toBe('tracks')
      expect(request.initialTitle).toBe(
        'collections.playlists.copyOf {"title":"My playlist"}'
      )

      await request.onCreate('My copy')

      expect(mockAddTrackItems).toHaveBeenCalledWith(
        testPlaylist.items,
        null,
        'My copy'
      )
    })
  })
})
