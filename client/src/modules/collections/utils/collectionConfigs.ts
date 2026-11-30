import type { CollectionType } from 'modules/collections/store'
import type { UserConfig } from 'modules/settings/userConfig'
import type { LibraryStateType } from 'modules/library/store'
import {
  toCollectionAlbum,
  toCollectionArtist,
} from 'modules/collections/services/utils'
import {
  findSimilarAlbums,
  findSimilarArtists,
  findSimilarTracks,
} from 'modules/collections/utils/collectionCare'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import {
  useAddTrackCollectionToQueue,
  useAddTracksToCollection,
  useCreateTrackCollection,
  useGetCurrentTrackCollection,
  useGetTrackCollections,
  usePlayTrackCollection,
  usePlayTrackCollectionAfterCurrent,
  useRemoveTracksFromCollection,
  useUpdateTrackCollectionInfo,
  useUpdateTrackCollectionItems,
  useAddAlbumCollectionToQueue,
  useAddAlbumsToCollection,
  useAddArtistCollectionToQueue,
  useAddArtistsToCollection,
  useCreateAlbumCollection,
  useCreateArtistCollection,
  useGetAlbumCollections,
  useGetArtistCollections,
  useGetCurrentAlbumCollection,
  useGetCurrentArtistCollection,
  usePlayAlbumCollection,
  usePlayAlbumCollectionAfterCurrent,
  usePlayArtistCollection,
  usePlayArtistCollectionAfterCurrent,
  useRemoveAlbumsFromCollection,
  useRemoveArtistsFromCollection,
  useUpdateAlbumCollectionInfo,
  useUpdateAlbumCollectionItems,
  useUpdateArtistCollectionInfo,
  useUpdateArtistCollectionItems,
} from 'modules/collections/services/collections'
import {
  useAddAlbum,
  useAddArtist,
  useAddTrack,
  usePlayAlbum,
  usePlayAlbumAfterCurrent,
  usePlayArtist,
  usePlayArtistAfterCurrent,
  usePlayTrack,
  usePlayTrackAfterCurrent,
} from 'modules/browser/services'
import useAddPlaylistToPlaylistsContextualAction from '../hooks/useAddPlaylistToPlaylistsContextualAction'

export type CollectionItem =
  | PlaylistItem
  | AlbumCollectionItem
  | ArtistCollectionItem

/**
 * Everything the collection screens need to know about a collection type (playlists, album and
 * artist collections): the screens are shared, only this configuration differs.
 */
export type CollectionConfig<TItem extends CollectionItem> = {
  type: CollectionType
  // Prefix of the type specific translations, e.g. 'collections.albums'.
  i18nPrefix: string
  // User config setting holding the sort order of the collections list.
  sortConfigKey: keyof UserConfig['collections']
  // Library entity (track, album or artist) of an item.
  getItemEntity: (item: TItem) => Track | CollectionAlbum | CollectionArtist
  getItemEntityId: (item: TItem) => string
  // Type of the item entity for the "add to playlist" actions.
  addToPlaylistType: 'track' | 'album' | 'artist'
  getItemTitle: (item: TItem) => string
  getItemSubtitle: (item: TItem) => string | undefined
  // In seconds, displayed if defined.
  getItemDuration?: (item: TItem) => number | undefined
  // Ids used by the "find all" actions, undefined if not relevant for the type.
  getItemArtistId: (item: TItem) => string | undefined
  getItemAlbumId: (item: TItem) => string | undefined

  // Repair of collections de-synchronised from the library (e.g. after a library reset).
  findSimilarEntities: (
    item: TItem,
    library: LibraryStateType
  ) => Array<Track | Album | Artist>
  createItemFromEntity: (
    entity: Track | Album | Artist,
    position: number,
    library: LibraryStateType
  ) => TItem

  // Collections.
  useGetCollections: () => Collection<TItem>[]
  useGetCurrentCollection: () => Collection<TItem> | undefined
  useCreateCollection: () => (params: {
    title: string
    ids: string[]
  }) => Promise<ApiCollection>
  // Without collection id, creates a new collection with the given title and returns it.
  useAddToCollection: () => (
    ids: string[],
    collectionId: string | null,
    title?: string
  ) => Promise<ApiCollection> | undefined
  useRemoveFromCollection: () => (
    positions: number[],
    collectionId: string
  ) => void
  useUpdateCollectionItems: () => (items: TItem[], collectionId: string) => void
  useUpdateCollectionInfo: () => (collection: Collection<TItem>) => void
  usePlayCollection: () => (collectionId: string) => void
  usePlayCollectionAfterCurrent: () => (collectionId: string) => void
  useAddCollectionToQueue: () => (collectionId: string) => void
  // Actions added to the collection menus.
  useExtraCollectionActions?: () => ContextualActionsItem<Collection<TItem>>[]

  // Library entities, called with the entity id.
  usePlayItem: () => (id: string) => void
  usePlayItemAfterCurrent: () => (id: string) => void
  useAddItemToQueue: () => (id: string) => void
}

export const playlistCollectionConfig: CollectionConfig<PlaylistItem> = {
  type: COLLECTION_TYPE.tracks,
  i18nPrefix: 'collections.playlists',
  sortConfigKey: 'sortPlaylists',
  getItemEntity: (item) => item.track,
  getItemEntityId: (item) => item.track.id,
  addToPlaylistType: 'track',
  getItemTitle: (item) => item.track.title,
  getItemSubtitle: ({ track }) => {
    const album = track.album?.year
      ? `${track.album.title} (${track.album.year})`
      : track.album?.title

    return [track.artist?.name, album].filter(Boolean).join(' - ') || undefined
  },
  getItemDuration: (item) => item.track.duration,
  getItemArtistId: (item) => item.track.artistId,
  getItemAlbumId: (item) => item.track.albumId,
  findSimilarEntities: (item, library) =>
    findSimilarTracks(item.track, library),
  // Similar tracks are already hydrated with their album and artist.
  createItemFromEntity: (entity, position) => ({
    track: entity as Track,
    position,
  }),

  useGetCollections: useGetTrackCollections,
  useGetCurrentCollection: useGetCurrentTrackCollection,
  useCreateCollection: useCreateTrackCollection,
  useAddToCollection: useAddTracksToCollection,
  useRemoveFromCollection: useRemoveTracksFromCollection,
  useUpdateCollectionItems: useUpdateTrackCollectionItems,
  useUpdateCollectionInfo: useUpdateTrackCollectionInfo,
  usePlayCollection: usePlayTrackCollection,
  usePlayCollectionAfterCurrent: usePlayTrackCollectionAfterCurrent,
  useAddCollectionToQueue: useAddTrackCollectionToQueue,
  useExtraCollectionActions: () => [
    useAddPlaylistToPlaylistsContextualAction(),
  ],

  usePlayItem: usePlayTrack,
  usePlayItemAfterCurrent: usePlayTrackAfterCurrent,
  useAddItemToQueue: useAddTrack,
}

export const albumCollectionConfig: CollectionConfig<AlbumCollectionItem> = {
  type: COLLECTION_TYPE.albums,
  i18nPrefix: 'collections.albums',
  sortConfigKey: 'sortAlbumCollections',
  getItemEntity: (item) => item.album,
  getItemEntityId: (item) => item.album.id,
  addToPlaylistType: 'album',
  getItemTitle: (item) => item.album.title,
  getItemSubtitle: (item) =>
    [item.album.year, item.album.artist?.name].filter(Boolean).join(' - ') ||
    undefined,
  getItemArtistId: (item) => item.album.artistId,
  getItemAlbumId: (item) => item.album.id,
  findSimilarEntities: (item, library) =>
    findSimilarAlbums(item.album, library),
  createItemFromEntity: (entity, position, library) => {
    const album = entity as Album
    const artist = album.artistId ? library.artists[album.artistId] : undefined

    return { album: toCollectionAlbum(album, artist), position }
  },

  useGetCollections: useGetAlbumCollections,
  useGetCurrentCollection: useGetCurrentAlbumCollection,
  useCreateCollection: useCreateAlbumCollection,
  useAddToCollection: useAddAlbumsToCollection,
  useRemoveFromCollection: useRemoveAlbumsFromCollection,
  useUpdateCollectionItems: useUpdateAlbumCollectionItems,
  useUpdateCollectionInfo: useUpdateAlbumCollectionInfo,
  usePlayCollection: usePlayAlbumCollection,
  usePlayCollectionAfterCurrent: usePlayAlbumCollectionAfterCurrent,
  useAddCollectionToQueue: useAddAlbumCollectionToQueue,

  usePlayItem: usePlayAlbum,
  usePlayItemAfterCurrent: usePlayAlbumAfterCurrent,
  useAddItemToQueue: useAddAlbum,
}

export const artistCollectionConfig: CollectionConfig<ArtistCollectionItem> = {
  type: COLLECTION_TYPE.artists,
  i18nPrefix: 'collections.artists',
  sortConfigKey: 'sortArtistCollections',
  getItemEntity: (item) => item.artist,
  getItemEntityId: (item) => item.artist.id,
  addToPlaylistType: 'artist',
  getItemTitle: (item) => item.artist.name,
  getItemSubtitle: () => undefined,
  getItemArtistId: (item) => item.artist.id,
  getItemAlbumId: () => undefined,
  findSimilarEntities: (item, library) =>
    findSimilarArtists(item.artist, library),
  createItemFromEntity: (entity, position) => ({
    artist: toCollectionArtist(entity as Artist),
    position,
  }),

  useGetCollections: useGetArtistCollections,
  useGetCurrentCollection: useGetCurrentArtistCollection,
  useCreateCollection: useCreateArtistCollection,
  useAddToCollection: useAddArtistsToCollection,
  useRemoveFromCollection: useRemoveArtistsFromCollection,
  useUpdateCollectionItems: useUpdateArtistCollectionItems,
  useUpdateCollectionInfo: useUpdateArtistCollectionInfo,
  usePlayCollection: usePlayArtistCollection,
  usePlayCollectionAfterCurrent: usePlayArtistCollectionAfterCurrent,
  useAddCollectionToQueue: useAddArtistCollectionToQueue,

  usePlayItem: usePlayArtist,
  usePlayItemAfterCurrent: usePlayArtistAfterCurrent,
  useAddItemToQueue: useAddArtist,
}

const useNoExtraCollectionActions = () => []

// Hook returning the extra actions of the collection menus, to call unconditionally.
export const getExtraCollectionActionsHook = <TItem extends CollectionItem>(
  config: CollectionConfig<TItem>
): (() => ContextualActionsItem<Collection<TItem>>[]) =>
  config.useExtraCollectionActions ?? useNoExtraCollectionActions

type CollectionMenu = 'collection' | 'collectionActionsMore' | 'item'

// The screens of several types can be mounted at the same time (accordion animation), so their
// menus need distinct ids.
export const getCollectionMenuId = (
  type: CollectionType,
  menu: CollectionMenu
) => `${type}-collection-${menu}-menu`
