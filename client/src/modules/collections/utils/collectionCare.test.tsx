import type { LibraryStateType } from 'modules/library/store'
import { libraryInitialState } from 'modules/library/store'
import {
  findSimilarAlbums,
  findSimilarArtists,
  findSimilarTracks,
} from 'modules/collections/utils/collectionCare'

vi.mock('modules/library/api', () => ({
  libraryAPI: {
    getLibrary: vi.fn().mockResolvedValue({}),
  },
}))

const mockLibraryState: LibraryStateType = {
  ...libraryInitialState,
  isInitialized: true,
  artists: {
    1: {
      id: '1',
      name: 'Artist 1',
    },
    2: {
      id: '2',
      name: 'Artist 2',
    },
    3: {
      id: '3',
      name: 'Various artists',
    },
  },
  albums: {
    1: {
      id: '1',
      title: 'Album from artist 1',
      year: '1986',
      artistId: '1',
      dateAdded: 1614682652,
    },
    2: {
      id: '2',
      title: 'Album from artist 2',
      year: '2002',
      artistId: '2',
      dateAdded: 1614682652,
    },
    3: {
      id: '3',
      title: 'Compilation 1',
      year: '1992',
      artistId: '3',
      dateAdded: 1614682652,
    },
  },
  tracks: {
    1: {
      id: '1',
      title: 'Track 1 on album 1 from artist 1',
      src: '/stream/1',
      number: 1,
      disc: '',
      duration: 123,
      cover: '',
      albumId: '1',
      artistId: '1',
    },
    2: {
      id: '2',
      title: 'Track 1 on album 2 from artist 2',
      src: '/stream/2',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '2',
      artistId: '2',
    },
    3: {
      id: '3',
      title: 'Same track name on different albums',
      src: '/stream/3',
      number: 2,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '1',
      artistId: '1',
    },
    4: {
      id: '4',
      title: 'Same track name on different albums',
      src: '/stream/4',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '3',
      artistId: '1',
    },
    5: {
      id: '5',
      title: 'Same track name on same album from different artist',
      src: '/stream/5',
      number: 2,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '3',
      artistId: '1',
    },
    6: {
      id: '6',
      title: 'Same track name on same album from different artist',
      src: '/stream/6',
      number: 3,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '3',
      artistId: '2',
    },
    7: {
      id: '7',
      title: 'Same track name on same album from same artist',
      src: '/stream/7',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '3',
      artistId: '1',
    },
    8: {
      id: '8',
      title: 'Same track name on same album from same artist',
      src: '/stream/8',
      number: 2,
      disc: '',
      duration: 125,
      cover: '',
      albumId: '3',
      artistId: '1',
    },
    9: {
      id: '9',
      title: 'Exact same track',
      src: '/stream/9',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '3',
      artistId: '1',
    },
    10: {
      id: '10',
      title: 'Exact same track',
      src: '/stream/10',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '3',
      artistId: '1',
    },
    11: {
      id: '11',
      title: 'Unique trackTitle match no ids',
      src: '/stream/11',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
    },
    12: {
      id: '12',
      title: 'Unique trackTitle and albumTitle match no artist id',
      src: '/stream/12',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '1',
    },
    13: {
      id: '13',
      title: 'Unique trackTitle and albumTitle match no artist id',
      src: '/stream/13',
      number: 1,
      disc: '',
      duration: 124,
      cover: '',
      albumId: '2',
    },
  },
}

describe('collectionCare', () => {
  describe('findSimilarTracks', () => {
    it('should find only one track when only one track is a direct match', () => {
      const toSearch: Track = {
        id: '23',
        title: 'Track 1 on album 2 from artist 2',
        src: '/stream/23',
        number: 1,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '23',
        artistId: '23',
        album: {
          id: '23',
          title: 'Album from artist 2',
          year: '2002',
          artistId: '23',
          dateAdded: 1614682652,
        },
        artist: {
          id: '23',
          name: 'Artist 2',
        },
      }

      const result = findSimilarTracks(toSearch, mockLibraryState)
      expectTypeOf(result).toBeArray()
      expect(result.length).toBe(1)

      const toSearch2: Track = {
        id: '23',
        title: 'Unique trackTitle match no ids',
        src: '/stream/23',
        number: 15,
        disc: '',
        duration: 124,
        cover: '',
        album: {
          id: '25',
          title: 'Album from artist 2',
          year: '2002',
          artistId: '25',
          dateAdded: 1614682652,
        },
        artist: {
          id: '25',
          name: 'Artist 2',
        },
      }

      const result2 = findSimilarTracks(toSearch2, mockLibraryState)
      expectTypeOf(result2).toBeArray()
      expect(result2.length).toBe(1)
    })

    it('should find only one track when only one track is a match with track title and album title', () => {
      const toSearch: Track = {
        id: '31',
        title: 'Same track name on different albums',
        src: '/stream/31',
        number: 2,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '11',
        artistId: '11',
        album: {
          id: '11',
          title: 'Album from artist 1',
          year: '2002',
          artistId: '11',
          dateAdded: 1614682652,
        },
        artist: {
          id: '11',
          name: 'Artist 1',
        },
      }

      const result = findSimilarTracks(toSearch, mockLibraryState)
      expectTypeOf(result).toBeArray()
      expect(result.length).toBe(1)

      const toSearch2: Track = {
        id: '31',
        title: 'Unique trackTitle and albumTitle match no artist id',
        src: '/stream/31',
        number: 2,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '11',
        artistId: '11',
        album: {
          id: '11',
          title: 'Album from artist 1',
          year: '2002',
          artistId: '11',
          dateAdded: 1614682652,
        },
        artist: {
          id: '11',
          name: 'Artist 1',
        },
      }

      const result2 = findSimilarTracks(toSearch2, mockLibraryState)
      expectTypeOf(result2).toBeArray()
      expect(result2.length).toBe(1)
    })

    // eslint-disable-next-line max-len
    it('should find only one track when only one track is a match with track title, album title, and artist name', () => {
      const toSearch: Track = {
        id: '51',
        title: 'Same track name on same album from different artist',
        src: '/stream/51',
        number: 2,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '31',
        artistId: '11',
        album: {
          id: '31',
          title: 'Compilation 1',
          year: '2002',
          artistId: '11',
          dateAdded: 1614682652,
        },
        artist: {
          id: '11',
          name: 'Artist 1',
        },
      }

      const result = findSimilarTracks(toSearch, mockLibraryState)
      expectTypeOf(result).toBeArray()
      expect(result.length).toBe(1)
    })

    it('should find multiple tracks when multiple tracks match', () => {
      const toSearch: Track = {
        id: '91',
        title: 'Exact same track',
        src: '/stream/91',
        number: 1,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '31',
        artistId: '11',
        album: {
          id: '31',
          title: 'Compilation 1',
          year: '2002',
          artistId: '11',
          dateAdded: 1614682652,
        },
        artist: {
          id: '11',
          name: 'Artist 1',
        },
      }

      const result = findSimilarTracks(toSearch, mockLibraryState)
      expectTypeOf(result).toBeArray()
      expect(result.length).toBe(2)
    })

    it('should find multiple tracks when multiple tracks match - no artist', () => {
      const toSearch: Track = {
        id: '91',
        title: 'Exact same track',
        src: '/stream/91',
        number: 1,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '31',
        artistId: '11',
        album: {
          id: '31',
          title: 'Compilation 1',
          year: '2002',
          artistId: '11',
          dateAdded: 1614682652,
        },
      }

      const result = findSimilarTracks(toSearch, mockLibraryState)
      expectTypeOf(result).toBeArray()
      expect(result.length).toBe(2)
    })

    it('should find multiple tracks when multiple tracks match - no artist, no album', () => {
      const toSearch: Track = {
        id: '91',
        title: 'Exact same track',
        src: '/stream/91',
        number: 1,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '31',
        artistId: '11',
      }

      const result = findSimilarTracks(toSearch, mockLibraryState)
      expectTypeOf(result).toBeArray()
      expect(result.length).toBe(2)
    })

    it('should find no track when no track matches', () => {
      const toSearch: Track = {
        id: '97',
        title: 'Non existent track',
        src: '/stream/97',
        number: 1,
        disc: '',
        duration: 124,
        cover: '',
        albumId: '31',
        artistId: '11',
        album: {
          id: '31',
          title: 'Album from artist 1',
          year: '2002',
          artistId: '11',
          dateAdded: 1614682652,
        },
        artist: {
          id: '11',
          name: 'Artist 1',
        },
      }

      const result = findSimilarTracks(toSearch, mockLibraryState)
      expectTypeOf(result).toBeArray()
      expect(result.length).toBe(0)
    })
  })
})

describe('collectionCare > albums and artists', () => {
  // Library containing two albums with the same title from different artists.
  const libraryWithDuplicates: LibraryStateType = {
    ...mockLibraryState,
    albums: {
      ...mockLibraryState.albums,
      4: {
        id: '4',
        title: 'Album from artist 1',
        year: '2010',
        artistId: '2',
        dateAdded: 1614682652,
      },
    },
  }

  describe('findSimilarAlbums', () => {
    it('should find the album when only one album has the same title', () => {
      const toSearch: CollectionAlbum = {
        id: '99',
        title: 'compilation 1',
        year: '1992',
        dateAdded: 0,
      }

      expect(findSimilarAlbums(toSearch, mockLibraryState)).toStrictEqual([
        mockLibraryState.albums[3],
      ])
    })

    it('should use the artist name when several albums have the same title', () => {
      const toSearch: CollectionAlbum = {
        id: '99',
        title: 'Album from artist 1',
        year: '2010',
        dateAdded: 0,
        artist: { id: '98', name: 'artist 2' },
      }

      expect(findSimilarAlbums(toSearch, libraryWithDuplicates)).toStrictEqual([
        libraryWithDuplicates.albums[4],
      ])
    })

    it('should return all albums with the same title when the artist does not help', () => {
      const toSearch: CollectionAlbum = {
        id: '99',
        title: 'Album from artist 1',
        year: '2010',
        dateAdded: 0,
      }

      expect(findSimilarAlbums(toSearch, libraryWithDuplicates)).toStrictEqual([
        libraryWithDuplicates.albums[1],
        libraryWithDuplicates.albums[4],
      ])
    })

    it('should not match an album without artist on a missing library artist', () => {
      const library: LibraryStateType = {
        ...libraryWithDuplicates,
        albums: {
          ...libraryWithDuplicates.albums,
          4: { ...libraryWithDuplicates.albums[4], artistId: 'unknown' },
        },
      }
      const toSearch: CollectionAlbum = {
        id: '99',
        title: 'Album from artist 1',
        year: '2010',
        dateAdded: 0,
      }

      expect(findSimilarAlbums(toSearch, library)).toStrictEqual([
        library.albums[1],
        library.albums[4],
      ])
    })

    it('should find no album when no album matches', () => {
      const toSearch: CollectionAlbum = {
        id: '99',
        title: 'Non existent album',
        year: '',
        dateAdded: 0,
      }

      expect(findSimilarAlbums(toSearch, mockLibraryState)).toStrictEqual([])
    })
  })

  describe('findSimilarArtists', () => {
    it('should find the artists with the same name', () => {
      expect(
        findSimilarArtists({ id: '99', name: 'ARTIST 2' }, mockLibraryState)
      ).toStrictEqual([mockLibraryState.artists[2]])
    })

    it('should find no artist when no artist matches', () => {
      expect(
        findSimilarArtists({ id: '99', name: 'Unknown' }, mockLibraryState)
      ).toStrictEqual([])
    })
  })
})
