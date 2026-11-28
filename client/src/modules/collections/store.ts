import type { PayloadAction } from '@reduxjs/toolkit'
import { createAppSlice } from 'store/createAppSlice'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'

export enum COLLECTION_PANE {
  detail = 'detail',
  fix = 'fix',
}

export enum COLLECTION_SECTION {
  artists = 'artists',
  albums = 'albums',
  playlists = 'playlists',
}

export type CollectionType =
  | COLLECTION_TYPE.tracks
  | COLLECTION_TYPE.albums
  | COLLECTION_TYPE.artists

export type CollectionSelection = {
  currentCollection: string
  currentPane: COLLECTION_PANE
  currentItem?: {
    id: string
    position: number
  }
}

export type CollectionsStateType = {
  // Last section opened in the collections screen.
  currentSection: COLLECTION_SECTION
  // Selected collection of each type, and selected item in each.
  selection: Record<CollectionType, CollectionSelection>
}

export const collectionsInitialState: CollectionsStateType = {
  currentSection: COLLECTION_SECTION.playlists,
  selection: {
    [COLLECTION_TYPE.tracks]: {
      currentCollection: '',
      currentPane: COLLECTION_PANE.detail,
    },
    [COLLECTION_TYPE.albums]: {
      currentCollection: '',
      currentPane: COLLECTION_PANE.detail,
    },
    [COLLECTION_TYPE.artists]: {
      currentCollection: '',
      currentPane: COLLECTION_PANE.detail,
    },
  },
}

export const collectionsSlice = createAppSlice({
  name: 'collections',
  initialState: collectionsInitialState,
  reducers: {
    selectCollectionsSection(state, action: PayloadAction<COLLECTION_SECTION>) {
      state.currentSection = action.payload
    },
    selectCollection(
      state,
      action: PayloadAction<{
        type: CollectionType
        collectionId: string
      }>
    ) {
      state.selection[action.payload.type] = {
        currentCollection: action.payload.collectionId,
        currentItem: undefined,
        currentPane: COLLECTION_PANE.detail,
      }
    },
    changeCollectionPane(
      state,
      action: PayloadAction<{
        type: CollectionType
        pane: COLLECTION_PANE
      }>
    ) {
      state.selection[action.payload.type].currentPane = action.payload.pane
    },
    selectCollectionItem(
      state,
      action: PayloadAction<{
        type: CollectionType
        itemId: string
        position: number
      }>
    ) {
      state.selection[action.payload.type].currentItem = {
        id: action.payload.itemId,
        position: action.payload.position,
      }
    },
  },
})

export const {
  selectCollectionsSection,
  selectCollection,
  selectCollectionItem,
  changeCollectionPane,
} = collectionsSlice.actions
