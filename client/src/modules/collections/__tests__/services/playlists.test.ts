import { renderHook } from '@testing-library/react'
import type { Mock } from 'vitest'
import {
  useAddAlbumToPlaylist,
  useAddArtistToPlaylist,
  useAddCurrentQueueToPlaylist,
  useAddTrackToPlaylist,
} from 'modules/collections/services/playlists'
import {
  useCreateCollectionMutation,
  useGetCollectionsQuery,
  useUpdateCollectionMutation,
} from 'modules/collections/services/api'
import { useAppSelector } from 'store/hooks'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'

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

vi.mock('modules/collections/services/api', () => ({
  useGetCollectionsQuery: vi.fn(),
  useCreateCollectionMutation: vi.fn(),
  useUpdateCollectionMutation: vi.fn(),
  useDeleteCollectionMutation: vi.fn(),
}))
const useGetCollectionsQueryMock = useGetCollectionsQuery as Mock
const useCreateCollectionMutationMock = useCreateCollectionMutation as Mock
const useUpdateCollectionMutationMock = useUpdateCollectionMutation as Mock

const mockCreateCollection = vi.fn()
const mockUpdateCollection = vi.fn()

const mockState = {
  queue: {
    items: [
      {
        track: {
          id: 'track03',
          title: 'trackTitle03',
          src: 'trackSrc03',
          artistId: 'artist03',
          albumId: 'album01',
          artist: { id: 'artist01', name: 'artistName01' },
          album: { id: 'album01', title: 'albumTitle01' },
        },
        position: 1,
      },
    ],
  },
  library: {
    tracks: {
      track01: {
        id: 'track01',
        title: 'trackTitle01',
        src: 'trackSrc01',
        artistId: 'artist01',
        albumId: 'album01',
      },
      track02: {
        id: 'track02',
        title: 'trackTitle02',
        src: 'trackSrc02',
        artistId: 'artist02',
        albumId: 'album02',
      },
    },
    artists: {
      artist01: { id: 'artist01', name: 'artistName01' },
      artist02: { id: 'artist02', name: 'artistName02' },
    },
    albums: {
      album01: { id: 'album01', title: 'albumTitle01' },
      album02: { id: 'album02', title: 'albumTitle02' },
    },
  },
}

describe('Collections > services', () => {
  beforeEach(() => {
    mockCreateCollection.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({ id: 'new-id' }),
    })
    useCreateCollectionMutationMock.mockReturnValue([mockCreateCollection])
    useUpdateCollectionMutationMock.mockReturnValue([mockUpdateCollection])
  })

  describe('useAddTrackToPlaylist', () => {
    beforeEach(() => {
      useGetCollectionsQueryMock.mockReturnValue({
        data: {
          playlists: [
            {
              id: 'playlistId',
              title: 'playlistTitle',
              dateAdded: 0,
              dateModified: 0,
              items: [
                {
                  track: {
                    id: 'track01',
                    title: 'trackTitle01',
                    src: 'trackSrc01',
                    artistId: 'artist01',
                    albumId: 'album01',
                    artist: { id: 'artist01', name: 'artistName01' },
                    album: { id: 'album01', title: 'albumTitle01' },
                  },
                  position: 1,
                },
              ],
            },
          ],
        },
      })
      useAppSelectorMock.mockReturnValue(mockState.library)
    })

    test('adds track to an existing playlist', () => {
      const { result } = renderHook(() => useAddTrackToPlaylist())

      result.current({ playlistId: 'playlistId', trackId: 'track02' })

      expect(mockCreateCollection).not.toHaveBeenCalled()
      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'playlistId',
        type: COLLECTION_TYPE.tracks,
        title: 'playlistTitle',
        items: JSON.stringify([
          {
            track: {
              id: 'track01',
              title: 'trackTitle01',
              src: 'trackSrc01',
              artistId: 'artist01',
              albumId: 'album01',
              artist: { id: 'artist01', name: 'artistName01' },
              album: { id: 'album01', title: 'albumTitle01' },
            },
            position: 1,
          },
          {
            track: {
              id: 'track02',
              title: 'trackTitle02',
              src: 'trackSrc02',
              artistId: 'artist02',
              albumId: 'album02',
              artist: { id: 'artist02', name: 'artistName02' },
              album: { id: 'album02', title: 'albumTitle02' },
            },
            position: 2,
          },
        ]),
      })
    })

    test('adds track to a new playlist', () => {
      const { result } = renderHook(() => useAddTrackToPlaylist())

      result.current({ playlistId: null, trackId: 'track02' })

      expect(mockUpdateCollection).not.toHaveBeenCalled()
      expect(mockCreateCollection).toHaveBeenCalledWith({
        title: 'collections.playlists.defaultCollectionName',
        type: COLLECTION_TYPE.tracks,
        items: JSON.stringify([
          {
            track: {
              id: 'track02',
              title: 'trackTitle02',
              src: 'trackSrc02',
              artistId: 'artist02',
              albumId: 'album02',
              artist: { id: 'artist02', name: 'artistName02' },
              album: { id: 'album02', title: 'albumTitle02' },
            },
            position: 1,
          },
        ]),
      })
    })
  })

  describe('useAddAlbumToPlaylist', () => {
    beforeEach(() => {
      useGetCollectionsQueryMock.mockReturnValue({
        data: {
          playlists: [
            {
              id: 'playlistId',
              title: 'playlistTitle',
              dateAdded: 0,
              dateModified: 0,
              items: [
                {
                  track: {
                    id: 'track01',
                    title: 'trackTitle01',
                    src: 'trackSrc01',
                    artistId: 'artist01',
                    albumId: 'album01',
                    artist: { id: 'artist01', name: 'artistName01' },
                    album: { id: 'album01', title: 'albumTitle01' },
                  },
                  position: 1,
                },
              ],
            },
          ],
        },
      })
      useAppSelectorMock.mockReturnValue(mockState.library)
    })

    test('adds album to an existing playlist', () => {
      const { result } = renderHook(() => useAddAlbumToPlaylist())

      result.current({ playlistId: 'playlistId', albumId: 'album02' })

      expect(mockCreateCollection).not.toHaveBeenCalled()
      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'playlistId',
        type: COLLECTION_TYPE.tracks,
        title: 'playlistTitle',
        items: JSON.stringify([
          {
            track: {
              id: 'track01',
              title: 'trackTitle01',
              src: 'trackSrc01',
              artistId: 'artist01',
              albumId: 'album01',
              artist: { id: 'artist01', name: 'artistName01' },
              album: { id: 'album01', title: 'albumTitle01' },
            },
            position: 1,
          },
          {
            track: {
              id: 'track02',
              title: 'trackTitle02',
              src: 'trackSrc02',
              artistId: 'artist02',
              albumId: 'album02',
              artist: { id: 'artist02', name: 'artistName02' },
              album: { id: 'album02', title: 'albumTitle02' },
            },
            position: 2,
          },
        ]),
      })
    })

    test('adds album to a new playlist', () => {
      const { result } = renderHook(() => useAddAlbumToPlaylist())

      result.current({ playlistId: null, albumId: 'album02' })

      expect(mockUpdateCollection).not.toHaveBeenCalled()
      expect(mockCreateCollection).toHaveBeenCalledWith({
        title: 'collections.playlists.defaultCollectionName',
        type: COLLECTION_TYPE.tracks,
        items: JSON.stringify([
          {
            track: {
              id: 'track02',
              title: 'trackTitle02',
              src: 'trackSrc02',
              artistId: 'artist02',
              albumId: 'album02',
              artist: { id: 'artist02', name: 'artistName02' },
              album: { id: 'album02', title: 'albumTitle02' },
            },
            position: 1,
          },
        ]),
      })
    })
  })

  describe('useAddArtistToPlaylist', () => {
    beforeEach(() => {
      useGetCollectionsQueryMock.mockReturnValue({
        data: {
          playlists: [
            {
              id: 'playlistId',
              title: 'playlistTitle',
              dateAdded: 0,
              dateModified: 0,
              items: [
                {
                  track: {
                    id: 'track01',
                    title: 'trackTitle01',
                    src: 'trackSrc01',
                    artistId: 'artist01',
                    albumId: 'album01',
                    artist: { id: 'artist01', name: 'artistName01' },
                    album: { id: 'album01', title: 'albumTitle01' },
                  },
                  position: 1,
                },
              ],
            },
          ],
        },
      })
      useAppSelectorMock.mockReturnValue(mockState.library)
    })

    test('adds artist to an existing playlist', () => {
      const { result } = renderHook(() => useAddArtistToPlaylist())

      result.current({ playlistId: 'playlistId', artistId: 'artist02' })

      expect(mockCreateCollection).not.toHaveBeenCalled()
      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'playlistId',
        type: COLLECTION_TYPE.tracks,
        title: 'playlistTitle',
        items: JSON.stringify([
          {
            track: {
              id: 'track01',
              title: 'trackTitle01',
              src: 'trackSrc01',
              artistId: 'artist01',
              albumId: 'album01',
              artist: { id: 'artist01', name: 'artistName01' },
              album: { id: 'album01', title: 'albumTitle01' },
            },
            position: 1,
          },
          {
            track: {
              id: 'track02',
              title: 'trackTitle02',
              src: 'trackSrc02',
              artistId: 'artist02',
              albumId: 'album02',
              artist: { id: 'artist02', name: 'artistName02' },
              album: { id: 'album02', title: 'albumTitle02' },
            },
            position: 2,
          },
        ]),
      })
    })

    test('adds artist to a new playlist', () => {
      const { result } = renderHook(() => useAddArtistToPlaylist())

      result.current({ playlistId: null, artistId: 'artist02' })

      expect(mockUpdateCollection).not.toHaveBeenCalled()
      expect(mockCreateCollection).toHaveBeenCalledWith({
        title: 'collections.playlists.defaultCollectionName',
        type: COLLECTION_TYPE.tracks,
        items: JSON.stringify([
          {
            track: {
              id: 'track02',
              title: 'trackTitle02',
              src: 'trackSrc02',
              artistId: 'artist02',
              albumId: 'album02',
              artist: { id: 'artist02', name: 'artistName02' },
              album: { id: 'album02', title: 'albumTitle02' },
            },
            position: 1,
          },
        ]),
      })
    })
  })

  describe('useAddCurrentQueueToPlaylist', () => {
    beforeEach(() => {
      useCreateCollectionMutationMock.mockReturnValue([mockCreateCollection])
      useUpdateCollectionMutationMock.mockReturnValue([mockUpdateCollection])
      useGetCollectionsQueryMock.mockReturnValue({
        data: {
          playlists: [
            {
              id: 'playlist01',
              title: 'playlist01',
              dateAdded: 0,
              dateModified: 0,
              items: [
                {
                  track: {
                    id: 'track01',
                    title: 'trackTitle01',
                    src: 'trackSrc01',
                    artistId: 'artist01',
                    albumId: 'album01',
                    artist: { id: 'artist01', name: 'artistName01' },
                    album: { id: 'album01', title: 'albumTitle01' },
                  },
                  position: 1,
                },
              ],
            },
          ],
        },
      })
      useAppSelectorMock.mockReturnValue(mockState.queue)
    })

    test('adds current queue to an existing playlist', () => {
      const { result } = renderHook(() => useAddCurrentQueueToPlaylist())

      result.current('playlist01')

      expect(mockCreateCollection).not.toHaveBeenCalled()
      expect(mockUpdateCollection).toHaveBeenCalledWith({
        id: 'playlist01',
        type: COLLECTION_TYPE.tracks,
        title: 'playlist01',
        items: JSON.stringify([
          {
            track: {
              id: 'track01',
              title: 'trackTitle01',
              src: 'trackSrc01',
              artistId: 'artist01',
              albumId: 'album01',
              artist: { id: 'artist01', name: 'artistName01' },
              album: { id: 'album01', title: 'albumTitle01' },
            },
            position: 1,
          },
          {
            track: {
              id: 'track03',
              title: 'trackTitle03',
              src: 'trackSrc03',
              artistId: 'artist03',
              albumId: 'album01',
              artist: { id: 'artist01', name: 'artistName01' },
              album: { id: 'album01', title: 'albumTitle01' },
            },
            position: 2,
          },
        ]),
      })
    })

    test('adds current queue to a new playlist', () => {
      const { result } = renderHook(() => useAddCurrentQueueToPlaylist())

      result.current(null)

      expect(mockUpdateCollection).not.toHaveBeenCalled()
      expect(mockCreateCollection).toHaveBeenCalledWith({
        title: 'collections.playlists.defaultCollectionName',
        type: COLLECTION_TYPE.tracks,
        items: JSON.stringify([
          {
            track: {
              id: 'track03',
              title: 'trackTitle03',
              src: 'trackSrc03',
              artistId: 'artist03',
              albumId: 'album01',
              artist: { id: 'artist01', name: 'artistName01' },
              album: { id: 'album01', title: 'albumTitle01' },
            },
            position: 1,
          },
        ]),
      })
    })

    test('does nothing if playlist to add does not exist', () => {
      useAppSelectorMock.mockReturnValue({
        items: [],
      })

      const { result } = renderHook(() => useAddCurrentQueueToPlaylist())

      result.current('playlist01')

      expect(mockUpdateCollection).not.toHaveBeenCalled()
      expect(mockCreateCollection).not.toHaveBeenCalled()
    })
  })
})
