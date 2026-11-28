import type { PlaylistsStateType } from 'modules/collections/store'
import {
  COLLECTION_PANE,
  COLLECTION_SECTION,
  libraryCollectionChangePane,
  collectionsSelectSection,
  libraryCollectionSelectCollection,
  libraryCollectionSelectItem,
  playlistSlice,
  playlistsInitialState,
} from 'modules/collections/store'

vi.mock('modules/library/api', () => ({
  libraryAPI: {
    getLibrary: vi.fn().mockResolvedValue({}),
  },
}))

describe('playlists (redux)', () => {
  describe('reducer', () => {
    it('should handle initial state', () => {
      expect(playlistSlice.reducer(undefined, { type: '' })).toEqual(
        playlistsInitialState
      )
    })

    it('should handle collectionsSelectSection action', () => {
      expect(
        playlistSlice.reducer(playlistsInitialState, {
          type: collectionsSelectSection.type,
          payload: COLLECTION_SECTION.albums,
        })
      ).toEqual({
        ...playlistsInitialState,
        currentSection: COLLECTION_SECTION.albums,
      })
    })

    it('should handle libraryCollectionSelectCollection action', () => {
      const testState: PlaylistsStateType = {
        ...playlistsInitialState,
        libraryCollections: {
          ...playlistsInitialState.libraryCollections,
          albums: {
            currentCollection: 'old',
            currentItem: { id: 'album01', position: 1 },
            currentPane: COLLECTION_PANE.fix,
          },
        },
      }

      expect(
        playlistSlice.reducer(testState, {
          type: libraryCollectionSelectCollection.type,
          payload: { type: 'albums', collectionId: 'new' },
        }).libraryCollections
      ).toEqual({
        ...playlistsInitialState.libraryCollections,
        albums: {
          currentCollection: 'new',
          currentItem: undefined,
          currentPane: COLLECTION_PANE.detail,
        },
      })
    })

    it('should handle libraryCollectionSelectItem action', () => {
      expect(
        playlistSlice.reducer(playlistsInitialState, {
          type: libraryCollectionSelectItem.type,
          payload: { type: 'artists', itemId: 'artist01', position: 2 },
        }).libraryCollections.artists
      ).toEqual({
        currentCollection: '',
        currentItem: { id: 'artist01', position: 2 },
        currentPane: COLLECTION_PANE.detail,
      })
    })

    it('should handle libraryCollectionChangePane action', () => {
      expect(
        playlistSlice.reducer(playlistsInitialState, {
          type: libraryCollectionChangePane.type,
          payload: { type: 'albums', pane: COLLECTION_PANE.fix },
        }).libraryCollections.albums.currentPane
      ).toBe(COLLECTION_PANE.fix)
    })
  })
})
