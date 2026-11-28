import { renderHook } from '@testing-library/react'
import type { Mock } from 'vitest'
import {
  useAddAlbumCollectionToQueue,
  useAddAlbumsToCollection,
  useAddArtistsToCollection,
  useCreateAlbumCollection,
  useCreateArtistCollection,
  useDeleteCollection,
  useGetAlbumCollection,
  useGetCurrentAlbumCollection,
  useGetTracksFromAlbumCollection,
  useGetTracksFromArtistCollection,
  usePlayAlbumCollection,
  usePlayArtistCollectionAfterCurrent,
  useRemoveAlbumsFromCollection,
  useRemoveArtistsFromCollection,
  useUpdateAlbumCollectionInfo,
  useUpdateArtistCollectionItems,
  useAddTrackItemsToCollection,
  useAddTracksToCollection,
  useCreateTrackCollection,
  useGetTracksFromTrackCollection,
} from 'modules/collections/services/collections'
import {
  useCreateCollectionMutation,
  useDeleteCollectionMutation,
  useGetCollectionsQuery,
  useUpdateCollectionMutation,
} from 'modules/collections/services/api'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import {
  addTracks,
  playTracks,
  playTracksAfterCurrent,
} from 'modules/player/store/store'

vi.mock('store/hooks')

// The real module pulls the store in, which the partial mocks of this file can't build.
vi.mock('modules/settings/userConfig', () => ({
  selectUserConfig: () => ({
    collections: {
      sortPlaylists: 'name',
      sortAlbumCollections: 'name',
      sortArtistCollections: 'name',
    },
  }),
}))
const useAppSelectorMock = useAppSelector as unknown as Mock
const useAppDispatchMock = useAppDispatch as unknown as Mock

vi.mock('modules/collections/services/api', () => ({
  useGetCollectionsQuery: vi.fn(),
  useCreateCollectionMutation: vi.fn(),
  useUpdateCollectionMutation: vi.fn(),
  useDeleteCollectionMutation: vi.fn(),
}))
const useGetCollectionsQueryMock = useGetCollectionsQuery as Mock
const useCreateCollectionMutationMock = useCreateCollectionMutation as Mock
const useUpdateCollectionMutationMock = useUpdateCollectionMutation as Mock
const useDeleteCollectionMutationMock = useDeleteCollectionMutation as Mock

vi.mock('modules/player/store/store', () => ({
  playTracks: vi.fn(),
  addTracks: vi.fn(),
  playTracksAfterCurrent: vi.fn(),
}))

const mockCreateCollection = vi.fn()
const mockUpdateCollection = vi.fn()
const mockDeleteCollection = vi.fn()
const mockDispatch = vi.fn()

const mockLibrary = {
  artists: {
    artist01: { id: 'artist01', name: 'artistName01', dateAdded: 1 },
    artist02: { id: 'artist02', name: 'artistName02', dateAdded: 2 },
  },
  albums: {
    album01: {
      id: 'album01',
      title: 'albumTitle01',
      year: '2001',
      artistId: 'artist01',
      cover: '/covers/1',
      dateAdded: 1,
    },
    album02: {
      id: 'album02',
      title: 'albumTitle02',
      year: '2002',
      artistId: 'artist02',
      dateAdded: 2,
    },
  },
  tracks: {
    track01: {
      id: 'track01',
      title: 'trackTitle01',
      src: 'trackSrc01',
      number: 2,
      artistId: 'artist01',
      albumId: 'album01',
    },
    track02: {
      id: 'track02',
      title: 'trackTitle02',
      src: 'trackSrc02',
      number: 1,
      artistId: 'artist01',
      albumId: 'album01',
    },
    track03: {
      id: 'track03',
      title: 'trackTitle03',
      src: 'trackSrc03',
      number: 1,
      artistId: 'artist02',
      albumId: 'album02',
    },
  },
}

const collectionAlbum01: CollectionAlbum = {
  id: 'album01',
  title: 'albumTitle01',
  year: '2001',
  artistId: 'artist01',
  cover: '/covers/1',
  dateAdded: 1,
  artist: { id: 'artist01', name: 'artistName01' },
}

const collectionAlbum02: CollectionAlbum = {
  id: 'album02',
  title: 'albumTitle02',
  year: '2002',
  artistId: 'artist02',
  cover: undefined,
  dateAdded: 2,
  artist: { id: 'artist02', name: 'artistName02' },
}

const collectionArtist01: CollectionArtist = {
  id: 'artist01',
  name: 'artistName01',
  dateAdded: 1,
}

const collectionArtist02: CollectionArtist = {
  id: 'artist02',
  name: 'artistName02',
  dateAdded: 2,
}

const albumCollection: AlbumCollection = {
  id: 'albumCollectionId',
  title: 'albumCollectionTitle',
  dateCreated: 0,
  dateModified: 0,
  items: [
    { album: collectionAlbum02, position: 1 },
    { album: collectionAlbum01, position: 2 },
  ],
}

const artistCollection: ArtistCollection = {
  id: 'artistCollectionId',
  title: 'artistCollectionTitle',
  dateCreated: 0,
  dateModified: 0,
  items: [
    { artist: collectionArtist01, position: 1 },
    { artist: collectionArtist02, position: 2 },
  ],
}

describe('Collections > services > collections', () => {
  beforeEach(() => {
    mockCreateCollection.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({ id: 'new-id' }),
    })
    useCreateCollectionMutationMock.mockReturnValue([mockCreateCollection])
    useUpdateCollectionMutationMock.mockReturnValue([mockUpdateCollection])
    useDeleteCollectionMutationMock.mockReturnValue([mockDeleteCollection])
    useAppDispatchMock.mockReturnValue(mockDispatch)
    useAppSelectorMock.mockReturnValue(mockLibrary)
    useGetCollectionsQueryMock.mockReturnValue({
      data: {
        playlists: [],
        albums: [albumCollection],
        artists: [artistCollection],
      },
    })
  })

  describe('useGetAlbumCollection', () => {
    test('returns the collection matching the id', () => {
      const { result } = renderHook(() => useGetAlbumCollection())

      expect(result.current('albumCollectionId')).toBe(albumCollection)
    })

    test('returns undefined if the collection does not exist', () => {
      const { result } = renderHook(() => useGetAlbumCollection())

      expect(result.current('unknown')).toBeUndefined()
      expect(result.current(null)).toBeUndefined()
    })
  })

  describe('useGetCurrentAlbumCollection', () => {
    const otherCollection = { ...albumCollection, id: 'otherCollectionId' }

    const mockSelectedCollection = (currentCollection: string) =>
      useAppSelectorMock.mockImplementation((selector) =>
        selector({
          library: mockLibrary,
          collections: {
            selection: {
              albums: { currentCollection },
              artists: { currentCollection: '' },
            },
          },
        })
      )

    beforeEach(() => {
      useGetCollectionsQueryMock.mockReturnValue({
        data: {
          playlists: [],
          albums: [albumCollection, otherCollection],
          artists: [],
        },
      })
    })

    test('returns the selected collection', () => {
      mockSelectedCollection('otherCollectionId')
      const { result } = renderHook(() => useGetCurrentAlbumCollection())

      expect(result.current).toBe(otherCollection)
    })

    test('falls back to the first collection when the selection is unknown', () => {
      mockSelectedCollection('unknown')
      const { result } = renderHook(() => useGetCurrentAlbumCollection())

      expect(result.current).toBe(albumCollection)
    })
  })

  describe('useCreateAlbumCollection', () => {
    test('creates a collection with albums stripped of their tracks, ignoring unknown albums', async () => {
      const { result } = renderHook(() => useCreateAlbumCollection())

      const created = await result.current({
        title: 'My albums',
        ids: ['album01', 'unknown', 'album02'],
      })

      expect(created).toStrictEqual({ id: 'new-id' })
      expect(mockCreateCollection).toHaveBeenCalledWith({
        title: 'My albums',
        type: COLLECTION_TYPE.albums,
        items: JSON.stringify([
          { album: collectionAlbum01, position: 1 },
          { album: collectionAlbum02, position: 2 },
        ]),
      })
    })
  })

  describe('useCreateArtistCollection', () => {
    test('creates a collection with artists stripped of their albums', async () => {
      const { result } = renderHook(() => useCreateArtistCollection())

      await result.current({ title: 'My artists', ids: ['artist02'] })

      expect(mockCreateCollection).toHaveBeenCalledWith({
        title: 'My artists',
        type: COLLECTION_TYPE.artists,
        items: JSON.stringify([{ artist: collectionArtist02, position: 1 }]),
      })
    })
  })

  describe('useAddAlbumsToCollection', () => {
    test('adds albums to an existing collection, skipping the ones already in it', () => {
      useGetCollectionsQueryMock.mockReturnValue({
        data: {
          playlists: [],
          albums: [
            {
              ...albumCollection,
              items: [{ album: collectionAlbum01, position: 1 }],
            },
          ],
          artists: [],
        },
      })
      const { result } = renderHook(() => useAddAlbumsToCollection())

      result.current(['album01', 'album02', 'album02'], 'albumCollectionId')

      expect(mockCreateCollection).not.toHaveBeenCalled()
      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'albumCollectionId',
        type: COLLECTION_TYPE.albums,
        title: 'albumCollectionTitle',
        items: JSON.stringify([
          { album: collectionAlbum01, position: 1 },
          { album: collectionAlbum02, position: 2 },
        ]),
      })
    })

    test('adds albums to a new collection with a default title', () => {
      const { result } = renderHook(() => useAddAlbumsToCollection())

      result.current(['album01'], null)

      expect(mockUpdateCollection).not.toHaveBeenCalled()
      expect(mockCreateCollection).toHaveBeenCalledWith({
        type: COLLECTION_TYPE.albums,
        title: 'collections.albums.defaultCollectionName',
        items: JSON.stringify([{ album: collectionAlbum01, position: 1 }]),
      })
    })

    test('does nothing if the collection does not exist', () => {
      const { result } = renderHook(() => useAddAlbumsToCollection())

      result.current(['album01'], 'unknown')

      expect(mockCreateCollection).not.toHaveBeenCalled()
      expect(mockUpdateCollection).not.toHaveBeenCalled()
    })
  })

  describe('useAddArtistsToCollection', () => {
    test('adds artists to a new collection with a default title', () => {
      const { result } = renderHook(() => useAddArtistsToCollection())

      result.current(['artist01', 'unknown'], null)

      expect(mockCreateCollection).toHaveBeenCalledWith({
        type: COLLECTION_TYPE.artists,
        title: 'collections.artists.defaultCollectionName',
        items: JSON.stringify([{ artist: collectionArtist01, position: 1 }]),
      })
    })
  })

  describe('useRemoveAlbumsFromCollection', () => {
    test('removes albums and recomputes positions', () => {
      const { result } = renderHook(() => useRemoveAlbumsFromCollection())

      result.current([1], 'albumCollectionId')

      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'albumCollectionId',
        type: COLLECTION_TYPE.albums,
        title: 'albumCollectionTitle',
        items: JSON.stringify([{ album: collectionAlbum01, position: 1 }]),
      })
    })

    test('does nothing if the collection does not exist', () => {
      const { result } = renderHook(() => useRemoveAlbumsFromCollection())

      result.current([1], 'unknown')

      expect(mockUpdateCollection).not.toHaveBeenCalled()
    })
  })

  describe('useRemoveArtistsFromCollection', () => {
    test('removes several artists', () => {
      const { result } = renderHook(() => useRemoveArtistsFromCollection())

      result.current([1, 2], 'artistCollectionId')

      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'artistCollectionId',
        type: COLLECTION_TYPE.artists,
        title: 'artistCollectionTitle',
        items: JSON.stringify([]),
      })
    })
  })

  describe('useUpdateArtistCollectionItems', () => {
    test('saves the reordered items with new positions', () => {
      const { result } = renderHook(() => useUpdateArtistCollectionItems())

      result.current(
        [...artistCollection.items].reverse(),
        'artistCollectionId'
      )

      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'artistCollectionId',
        type: COLLECTION_TYPE.artists,
        title: 'artistCollectionTitle',
        items: JSON.stringify([
          { artist: collectionArtist02, position: 1 },
          { artist: collectionArtist01, position: 2 },
        ]),
      })
    })

    test('does nothing if the collection does not exist', () => {
      const { result } = renderHook(() => useUpdateArtistCollectionItems())

      result.current([], 'unknown')

      expect(mockUpdateCollection).not.toHaveBeenCalled()
    })
  })

  describe('useUpdateAlbumCollectionInfo', () => {
    test('updates the collection title', () => {
      const { result } = renderHook(() => useUpdateAlbumCollectionInfo())

      result.current({ ...albumCollection, title: 'New title' })

      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'albumCollectionId',
        type: COLLECTION_TYPE.albums,
        title: 'New title',
        items: JSON.stringify(albumCollection.items),
      })
    })

    test('sets a default title if no title provided', () => {
      const { result } = renderHook(() => useUpdateAlbumCollectionInfo())

      result.current({ ...albumCollection, title: '' })

      expect(mockUpdateCollection).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'collections.albums.defaultCollectionName',
        })
      )
    })
  })

  describe('useDeleteCollection', () => {
    test('deletes a collection', () => {
      const { result } = renderHook(() => useDeleteCollection())

      result.current('albumCollectionId')

      expect(mockDeleteCollection).toHaveBeenCalledWith('albumCollectionId')
    })
  })

  describe('useGetTracksFromAlbumCollection', () => {
    test('returns the hydrated tracks in collection order, sorted by track number within an album', () => {
      const { result } = renderHook(() => useGetTracksFromAlbumCollection())

      const tracks = result.current('albumCollectionId')

      expect(tracks.map((track) => track.id)).toStrictEqual([
        'track03',
        'track02',
        'track01',
      ])
      expect(tracks[0].album).toBe(mockLibrary.albums.album02)
      expect(tracks[0].artist).toBe(mockLibrary.artists.artist02)
    })

    test('returns an empty array if the collection does not exist', () => {
      const { result } = renderHook(() => useGetTracksFromAlbumCollection())

      expect(result.current('unknown')).toStrictEqual([])
    })
  })

  describe('useGetTracksFromArtistCollection', () => {
    test('returns the tracks of every artist in collection order', () => {
      const { result } = renderHook(() => useGetTracksFromArtistCollection())

      const tracks = result.current('artistCollectionId')

      expect(tracks.map((track) => track.id)).toStrictEqual([
        'track02',
        'track01',
        'track03',
      ])
    })
  })

  describe('play actions', () => {
    test('usePlayAlbumCollection plays the collection tracks', () => {
      const { result } = renderHook(() => usePlayAlbumCollection())

      result.current('albumCollectionId')

      expect(playTracks).toHaveBeenCalledWith(['track03', 'track02', 'track01'])
      expect(mockDispatch).toHaveBeenCalled()
    })

    test('useAddAlbumCollectionToQueue adds the collection tracks to the queue', () => {
      const { result } = renderHook(() => useAddAlbumCollectionToQueue())

      result.current('albumCollectionId')

      expect(addTracks).toHaveBeenCalledWith(['track03', 'track02', 'track01'])
      expect(mockDispatch).toHaveBeenCalled()
    })

    test('usePlayArtistCollectionAfterCurrent plays the collection tracks after the current one', () => {
      const { result } = renderHook(() => usePlayArtistCollectionAfterCurrent())

      result.current('artistCollectionId')

      expect(playTracksAfterCurrent).toHaveBeenCalledWith([
        'track02',
        'track01',
        'track03',
      ])
      expect(mockDispatch).toHaveBeenCalled()
    })
  })

  describe('track collections (playlists)', () => {
    const hydratedTrack01 = {
      ...mockLibrary.tracks.track01,
      artist: mockLibrary.artists.artist01,
      album: mockLibrary.albums.album01,
    }
    const deadTrack = { id: 'deadTrack', title: 'Dead track', src: '' }
    const playlist: Playlist = {
      id: 'playlistId',
      title: 'playlistTitle',
      dateCreated: 0,
      dateModified: 0,
      items: [
        { track: hydratedTrack01, position: 1 },
        { track: deadTrack, position: 2 },
      ],
    }

    beforeEach(() => {
      useGetCollectionsQueryMock.mockReturnValue({
        data: { playlists: [playlist], albums: [], artists: [] },
      })
    })

    test('creates a playlist with tracks hydrated with their artist and album', async () => {
      const { result } = renderHook(() => useCreateTrackCollection())

      await result.current({ title: 'New', ids: ['track01', 'unknown'] })

      expect(mockCreateCollection).toHaveBeenCalledWith({
        title: 'New',
        type: COLLECTION_TYPE.tracks,
        items: JSON.stringify([{ track: hydratedTrack01, position: 1 }]),
      })
    })

    test('allows adding a track already in the playlist', () => {
      const { result } = renderHook(() => useAddTracksToCollection())

      result.current(['track01'], 'playlistId')

      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'playlistId',
        type: COLLECTION_TYPE.tracks,
        title: 'playlistTitle',
        items: JSON.stringify([
          ...playlist.items,
          { track: hydratedTrack01, position: 3 },
        ]),
      })
    })

    test('copies items as is, including tracks missing from the library', () => {
      const { result } = renderHook(() => useAddTrackItemsToCollection())

      result.current(playlist.items, null)

      expect(mockCreateCollection).toHaveBeenCalledWith({
        type: COLLECTION_TYPE.tracks,
        title: 'collections.playlists.defaultCollectionName',
        items: JSON.stringify(playlist.items),
      })
    })

    test('does nothing when the target playlist is unknown', () => {
      const { result } = renderHook(() => useAddTrackItemsToCollection())

      result.current(playlist.items, 'unknown')

      expect(mockCreateCollection).not.toHaveBeenCalled()
      expect(mockUpdateCollection).not.toHaveBeenCalled()
    })

    test('only returns the tracks still in the library', () => {
      const { result } = renderHook(() => useGetTracksFromTrackCollection())

      expect(
        result.current('playlistId').map((track) => track.id)
      ).toStrictEqual(['track01'])
    })
  })
})
