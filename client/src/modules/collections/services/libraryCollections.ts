import { useTranslation } from 'react-i18next'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import type { LibraryStateType } from 'modules/library/store'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import type { LibraryCollectionType } from 'modules/collections/store'
import { immutableSortTracks } from 'common/utils/utils'
import {
  addTracks,
  playTracks,
  playTracksAfterCurrent,
} from 'modules/player/store/store'
import {
  toCollectionAlbum,
  toCollectionArtist,
} from 'modules/collections/services/utils'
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
type CollectionItem = { position: number }

type LibraryCollectionConfig<TItem extends CollectionItem> = {
  type: LibraryCollectionType
  defaultTitleKey: string
  getCollections: (collections?: Collections) => LibraryCollection<TItem>[]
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

const trackCollectionConfig: LibraryCollectionConfig<PlaylistItem> = {
  type: COLLECTION_TYPE.tracks,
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

const albumCollectionConfig: LibraryCollectionConfig<AlbumCollectionItem> = {
  type: COLLECTION_TYPE.albums,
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

const artistCollectionConfig: LibraryCollectionConfig<ArtistCollectionItem> = {
  type: COLLECTION_TYPE.artists,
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

function computePositions<TItem extends CollectionItem>(
  items: TItem[]
): TItem[] {
  return items.map((item, index) => ({ ...item, position: index + 1 }))
}

function useGetLibraryCollection<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const { data: collections } = useGetCollectionsQuery()

  return (collectionId: string | null) =>
    collectionId
      ? config
          .getCollections(collections)
          .find((collection) => collection.id === collectionId)
      : undefined
}

function useGetLibraryCollections<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const { data: collections } = useGetCollectionsQuery()

  return config.getCollections(collections)
}

/**
 * Returns the selected collection, or the first one if the selection is empty or not in the
 * collections yet (e.g. a newly created collection waiting for the collections refetch).
 */
function useGetCurrentLibraryCollection<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const collections = useGetLibraryCollections(config)
  const collectionId = useAppSelector(
    (state) => state.playlist.libraryCollections[config.type].currentCollection
  )

  return (
    collections.find((collection) => collection.id === collectionId) ??
    collections[0]
  )
}

function useCreateLibraryCollection<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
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
function useAddItemsToLibraryCollection<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const { t } = useTranslation()
  const getCollection = useGetLibraryCollection(config)
  const [createCollection] = useCreateCollectionMutation()
  const [updateCollection] = useUpdateCollectionMutation()

  return (newItems: TItem[], collectionId: string | null) => {
    const collection = getCollection(collectionId)
    // Unknown collection (stale id or collections not loaded yet): don't create a new one.
    if (collectionId !== null && !collection) {
      return
    }

    const items = computePositions([...(collection?.items ?? []), ...newItems])

    const apiCollection = {
      type: config.type,
      title: collection?.title || t(config.defaultTitleKey),
      items: JSON.stringify(items),
    }

    if (collection) {
      updateCollection({ ...apiCollection, id: collection.id })
    } else {
      createCollection(apiCollection)
    }
  }
}

/**
 * Adds library entities to a given collection, or creates a new collection with them if no
 * collection id is provided. Entities missing from the library are ignored, as well as the ones
 * already in the collection unless the collection type allows duplicates.
 */
function useAddToLibraryCollection<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const library = useAppSelector((state) => state.library)
  const getCollection = useGetLibraryCollection(config)
  const addItems = useAddItemsToLibraryCollection(config)

  return (ids: string[], collectionId: string | null) => {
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

    addItems(newItems, collectionId)
  }
}

function useRemoveFromLibraryCollection<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const getCollection = useGetLibraryCollection(config)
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

function useUpdateLibraryCollectionItems<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const getCollection = useGetLibraryCollection(config)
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

function useUpdateLibraryCollectionInfo<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const { t } = useTranslation()
  const [updateCollection] = useUpdateCollectionMutation()

  return (collection: LibraryCollection<TItem>) => {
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
function useGetTracksFromLibraryCollection<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>
) {
  const library = useAppSelector((state) => state.library)
  const getCollection = useGetLibraryCollection(config)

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

function useDispatchLibraryCollectionTracks<TItem extends CollectionItem>(
  config: LibraryCollectionConfig<TItem>,
  action: typeof playTracks | typeof addTracks | typeof playTracksAfterCurrent
) {
  const dispatch = useAppDispatch()
  const getTracks = useGetTracksFromLibraryCollection(config)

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
  useGetLibraryCollection(trackCollectionConfig)
export const useGetTrackCollections = () =>
  useGetLibraryCollections(trackCollectionConfig)
export const useGetCurrentTrackCollection = () =>
  useGetCurrentLibraryCollection(trackCollectionConfig)
export const useCreateTrackCollection = () =>
  useCreateLibraryCollection(trackCollectionConfig)
export const useAddTracksToCollection = () =>
  useAddToLibraryCollection(trackCollectionConfig)
export const useAddTrackItemsToCollection = () =>
  useAddItemsToLibraryCollection(trackCollectionConfig)
export const useRemoveTracksFromCollection = () =>
  useRemoveFromLibraryCollection(trackCollectionConfig)
export const useUpdateTrackCollectionItems = () =>
  useUpdateLibraryCollectionItems(trackCollectionConfig)
export const useUpdateTrackCollectionInfo = () =>
  useUpdateLibraryCollectionInfo(trackCollectionConfig)
export const useGetTracksFromTrackCollection = () =>
  useGetTracksFromLibraryCollection(trackCollectionConfig)
export const usePlayTrackCollection = () =>
  useDispatchLibraryCollectionTracks(trackCollectionConfig, playTracks)
export const useAddTrackCollectionToQueue = () =>
  useDispatchLibraryCollectionTracks(trackCollectionConfig, addTracks)
export const usePlayTrackCollectionAfterCurrent = () =>
  useDispatchLibraryCollectionTracks(
    trackCollectionConfig,
    playTracksAfterCurrent
  )

// Album collections.

export const useGetAlbumCollection = () =>
  useGetLibraryCollection(albumCollectionConfig)
export const useGetAlbumCollections = () =>
  useGetLibraryCollections(albumCollectionConfig)
export const useGetCurrentAlbumCollection = () =>
  useGetCurrentLibraryCollection(albumCollectionConfig)
export const useCreateAlbumCollection = () =>
  useCreateLibraryCollection(albumCollectionConfig)
export const useAddAlbumsToCollection = () =>
  useAddToLibraryCollection(albumCollectionConfig)
export const useRemoveAlbumsFromCollection = () =>
  useRemoveFromLibraryCollection(albumCollectionConfig)
export const useUpdateAlbumCollectionItems = () =>
  useUpdateLibraryCollectionItems(albumCollectionConfig)
export const useUpdateAlbumCollectionInfo = () =>
  useUpdateLibraryCollectionInfo(albumCollectionConfig)
export const useGetTracksFromAlbumCollection = () =>
  useGetTracksFromLibraryCollection(albumCollectionConfig)
export const usePlayAlbumCollection = () =>
  useDispatchLibraryCollectionTracks(albumCollectionConfig, playTracks)
export const useAddAlbumCollectionToQueue = () =>
  useDispatchLibraryCollectionTracks(albumCollectionConfig, addTracks)
export const usePlayAlbumCollectionAfterCurrent = () =>
  useDispatchLibraryCollectionTracks(
    albumCollectionConfig,
    playTracksAfterCurrent
  )

// Artist collections.

export const useGetArtistCollection = () =>
  useGetLibraryCollection(artistCollectionConfig)
export const useGetArtistCollections = () =>
  useGetLibraryCollections(artistCollectionConfig)
export const useGetCurrentArtistCollection = () =>
  useGetCurrentLibraryCollection(artistCollectionConfig)
export const useCreateArtistCollection = () =>
  useCreateLibraryCollection(artistCollectionConfig)
export const useAddArtistsToCollection = () =>
  useAddToLibraryCollection(artistCollectionConfig)
export const useRemoveArtistsFromCollection = () =>
  useRemoveFromLibraryCollection(artistCollectionConfig)
export const useUpdateArtistCollectionItems = () =>
  useUpdateLibraryCollectionItems(artistCollectionConfig)
export const useUpdateArtistCollectionInfo = () =>
  useUpdateLibraryCollectionInfo(artistCollectionConfig)
export const useGetTracksFromArtistCollection = () =>
  useGetTracksFromLibraryCollection(artistCollectionConfig)
export const usePlayArtistCollection = () =>
  useDispatchLibraryCollectionTracks(artistCollectionConfig, playTracks)
export const useAddArtistCollectionToQueue = () =>
  useDispatchLibraryCollectionTracks(artistCollectionConfig, addTracks)
export const usePlayArtistCollectionAfterCurrent = () =>
  useDispatchLibraryCollectionTracks(
    artistCollectionConfig,
    playTracksAfterCurrent
  )
