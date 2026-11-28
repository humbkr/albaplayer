import { useAppSelector } from 'store/hooks'
import { immutableSortTracks } from 'common/utils/utils'
import {
  useAddTrackItemsToCollection,
  useAddTracksToCollection,
} from './libraryCollections'

/**
 * Playlist hooks used outside of the collections screens (library browser and queue menus), built
 * on the shared collection services.
 */

// Tracks of an album, sorted by disc and track number.
const getSortedTrackIds = (tracks: Track[]) =>
  immutableSortTracks(tracks, 'album').map((track: Track) => track.id)

/**
 * Adds a track to a given playlist or create a new playlist with this track if no playlist id
 * is provided.
 */
export function useAddTrackToPlaylist() {
  const addTracksToCollection = useAddTracksToCollection()

  return ({
    playlistId,
    trackId,
  }: {
    playlistId: string | null
    trackId: string
  }) => {
    addTracksToCollection([trackId], playlistId)
  }
}

/**
 * Adds an album to a given playlist or create a new playlist with this album if no playlist id
 * is provided.
 */
export function useAddAlbumToPlaylist() {
  const addTracksToCollection = useAddTracksToCollection()
  const library = useAppSelector((state) => state.library)

  return ({
    playlistId,
    albumId,
  }: {
    playlistId: string | null
    albumId: string
  }) => {
    const albumTracks = Object.values<Track>(library.tracks).filter(
      (track) => albumId === track.albumId
    )

    addTracksToCollection(getSortedTrackIds(albumTracks), playlistId)
  }
}

/**
 * Adds an album disc to a given playlist or create a new playlist with this album if no playlist id
 * is provided.
 */
export function useAddAlbumDiscToPlaylist() {
  const addTracksToCollection = useAddTracksToCollection()
  const library = useAppSelector((state) => state.library)

  return ({
    playlistId,
    albumId,
    disc,
  }: {
    playlistId: string | null
    albumId: string
    disc: string
  }) => {
    const discTracks = Object.values<Track>(library.tracks).filter(
      (track) => albumId === track.albumId && disc === track.disc
    )

    addTracksToCollection(getSortedTrackIds(discTracks), playlistId)
  }
}

/**
 * Adds an artist to a given playlist or create a new playlist with this artist if no playlist id
 * is provided.
 */
export function useAddArtistToPlaylist() {
  const addTracksToCollection = useAddTracksToCollection()
  const library = useAppSelector((state) => state.library)

  return ({
    playlistId,
    artistId,
  }: {
    playlistId: string | null
    artistId: string
  }) => {
    const artistTrackIds = Object.values<Track>(library.tracks)
      .filter((track) => artistId === track.artistId)
      .map((track) => track.id)

    addTracksToCollection(artistTrackIds, playlistId)
  }
}

/**
 * Adds the current queue to a given playlist or create a new playlist with the queue if no
 * playlist id is provided.
 */
export function useAddCurrentQueueToPlaylist() {
  const addTrackItemsToCollection = useAddTrackItemsToCollection()
  const queue = useAppSelector((state) => state.queue)

  return (playlistId: string | null) => {
    if (queue.items.length === 0) {
      return
    }

    // Positions are computed when the items are added.
    const items = queue.items.map((item: QueueItem) => ({
      track: item.track,
      position: 0,
    }))

    addTrackItemsToCollection(items, playlistId)
  }
}
