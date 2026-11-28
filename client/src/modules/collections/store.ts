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

export type LibraryCollectionType =
  | COLLECTION_TYPE.tracks
  | COLLECTION_TYPE.albums
  | COLLECTION_TYPE.artists

export type LibraryCollectionSelection = {
  currentCollection: string
  currentPane: COLLECTION_PANE
  currentItem?: {
    id: string
    position: number
  }
}

export type PlaylistsStateType = {
  currentPlaylist: string
  currentTrack?: {
    id: string
    position: number
  }
  currentPane: COLLECTION_PANE
  // Last section opened in the collections screen.
  currentSection: COLLECTION_SECTION
  // Selected collection of each type, and selected item in each.
  libraryCollections: Record<LibraryCollectionType, LibraryCollectionSelection>
}

export const playlistsInitialState: PlaylistsStateType = {
  currentPlaylist: '',
  currentTrack: undefined,
  currentPane: COLLECTION_PANE.detail,
  currentSection: COLLECTION_SECTION.playlists,
  libraryCollections: {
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

export const playlistSlice = createAppSlice({
  name: 'playlist',
  initialState: playlistsInitialState,
  reducers: {
    playlistSelectPlaylist(state, action: PayloadAction<string>) {
      state.currentPlaylist = action.payload
      state.currentTrack = undefined
      state.currentPane = COLLECTION_PANE.detail
    },
    playlistSelectTrack(
      state,
      action: PayloadAction<{ trackId: string; trackIndex: number }>
    ) {
      state.currentTrack = {
        id: action.payload.trackId,
        position: action.payload.trackIndex,
      }
    },
    playlistChangePane(state, action: PayloadAction<COLLECTION_PANE>) {
      state.currentPane = action.payload
    },
    collectionsSelectSection(state, action: PayloadAction<COLLECTION_SECTION>) {
      state.currentSection = action.payload
    },
    libraryCollectionSelectCollection(
      state,
      action: PayloadAction<{
        type: LibraryCollectionType
        collectionId: string
      }>
    ) {
      state.libraryCollections[action.payload.type] = {
        currentCollection: action.payload.collectionId,
        currentItem: undefined,
        currentPane: COLLECTION_PANE.detail,
      }
    },
    libraryCollectionChangePane(
      state,
      action: PayloadAction<{
        type: LibraryCollectionType
        pane: COLLECTION_PANE
      }>
    ) {
      state.libraryCollections[action.payload.type].currentPane =
        action.payload.pane
    },
    libraryCollectionSelectItem(
      state,
      action: PayloadAction<{
        type: LibraryCollectionType
        itemId: string
        position: number
      }>
    ) {
      state.libraryCollections[action.payload.type].currentItem = {
        id: action.payload.itemId,
        position: action.payload.position,
      }
    },
  },
})

export const {
  playlistSelectPlaylist,
  playlistSelectTrack,
  playlistChangePane,
  collectionsSelectSection,
  libraryCollectionSelectCollection,
  libraryCollectionSelectItem,
  libraryCollectionChangePane,
} = playlistSlice.actions
