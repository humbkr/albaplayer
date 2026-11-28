import type { LibraryStateType } from 'modules/library/store'

/**
 * Given a track, tries to find the most similar tracks in the library based on track title, album
 * title, and artist name.
 *
 * This function is useful to fix de-synchronised playlists, ie playlists containing songs that have
 * changed id since they were added to that playlist (after a library reset for example).
 *
 * @param track Track
 *   The track to find similar tracks to.
 * @param library LibraryStateType
 *   Library state.
 *
 * @return Track[]
 *   Tracks that matched the original track data.
 */

export const findSimilarTracks = (
  track: Track,
  library: LibraryStateType
): Track[] => {
  const trackNameMatches: Track[] = Object.values(library.tracks).filter(
    (item: Track) => item.title.toLowerCase() === track.title.toLowerCase()
  )

  if (trackNameMatches.length === 0) {
    return []
  }

  if (trackNameMatches.length === 1) {
    // We found a unique match, no need to search more.
    return [
      {
        ...trackNameMatches[0],
        album: trackNameMatches[0].albumId
          ? library.albums[trackNameMatches[0].albumId]
          : undefined,
        artist: trackNameMatches[0].artistId
          ? library.artists[trackNameMatches[0].artistId]
          : undefined,
      },
    ]
  }

  // Else we will try to filter again by album name.
  const trackNameAndAlbumNameMatch = trackNameMatches.filter(
    (item: Track) =>
      item.albumId &&
      library.albums[item.albumId].title.toLowerCase() ===
        track.album?.title.toLowerCase()
  )

  if (trackNameAndAlbumNameMatch.length === 1) {
    // We found a unique match, no need to search more.
    return [
      {
        ...trackNameAndAlbumNameMatch[0],
        album: trackNameAndAlbumNameMatch[0].albumId
          ? library.albums[trackNameAndAlbumNameMatch[0].albumId]
          : undefined,
        artist: trackNameAndAlbumNameMatch[0].artistId
          ? library.artists[trackNameAndAlbumNameMatch[0].artistId]
          : undefined,
      },
    ]
  }

  // Else we will try to filter again by artist name.
  const trackNameAndAlbumNameAndArtistNameMatch =
    trackNameAndAlbumNameMatch.filter(
      (item: Track) =>
        item.artistId &&
        library.artists[item.artistId].name.toLowerCase() ===
          track.artist?.name.toLowerCase()
    )

  if (trackNameAndAlbumNameAndArtistNameMatch.length === 1) {
    // We found a unique match, return it.
    return [
      {
        ...trackNameAndAlbumNameAndArtistNameMatch[0],
        album: trackNameAndAlbumNameAndArtistNameMatch[0].albumId
          ? library.albums[trackNameAndAlbumNameAndArtistNameMatch[0].albumId]
          : undefined,
        artist: trackNameAndAlbumNameAndArtistNameMatch[0].artistId
          ? library.artists[trackNameAndAlbumNameAndArtistNameMatch[0].artistId]
          : undefined,
      },
    ]
  }

  // TODO: we could compare other metadata to differentiate but this use case is very unlikely.

  // Else we are very unlucky, return the most filtered list possible.
  if (trackNameAndAlbumNameAndArtistNameMatch.length > 1) {
    return trackNameAndAlbumNameAndArtistNameMatch
  }
  if (trackNameAndAlbumNameMatch.length > 1) {
    return trackNameAndAlbumNameMatch
  }

  return trackNameMatches
}

/**
 * Given an album stored in a collection, tries to find the most similar albums in the library based
 * on album title and artist name.
 *
 * Used to fix de-synchronised album collections, ie collections containing albums that have
 * changed id since they were added to that collection (after a library reset for example).
 *
 * @param album CollectionAlbum
 *   The album to find similar albums to.
 * @param library LibraryStateType
 *   Library state.
 *
 * @return Album[]
 *   Albums that matched the original album data.
 */
export const findSimilarAlbums = (
  album: CollectionAlbum,
  library: LibraryStateType
): Album[] => {
  const albumTitleMatches = Object.values(library.albums).filter(
    (item) => item.title.toLowerCase() === album.title.toLowerCase()
  )

  const artistName = album.artist?.name.toLowerCase()
  if (albumTitleMatches.length <= 1 || !artistName) {
    return albumTitleMatches
  }

  // Several albums share this title, try to filter by artist name.
  const albumTitleAndArtistNameMatches = albumTitleMatches.filter(
    (item) =>
      item.artistId &&
      library.artists[item.artistId]?.name.toLowerCase() === artistName
  )

  return albumTitleAndArtistNameMatches.length > 0
    ? albumTitleAndArtistNameMatches
    : albumTitleMatches
}

/**
 * Given an artist stored in a collection, tries to find the most similar artists in the library
 * based on the artist name.
 *
 * Used to fix de-synchronised artist collections, ie collections containing artists that have
 * changed id since they were added to that collection (after a library reset for example).
 *
 * @param artist CollectionArtist
 *   The artist to find similar artists to.
 * @param library LibraryStateType
 *   Library state.
 *
 * @return Artist[]
 *   Artists that matched the original artist data.
 */
export const findSimilarArtists = (
  artist: CollectionArtist,
  library: LibraryStateType
): Artist[] =>
  Object.values(library.artists).filter(
    (item) => item.name.toLowerCase() === artist.name.toLowerCase()
  )
