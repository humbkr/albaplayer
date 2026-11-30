import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import type { LibraryStateType } from 'modules/library/store'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import type { CollectionType } from 'modules/collections/store'
import { immutableSortTracks } from 'common/utils/utils'
import {
  addTracks,
  playTracks,
  playTracksAfterCurrent,
} from 'modules/player/store/store'
import {
  sortCollections,
  toCollectionAlbum,
  toCollectionArtist,
} from 'modules/collections/services/utils'
import type { UserConfig } from 'modules/settings/userConfig'
import { selectUserConfig } from 'modules/settings/userConfig'
import {
  useCreateCollectionMutation,
  useDeleteCollectionMutation,
  useGetCollectionsQuery,
  useUpdateCollectionMutation,
} from './api'

/**
 * Track (playlists), album and artist collections share the same logic, only the way items are
 * built from the library and expanded into tracks differs.
 */
type PositionedItem = { position: number }

type CollectionServiceConfig<TItem extends PositionedItem> = {
  type: CollectionType
  defaultTitleKey: string
  getCollections: (collections?: Collections) => Collection<TItem>[]
  // User config setting holding the sort order of the collections list.
  sortConfigKey: keyof UserConfig['collections']
  getItemId: (item: TItem) => string
  // If true, the same library entity can be added several times to a collection.
  allowDuplicates?: boolean
  // Returns undefined if the entity is not in the library.
  createItem: (
    id: string,
    position: number,
    library: LibraryStateType
  ) => TItem | undefined
  getTracks: (item: TItem, library: LibraryStateType) => Track[]
}

const trackCollectionConfig: CollectionServiceConfig<PlaylistItem> = {
  type: COLLECTION_TYPE.tracks,
  sortConfigKey: 'sortPlaylists',
  defaultTitleKey: 'collections.playlists.defaultCollectionName',
  getCollections: (collections) => collections?.playlists ?? [],
  getItemId: (item) => item.track.id,
  allowDuplicates: true,
  createItem: (trackId, position, library) => {
    const track = library.tracks[trackId]
    if (!track) {
      return undefined
    }

    // Tracks are stored with their artist and album, to be able to find them again after a
    // library reset.
    return {
      track: {
        ...track,
        artist: library.artists[track.artistId as string],
        album: library.albums[track.albumId as string],
      },
      position,
    }
  },
  // Tracks missing from the library cannot be played.
  getTracks: (item, library) =>
    library.tracks[item.track.id] ? [library.tracks[item.track.id]] : [],
}

const albumCollectionConfig: CollectionServiceConfig<AlbumCollectionItem> = {
  type: COLLECTION_TYPE.albums,
  sortConfigKey: 'sortAlbumCollections',
  defaultTitleKey: 'collections.albums.defaultCollectionName',
  getCollections: (collections) => collections?.albums ?? [],
  getItemId: (item) => item.album.id,
  createItem: (albumId, position, library) => {
    const album = library.albums[albumId]
    if (!album) {
      return undefined
    }

    const artist = album.artistId ? library.artists[album.artistId] : undefined

    return { album: toCollectionAlbum(album, artist), position }
  },
  getTracks: (item, library) =>
    immutableSortTracks(
      Object.values(library.tracks).filter(
        (track) => track.albumId === item.album.id
      ),
      'album'
    ),
}

const artistCollectionConfig: CollectionServiceConfig<ArtistCollectionItem> = {
  type: COLLECTION_TYPE.artists,
  sortConfigKey: 'sortArtistCollections',
  defaultTitleKey: 'collections.artists.defaultCollectionName',
  getCollections: (collections) => collections?.artists ?? [],
  getItemId: (item) => item.artist.id,
  createItem: (artistId, position, library) => {
    const artist = library.artists[artistId]
    if (!artist) {
      return undefined
    }

    return { artist: toCollectionArtist(artist), position }
  },
  getTracks: (item, library) =>
    immutableSortTracks(
      Object.values(library.tracks).filter(
        (track) => track.artistId === item.artist.id
      ),
      'album'
    ),
}

function computePositions<TItem extends PositionedItem>(
  items: TItem[]
): TItem[] {
  return items.map((item, index) => ({ ...item, position: index + 1 }))
}

function useGetCollection<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const { data: collections } = useGetCollectionsQuery()

  return (collectionId: string | null) =>
    collectionId
      ? config
          .getCollections(collections)
          .find((collection) => collection.id === collectionId)
      : undefined
}

/**
 * True once the collections have been fetched, to tell "no collections" from "not loaded yet".
 */
export function useAreCollectionsLoaded() {
  const { data } = useGetCollectionsQuery()

  return data !== undefined
}

/**
 * Returns the collections of a type, in the sort order chosen by the user.
 */
function useGetCollections<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const { data: collections } = useGetCollectionsQuery()
  const sortBy = useAppSelector(
    (state) => selectUserConfig(state).collections[config.sortConfigKey]
  )

  return useMemo(
    () => sortCollections(config.getCollections(collections), sortBy),
    [config, collections, sortBy]
  )
}

/**
 * Returns the selected collection, or the first one if the selection is empty or not in the
 * collections yet (e.g. a newly created collection waiting for the collections refetch).
 */
function useGetCurrentCollection<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const collections = useGetCollections(config)
  const collectionId = useAppSelector(
    (state) => state.collections.selection[config.type].currentCollection
  )

  return (
    collections.find((collection) => collection.id === collectionId) ??
    collections[0]
  )
}

function useCreateCollection<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const library = useAppSelector((state) => state.library)
  const [createCollection] = useCreateCollectionMutation()

  return async ({ title, ids }: { title: string; ids: string[] }) => {
    // Positions are computed once the entities missing from the library are filtered out.
    const items = ids
      .map((id) => config.createItem(id, 0, library))
      .filter((item): item is TItem => item !== undefined)

    return createCollection({
      title,
      type: config.type,
      items: JSON.stringify(computePositions(items)),
    }).unwrap()
  }
}

/**
 * Adds items to a given collection, or creates a new collection with them if no collection id is
 * provided. Items are added as is, even if their entity is missing from the library (e.g. when
 * copying a de-synchronised playlist).
 */
function useAddItemsToCollection<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const { t } = useTranslation()
  const getCollection = useGetCollection(config)
  const [createCollection] = useCreateCollectionMutation()
  const [updateCollection] = useUpdateCollectionMutation()

  /**
   * Returns the created collection when a new one is created.
   */
  return (
    newItems: TItem[],
    collectionId: string | null,
    // Title of the new collection, the type default title if not provided.
    title?: string
  ): Promise<ApiCollection> | undefined => {
    const collection = getCollection(collectionId)
    // Unknown collection (stale id or collections not loaded yet): don't create a new one.
    if (collectionId !== null && !collection) {
      return undefined
    }

    const items = computePositions([...(collection?.items ?? []), ...newItems])

    if (collection) {
      updateCollection({
        id: collection.id,
        type: config.type,
        title: collection.title,
        items: JSON.stringify(items),
      })

      return undefined
    }

    return createCollection({
      type: config.type,
      title: title || t(config.defaultTitleKey),
      items: JSON.stringify(items),
    }).unwrap()
  }
}

/**
 * Adds library entities to a given collection, or creates a new collection with them if no
 * collection id is provided. Entities missing from the library are ignored, as well as the ones
 * already in the collection unless the collection type allows duplicates.
 */
function useAddToCollection<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const library = useAppSelector((state) => state.library)
  const getCollection = useGetCollection(config)
  const addItems = useAddItemsToCollection(config)

  // Same parameters and return value as useAddItemsToCollection, with entity ids.
  return (ids: string[], collectionId: string | null, title?: string) => {
    const collection = getCollection(collectionId)
    const existingIds = new Set(collection?.items.map(config.getItemId) ?? [])
    const newItems: TItem[] = []

    ids.forEach((id) => {
      if (!config.allowDuplicates && existingIds.has(id)) {
        return
      }

      const item = config.createItem(id, 0, library)
      if (item) {
        newItems.push(item)
        existingIds.add(id)
      }
    })

    return addItems(newItems, collectionId, title)
  }
}

function useRemoveFromCollection<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const getCollection = useGetCollection(config)
  const [updateCollection] = useUpdateCollectionMutation()

  return (positions: number[], collectionId: string) => {
    const collection = getCollection(collectionId)
    if (!collection) {
      return
    }

    const items = collection.items.filter(
      (item) => !positions.includes(item.position)
    )

    updateCollection({
      id: collection.id,
      type: config.type,
      title: collection.title,
      items: JSON.stringify(computePositions(items)),
    })
  }
}

function useUpdateCollectionItems<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const getCollection = useGetCollection(config)
  const [updateCollection] = useUpdateCollectionMutation()

  return (newItems: TItem[], collectionId: string) => {
    const collection = getCollection(collectionId)
    if (!collection) {
      return
    }

    updateCollection({
      id: collection.id,
      type: config.type,
      title: collection.title,
      items: JSON.stringify(computePositions(newItems)),
    })
  }
}

function useUpdateCollectionInfo<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const { t } = useTranslation()
  const [updateCollection] = useUpdateCollectionMutation()

  return (collection: Collection<TItem>) => {
    updateCollection({
      id: collection.id,
      type: config.type,
      title: collection.title || t(config.defaultTitleKey),
      items: JSON.stringify(collection.items),
    })
  }
}

/**
 * Returns the tracks of all the collection items, in the collection order, hydrated with their
 * album and artist.
 */
function useGetTracksFromCollection<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>
) {
  const library = useAppSelector((state) => state.library)
  const getCollection = useGetCollection(config)

  return (collectionId: string): Track[] => {
    const collection = getCollection(collectionId)
    if (!collection) {
      return []
    }

    return collection.items
      .flatMap((item) => config.getTracks(item, library))
      .map((track) => ({
        ...track,
        artist: track.artistId ? library.artists[track.artistId] : undefined,
        album: track.albumId ? library.albums[track.albumId] : undefined,
      }))
  }
}

function useDispatchCollectionTracks<TItem extends PositionedItem>(
  config: CollectionServiceConfig<TItem>,
  action: typeof playTracks | typeof addTracks | typeof playTracksAfterCurrent
) {
  const dispatch = useAppDispatch()
  const getTracks = useGetTracksFromCollection(config)

  return (collectionId: string) => {
    const tracks = getTracks(collectionId)
    dispatch(action(tracks.map((track) => track.id)))
  }
}

export function useDeleteCollection() {
  const [deleteCollection] = useDeleteCollectionMutation()

  return (collectionId: string) => {
    deleteCollection(collectionId)
  }
}

// Track collections (playlists).

export const useGetTrackCollection = () =>
  useGetCollection(trackCollectionConfig)
export const useGetTrackCollections = () =>
  useGetCollections(trackCollectionConfig)
export const useGetCurrentTrackCollection = () =>
  useGetCurrentCollection(trackCollectionConfig)
export const useCreateTrackCollection = () =>
  useCreateCollection(trackCollectionConfig)
export const useAddTracksToCollection = () =>
  useAddToCollection(trackCollectionConfig)
export const useAddTrackItemsToCollection = () =>
  useAddItemsToCollection(trackCollectionConfig)
export const useRemoveTracksFromCollection = () =>
  useRemoveFromCollection(trackCollectionConfig)
export const useUpdateTrackCollectionItems = () =>
  useUpdateCollectionItems(trackCollectionConfig)
export const useUpdateTrackCollectionInfo = () =>
  useUpdateCollectionInfo(trackCollectionConfig)
export const useGetTracksFromTrackCollection = () =>
  useGetTracksFromCollection(trackCollectionConfig)
export const usePlayTrackCollection = () =>
  useDispatchCollectionTracks(trackCollectionConfig, playTracks)
export const useAddTrackCollectionToQueue = () =>
  useDispatchCollectionTracks(trackCollectionConfig, addTracks)
export const usePlayTrackCollectionAfterCurrent = () =>
  useDispatchCollectionTracks(trackCollectionConfig, playTracksAfterCurrent)

// Album collections.

export const useGetAlbumCollection = () =>
  useGetCollection(albumCollectionConfig)
export const useGetAlbumCollections = () =>
  useGetCollections(albumCollectionConfig)
export const useGetCurrentAlbumCollection = () =>
  useGetCurrentCollection(albumCollectionConfig)
export const useCreateAlbumCollection = () =>
  useCreateCollection(albumCollectionConfig)
export const useAddAlbumsToCollection = () =>
  useAddToCollection(albumCollectionConfig)
export const useRemoveAlbumsFromCollection = () =>
  useRemoveFromCollection(albumCollectionConfig)
export const useUpdateAlbumCollectionItems = () =>
  useUpdateCollectionItems(albumCollectionConfig)
export const useUpdateAlbumCollectionInfo = () =>
  useUpdateCollectionInfo(albumCollectionConfig)
export const useGetTracksFromAlbumCollection = () =>
  useGetTracksFromCollection(albumCollectionConfig)
export const usePlayAlbumCollection = () =>
  useDispatchCollectionTracks(albumCollectionConfig, playTracks)
export const useAddAlbumCollectionToQueue = () =>
  useDispatchCollectionTracks(albumCollectionConfig, addTracks)
export const usePlayAlbumCollectionAfterCurrent = () =>
  useDispatchCollectionTracks(albumCollectionConfig, playTracksAfterCurrent)

// Artist collections.

export const useGetArtistCollection = () =>
  useGetCollection(artistCollectionConfig)
export const useGetArtistCollections = () =>
  useGetCollections(artistCollectionConfig)
export const useGetCurrentArtistCollection = () =>
  useGetCurrentCollection(artistCollectionConfig)
export const useCreateArtistCollection = () =>
  useCreateCollection(artistCollectionConfig)
export const useAddArtistsToCollection = () =>
  useAddToCollection(artistCollectionConfig)
export const useRemoveArtistsFromCollection = () =>
  useRemoveFromCollection(artistCollectionConfig)
export const useUpdateArtistCollectionItems = () =>
  useUpdateCollectionItems(artistCollectionConfig)
export const useUpdateArtistCollectionInfo = () =>
  useUpdateCollectionInfo(artistCollectionConfig)
export const useGetTracksFromArtistCollection = () =>
  useGetTracksFromCollection(artistCollectionConfig)
export const usePlayArtistCollection = () =>
  useDispatchCollectionTracks(artistCollectionConfig, playTracks)
export const useAddArtistCollectionToQueue = () =>
  useDispatchCollectionTracks(artistCollectionConfig, addTracks)
export const usePlayArtistCollectionAfterCurrent = () =>
  useDispatchCollectionTracks(artistCollectionConfig, playTracksAfterCurrent)
