// Load the store before the collections modules to avoid a circular import.
import 'store/store'
import { libraryInitialState } from 'modules/library/store'
import {
  albumCollectionConfig,
  artistCollectionConfig,
  playlistCollectionConfig,
} from 'modules/collections/utils/libraryCollectionConfigs'

const library = {
  ...libraryInitialState,
  artists: {
    artist99: { id: 'artist99', name: 'Artist 1', dateAdded: 5 },
  },
  tracks: {
    track99: {
      id: 'track99',
      title: 'Track 1',
      src: '/stream/track99',
      artistId: 'artist99',
      albumId: 'album99',
    },
  },
  albums: {
    album99: {
      id: 'album99',
      title: 'Album 1',
      year: '2001',
      artistId: 'artist99',
      dateAdded: 5,
    },
  },
}

describe('libraryCollectionConfigs', () => {
  describe('albumCollectionConfig', () => {
    it('finds an album again by title and rebuilds the item with its artist', () => {
      const item: AlbumCollectionItem = {
        album: { id: 'album01', title: 'album 1', year: '', dateAdded: 0 },
        position: 3,
      }

      const [match] = albumCollectionConfig.findSimilarEntities(item, library)

      expect(match).toBe(library.albums.album99)
      expect(
        albumCollectionConfig.createItemFromEntity(match, 3, library)
      ).toStrictEqual({
        album: {
          id: 'album99',
          title: 'Album 1',
          year: '2001',
          artistId: 'artist99',
          cover: undefined,
          dateAdded: 5,
          artist: { id: 'artist99', name: 'Artist 1' },
        },
        position: 3,
      })
    })
  })

  describe('artistCollectionConfig', () => {
    it('finds an artist again by name and rebuilds the item', () => {
      const item: ArtistCollectionItem = {
        artist: { id: 'artist01', name: 'ARTIST 1' },
        position: 1,
      }

      const [match] = artistCollectionConfig.findSimilarEntities(item, library)

      expect(match).toBe(library.artists.artist99)
      expect(
        artistCollectionConfig.createItemFromEntity(match, 1, library)
      ).toStrictEqual({
        artist: { id: 'artist99', name: 'Artist 1', dateAdded: 5 },
        position: 1,
      })
    })
  })

  describe('playlistCollectionConfig', () => {
    const item: PlaylistItem = {
      track: {
        id: 'track01',
        title: 'Track 1',
        src: '',
        duration: 61,
        artist: { id: 'artist01', name: 'Artist 1' },
        album: { id: 'album01', title: 'Album 1', year: '2001', dateAdded: 0 },
      },
      position: 2,
    }

    it('displays the track artist, album, year and duration', () => {
      expect(playlistCollectionConfig.getItemSubtitle(item)).toBe(
        'Artist 1 - Album 1 (2001)'
      )
      expect(playlistCollectionConfig.getItemDuration?.(item)).toBe(61)
    })

    it('finds a track again and keeps it hydrated', () => {
      const [match] = playlistCollectionConfig.findSimilarEntities(
        item,
        library
      )

      expect(
        playlistCollectionConfig.createItemFromEntity(match, 2, library)
      ).toStrictEqual({
        track: {
          ...library.tracks.track99,
          album: library.albums.album99,
          artist: library.artists.artist99,
        },
        position: 2,
      })
    })
  })
})
