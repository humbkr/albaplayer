import type { CollectionsStateType } from 'modules/collections/store'
import {
  COLLECTION_PANE,
  COLLECTION_SECTION,
  changeCollectionPane,
  selectCollectionsSection,
  selectCollection,
  selectCollectionItem,
  collectionsSlice,
  collectionsInitialState,
} from 'modules/collections/store'

vi.mock('modules/library/api', () => ({
  libraryAPI: {
    getLibrary: vi.fn().mockResolvedValue({}),
  },
}))

describe('playlists (redux)', () => {
  describe('reducer', () => {
    it('should handle initial state', () => {
      expect(collectionsSlice.reducer(undefined, { type: '' })).toEqual(
        collectionsInitialState
      )
    })

    it('should handle selectCollectionsSection action', () => {
      expect(
        collectionsSlice.reducer(collectionsInitialState, {
          type: selectCollectionsSection.type,
          payload: COLLECTION_SECTION.albums,
        })
      ).toEqual({
        ...collectionsInitialState,
        currentSection: COLLECTION_SECTION.albums,
      })
    })

    it('should handle selectCollection action', () => {
      const testState: CollectionsStateType = {
        ...collectionsInitialState,
        selection: {
          ...collectionsInitialState.selection,
          albums: {
            currentCollection: 'old',
            currentItem: { id: 'album01', position: 1 },
            currentPane: COLLECTION_PANE.fix,
          },
        },
      }

      expect(
        collectionsSlice.reducer(testState, {
          type: selectCollection.type,
          payload: { type: 'albums', collectionId: 'new' },
        }).selection
      ).toEqual({
        ...collectionsInitialState.selection,
        albums: {
          currentCollection: 'new',
          currentItem: undefined,
          currentPane: COLLECTION_PANE.detail,
        },
      })
    })

    it('should handle selectCollectionItem action', () => {
      expect(
        collectionsSlice.reducer(collectionsInitialState, {
          type: selectCollectionItem.type,
          payload: { type: 'artists', itemId: 'artist01', position: 2 },
        }).selection.artists
      ).toEqual({
        currentCollection: '',
        currentItem: { id: 'artist01', position: 2 },
        currentPane: COLLECTION_PANE.detail,
      })
    })

    it('should handle changeCollectionPane action', () => {
      expect(
        collectionsSlice.reducer(collectionsInitialState, {
          type: changeCollectionPane.type,
          payload: { type: 'albums', pane: COLLECTION_PANE.fix },
        }).selection.albums.currentPane
      ).toBe(COLLECTION_PANE.fix)
    })
  })
})
