import type { LibraryCollectionType } from 'modules/collections/store'
import type { LibraryStateType } from 'modules/library/store'
import {
  toCollectionAlbum,
  toCollectionArtist,
} from 'modules/collections/services/utils'
import {
  findSimilarAlbums,
  findSimilarArtists,
} from 'modules/collections/utils/collectionCare'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import {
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
} from 'modules/collections/services/libraryCollections'
import {
  useAddAlbum,
  useAddArtist,
  usePlayAlbum,
  usePlayAlbumAfterCurrent,
  usePlayArtist,
  usePlayArtistAfterCurrent,
} from 'modules/browser/services'

export type LibraryCollectionItem = AlbumCollectionItem | ArtistCollectionItem

/**
 * Everything the album and artist collection screens need to know about a collection type:
 * the screens are shared, only this configuration differs.
 */
export type LibraryCollectionConfig<TItem extends LibraryCollectionItem> = {
  type: LibraryCollectionType
  // Prefix of the type specific translations, e.g. 'collections.albums'.
  i18nPrefix: string
  // Library entity (album or artist) of an item.
  getItemEntity: (item: TItem) => CollectionAlbum | CollectionArtist
  getItemEntityId: (item: TItem) => string
  getItemTitle: (item: TItem) => string
  getItemSubtitle: (item: TItem) => string | undefined
  // Ids used by the "find all" actions, undefined if not relevant for the type.
  getItemArtistId: (item: TItem) => string | undefined
  getItemAlbumId: (item: TItem) => string | undefined

  // Repair of collections de-synchronised from the library (e.g. after a library reset).
  findSimilarEntities: (
    item: TItem,
    library: LibraryStateType
  ) => Array<Album | Artist>
  createItemFromEntity: (
    entity: Album | Artist,
    position: number,
    library: LibraryStateType
  ) => TItem

  // Collections.
  useGetCollections: () => LibraryCollection<TItem>[]
  useGetCurrentCollection: () => LibraryCollection<TItem> | undefined
  useCreateCollection: () => (params: {
    title: string
    ids: string[]
  }) => Promise<ApiCollection>
  useAddToCollection: () => (ids: string[], collectionId: string | null) => void
  useRemoveFromCollection: () => (
    positions: number[],
    collectionId: string
  ) => void
  useUpdateCollectionItems: () => (items: TItem[], collectionId: string) => void
  useUpdateCollectionInfo: () => (collection: LibraryCollection<TItem>) => void
  usePlayCollection: () => (collectionId: string) => void
  usePlayCollectionAfterCurrent: () => (collectionId: string) => void
  useAddCollectionToQueue: () => (collectionId: string) => void

  // Library entities, called with the entity id.
  usePlayItem: () => (id: string) => void
  usePlayItemAfterCurrent: () => (id: string) => void
  useAddItemToQueue: () => (id: string) => void
}

export const albumCollectionConfig: LibraryCollectionConfig<AlbumCollectionItem> =
  {
    type: COLLECTION_TYPE.albums,
    i18nPrefix: 'collections.albums',
    getItemEntity: (item) => item.album,
    getItemEntityId: (item) => item.album.id,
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
      const artist = album.artistId
        ? library.artists[album.artistId]
        : undefined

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

export const artistCollectionConfig: LibraryCollectionConfig<ArtistCollectionItem> =
  {
    type: COLLECTION_TYPE.artists,
    i18nPrefix: 'collections.artists',
    getItemEntity: (item) => item.artist,
    getItemEntityId: (item) => item.artist.id,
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

type LibraryCollectionMenu = 'collection' | 'collectionActionsMore' | 'item'

// Album and artist screens can be mounted at the same time (accordion animation), so their menus
// need distinct ids.
export const getLibraryCollectionMenuId = (
  type: LibraryCollectionType,
  menu: LibraryCollectionMenu
) => `${type}-collection-${menu}-menu`
