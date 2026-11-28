import {
  COLLECTION_SORT,
  COLLECTION_TYPE,
} from 'modules/collections/utils/constants'
import { immutableNestedSort } from 'common/utils/utils'

export const convertAPICollectionToAppCollection = <TItem>(
  apiCollection: ApiCollection
): Collection<TItem> => ({
  id: apiCollection.id,
  title: apiCollection.title,
  dateCreated: apiCollection.dateAdded || 0,
  dateModified: apiCollection.dateModified || 0,
  items: apiCollection.items ? JSON.parse(apiCollection.items) : [],
})

export const convertAPICollectionToAppPlaylist = (
  apiCollection?: ApiCollection
): Playlist | undefined => {
  if (!apiCollection) {
    return undefined
  }

  return convertAPICollectionToAppCollection<PlaylistItem>(apiCollection)
}

export function transformCollectionsResponse(response: GetCollectionsResponse) {
  const result: Collections = {
    playlists: [],
    albums: [],
    artists: [],
  }

  response.collections?.forEach((collection: ApiCollection) => {
    switch (collection.type) {
      case COLLECTION_TYPE.tracks:
        result.playlists.push(convertAPICollectionToAppCollection(collection))
        break
      case COLLECTION_TYPE.albums:
        result.albums.push(convertAPICollectionToAppCollection(collection))
        break
      case COLLECTION_TYPE.artists:
        result.artists.push(convertAPICollectionToAppCollection(collection))
        break
    }
  })

  // Sort lists.
  result.playlists = immutableNestedSort(result.playlists, 'title')
  result.albums = immutableNestedSort(result.albums, 'title')
  result.artists = immutableNestedSort(result.artists, 'title')

  return result
}

/**
 * Strips an album of its sub objects before storing it in a collection: tracks are not needed as
 * they can be inferred from the library, and only the artist name is kept.
 */
export function toCollectionAlbum(
  album: Album,
  artist?: Artist
): CollectionAlbum {
  return {
    id: album.id,
    title: album.title,
    year: album.year,
    artistId: album.artistId,
    cover: album.cover,
    dateAdded: album.dateAdded,
    artist: artist ? { id: artist.id, name: artist.name } : undefined,
  }
}

/**
 * Strips an artist of its sub objects before storing it in a collection: albums are not needed as
 * they can be inferred from the library.
 */
export function toCollectionArtist(artist: Artist): CollectionArtist {
  return {
    id: artist.id,
    name: artist.name,
    dateAdded: artist.dateAdded,
  }
}

// Date sorts: field and direction (1: oldest first, -1: most recent first).
const SORT_DATES: Partial<
  Record<
    COLLECTION_SORT,
    { field: 'dateCreated' | 'dateModified'; direction: 1 | -1 }
  >
> = {
  [COLLECTION_SORT.dateCreated]: { field: 'dateCreated', direction: 1 },
  [COLLECTION_SORT.dateModified]: { field: 'dateModified', direction: -1 },
}

const compareTitles = (a: { title: string }, b: { title: string }) =>
  a.title.localeCompare(b.title, undefined, { sensitivity: 'base' })

/**
 * Sorts collections by title, by creation date (oldest first) or by modification date (most
 * recent first). Collections with the same date are sorted by title.
 */
export function sortCollections<TCollection extends Collection<unknown>>(
  collections: TCollection[],
  sortBy: COLLECTION_SORT
): TCollection[] {
  const dateSort = SORT_DATES[sortBy]

  return [...collections].sort((a, b) =>
    dateSort
      ? (a[dateSort.field] - b[dateSort.field]) * dateSort.direction ||
        compareTitles(a, b)
      : compareTitles(a, b)
  )
}
