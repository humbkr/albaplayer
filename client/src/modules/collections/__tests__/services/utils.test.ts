import {
  sortCollections,
  convertAPICollectionToAppPlaylist,
  toCollectionAlbum,
  toCollectionArtist,
  transformCollectionsResponse,
} from 'modules/collections/services/utils'
import {
  COLLECTION_SORT,
  COLLECTION_TYPE,
} from 'modules/collections/utils/constants'

const mockItemsJson = `
  [{"track":{"id":"12","title":"No Man's Land","number":2,"duration":0,"disc":"",
  "cover":"/covers/2","dateAdded":1708682679,"artistId":"3","albumId":"2","artist":{"id":"3",
  "name":"Dirty Greed","dateAdded":1708682679},"album":{"id":"2","title":"From Dawn...","year":"",
  "cover":"/covers/2","artistId":"3","artist":{"id":"3"},"dateAdded":1708682679}},"position":1},
  {"track":{"id":"87","title":"Anything 'Cept The Truth","number":1,"duration":0,"disc":"",
  "cover":"/covers/10","dateAdded":1708682679,"artistId":"5","albumId":"9","artist":{"id":"5",
  "name":"Eagles of Death Metal","dateAdded":1708682679},"album":{"id":"9","title":"Heart On",
  "year":"2008","cover":"/covers/10","artistId":"5","artist":{"id":"5"},"dateAdded":1708682679}},
  "position":2},{"track":{"id":"127","title":"Illusory Motion","number":1,"duration":0,"disc":"",
  "cover":"/covers/13","dateAdded":1708682679,"artistId":"6","albumId":"12","artist":{"id":"6",
  "name":"Elder","dateAdded":1708682679},"album":{"id":"12","title":"The Gold & Silver Sessions",
  "year":"2019","cover":"/covers/13","artistId":"6","artist":{"id":"6"},"dateAdded":1708682679}},
  "position":3}]
`

const mockitems = [
  {
    track: {
      id: '12',
      title: "No Man's Land",
      number: 2,
      duration: 0,
      disc: '',
      cover: '/covers/2',
      dateAdded: 1708682679,
      artistId: '3',
      albumId: '2',
      artist: {
        id: '3',
        name: 'Dirty Greed',
        dateAdded: 1708682679,
      },
      album: {
        id: '2',
        title: 'From Dawn...',
        year: '',
        cover: '/covers/2',
        artistId: '3',
        artist: {
          id: '3',
        },
        dateAdded: 1708682679,
      },
    },
    position: 1,
  },
  {
    track: {
      id: '87',
      title: "Anything 'Cept The Truth",
      number: 1,
      duration: 0,
      disc: '',
      cover: '/covers/10',
      dateAdded: 1708682679,
      artistId: '5',
      albumId: '9',
      artist: {
        id: '5',
        name: 'Eagles of Death Metal',
        dateAdded: 1708682679,
      },
      album: {
        id: '9',
        title: 'Heart On',
        year: '2008',
        cover: '/covers/10',
        artistId: '5',
        artist: {
          id: '5',
        },
        dateAdded: 1708682679,
      },
    },
    position: 2,
  },
  {
    track: {
      id: '127',
      title: 'Illusory Motion',
      number: 1,
      duration: 0,
      disc: '',
      cover: '/covers/13',
      dateAdded: 1708682679,
      artistId: '6',
      albumId: '12',
      artist: {
        id: '6',
        name: 'Elder',
        dateAdded: 1708682679,
      },
      album: {
        id: '12',
        title: 'The Gold & Silver Sessions',
        year: '2019',
        cover: '/covers/13',
        artistId: '6',
        artist: {
          id: '6',
        },
        dateAdded: 1708682679,
      },
    },
    position: 3,
  },
]

describe('modules > collections > services > utils', () => {
  describe('convertAPICollectionToAppPlaylist', () => {
    it('should return undefined if no API collection is provided', () => {
      const result = convertAPICollectionToAppPlaylist()
      expect(result).toEqual(undefined)
    })

    it('should correctly convert an API collection to an App playlist', () => {
      const APICollections = {
        id: '42',
        type: COLLECTION_TYPE.tracks,
        title: 'My playlist',
        items: mockItemsJson,
        dateAdded: 1709394179,
        dateModified: 1709394195,
      }

      const result = convertAPICollectionToAppPlaylist(APICollections)
      expect(result).toStrictEqual({
        id: '42',
        title: 'My playlist',
        dateCreated: 1709394179,
        dateModified: 1709394195,
        items: mockitems,
      })
    })
  })

  describe('transformCollectionsResponse', () => {
    it('should return collections sorted by types', () => {
      const collectionsApiResponse: GetCollectionsResponse = {
        collections: [
          {
            id: '64',
            type: COLLECTION_TYPE.tracks,
            title: 'playlist 1',
            items: mockItemsJson,
            dateAdded: 1709394179,
            dateModified: 1709394195,
          },
          {
            id: '42',
            type: COLLECTION_TYPE.albums,
            title: 'albums 1',
            items: '',
            dateAdded: 1709394143,
            dateModified: 1709394164,
          },
          {
            id: '23',
            type: COLLECTION_TYPE.artists,
            title: 'artists 1',
            items: '',
            dateAdded: 1709394112,
            dateModified: 1709394123,
          },
        ],
      }

      expect(
        transformCollectionsResponse(collectionsApiResponse)
      ).toStrictEqual({
        playlists: [
          {
            id: '64',
            title: 'playlist 1',
            dateCreated: 1709394179,
            dateModified: 1709394195,
            items: mockitems,
          },
        ],
        albums: [
          {
            id: '42',
            title: 'albums 1',
            dateCreated: 1709394143,
            dateModified: 1709394164,
            items: [],
          },
        ],
        artists: [
          {
            id: '23',
            title: 'artists 1',
            dateCreated: 1709394112,
            dateModified: 1709394123,
            items: [],
          },
        ],
      })
    })

    it('should parse album and artist collection items and sort collections by title', () => {
      const albumItems = [
        {
          album: {
            id: '2',
            title: 'From Dawn...',
            year: '',
            artistId: '3',
            dateAdded: 1708682679,
            artist: { id: '3', name: 'Dirty Greed' },
          },
          position: 1,
        },
      ]
      const artistItems = [
        { artist: { id: '3', name: 'Dirty Greed' }, position: 1 },
      ]

      const result = transformCollectionsResponse({
        collections: [
          {
            id: '2',
            type: COLLECTION_TYPE.albums,
            title: 'B albums',
            items: JSON.stringify(albumItems),
            dateAdded: 0,
            dateModified: 0,
          },
          {
            id: '1',
            type: COLLECTION_TYPE.albums,
            title: 'A albums',
            items: '[]',
            dateAdded: 0,
            dateModified: 0,
          },
          {
            id: '3',
            type: COLLECTION_TYPE.artists,
            title: 'Artists',
            items: JSON.stringify(artistItems),
            dateAdded: 0,
            dateModified: 0,
          },
        ],
      })

      expect(result.playlists).toStrictEqual([])
      expect(result.albums.map((collection) => collection.id)).toStrictEqual([
        '1',
        '2',
      ])
      expect(result.albums[1].items).toStrictEqual(albumItems)
      expect(result.artists[0].items).toStrictEqual(artistItems)
    })
  })

  describe('toCollectionAlbum', () => {
    it('should strip the album tracks and keep only the artist id and name', () => {
      const album: Album = {
        id: '2',
        title: 'From Dawn...',
        year: '2010',
        artistId: '3',
        cover: '/covers/2',
        dateAdded: 1708682679,
        tracks: [{ id: '12', title: "No Man's Land", src: '/stream/12' }],
      }
      const artist: Artist = {
        id: '3',
        name: 'Dirty Greed',
        dateAdded: 1708682679,
        albums: [album],
      }

      expect(toCollectionAlbum(album, artist)).toStrictEqual({
        id: '2',
        title: 'From Dawn...',
        year: '2010',
        artistId: '3',
        cover: '/covers/2',
        dateAdded: 1708682679,
        artist: { id: '3', name: 'Dirty Greed' },
      })
    })

    it('should have no artist if none is provided', () => {
      const album: Album = {
        id: '2',
        title: 'From Dawn...',
        year: '',
        dateAdded: 0,
      }

      expect(toCollectionAlbum(album).artist).toBeUndefined()
    })
  })

  describe('toCollectionArtist', () => {
    it('should strip the artist albums', () => {
      const artist: Artist = {
        id: '3',
        name: 'Dirty Greed',
        dateAdded: 1708682679,
        albums: [{ id: '2', title: 'From Dawn...', year: '', dateAdded: 0 }],
      }

      expect(toCollectionArtist(artist)).toStrictEqual({
        id: '3',
        name: 'Dirty Greed',
        dateAdded: 1708682679,
      })
    })
  })

  describe('sortCollections', () => {
    const collection = (
      title: string,
      dateCreated: number,
      dateModified: number
    ) => ({
      id: title,
      title,
      dateCreated,
      dateModified,
      items: [],
    })
    const collections = [
      collection('banana', 10, 30),
      collection('Apple', 20, 10),
      collection('cherry', 20, 20),
    ]

    it('sorts by title, ignoring case', () => {
      expect(
        sortCollections(collections, COLLECTION_SORT.name).map((c) => c.title)
      ).toEqual(['Apple', 'banana', 'cherry'])
    })

    it('sorts by creation date, oldest first, then by title', () => {
      expect(
        sortCollections(collections, COLLECTION_SORT.dateCreated).map(
          (c) => c.title
        )
      ).toEqual(['banana', 'Apple', 'cherry'])
    })

    it('sorts by modification date, most recent first', () => {
      expect(
        sortCollections(collections, COLLECTION_SORT.dateModified).map(
          (c) => c.title
        )
      ).toEqual(['banana', 'cherry', 'Apple'])
    })

    it('does not modify the given list', () => {
      sortCollections(collections, COLLECTION_SORT.name)

      expect(collections[0].title).toBe('banana')
    })
  })
})
