/* v8 ignore start */
// Load the store before the collections modules to avoid a circular import.
import { makeStore } from 'store/store'
import type { PropsWithChildren } from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import {
  albumCollectionConfig,
  artistCollectionConfig,
  playlistCollectionConfig,
} from 'modules/collections/utils/libraryCollectionConfigs'

export const testAlbumItems: AlbumCollectionItem[] = [
  {
    album: {
      id: 'album01',
      title: 'Album 1',
      year: '2001',
      artistId: 'artist01',
      dateAdded: 0,
      artist: { id: 'artist01', name: 'Artist 1' },
    },
    position: 1,
  },
  {
    album: {
      id: 'album02',
      title: 'Album 2',
      year: '',
      dateAdded: 0,
    },
    position: 2,
  },
]

export const testPlaylistItems: PlaylistItem[] = [
  {
    track: {
      id: 'track01',
      title: 'Track 1',
      src: '',
      duration: 185,
      artistId: 'artist01',
      albumId: 'album01',
      artist: { id: 'artist01', name: 'Artist 1' },
      album: { id: 'album01', title: 'Album 1', year: '2001', dateAdded: 0 },
    },
    position: 1,
  },
  {
    track: { id: 'track01', title: 'Track 1', src: '' },
    position: 2,
  },
]

export const testPlaylist: Playlist = {
  id: 'playlist01',
  title: 'My playlist',
  dateCreated: 1709394179,
  dateModified: 0,
  items: testPlaylistItems,
}

export const testAlbumCollection: AlbumCollection = {
  id: 'albumCollection01',
  title: 'My albums',
  dateCreated: 1709394179,
  dateModified: 0,
  items: testAlbumItems,
}

export const testArtistCollection: ArtistCollection = {
  id: 'artistCollection01',
  title: 'My artists',
  dateCreated: 1709394179,
  dateModified: 0,
  items: [{ artist: { id: 'artist01', name: 'Artist 1' }, position: 1 }],
}

function createMocks() {
  return {
    createCollection: vi.fn().mockResolvedValue({ id: 'new-id' }),
    addToCollection: vi.fn(),
    removeFromCollection: vi.fn(),
    updateCollectionItems: vi.fn(),
    updateCollectionInfo: vi.fn(),
    playCollection: vi.fn(),
    playCollectionAfterCurrent: vi.fn(),
    addCollectionToQueue: vi.fn(),
    playItem: vi.fn(),
    playItemAfterCurrent: vi.fn(),
    addItemToQueue: vi.fn(),
  }
}

/**
 * Returns a collection configuration whose hooks are mocks, so components and hooks can be tested
 * without the API.
 */
function createTestConfig<TItem extends LibraryCollectionItem>(
  baseConfig: LibraryCollectionConfig<TItem>,
  collections: LibraryCollection<TItem>[]
) {
  const mocks = createMocks()
  const config: LibraryCollectionConfig<TItem> = {
    ...baseConfig,
    useGetCollections: () => collections,
    useGetCurrentCollection: () => collections[0],
    useCreateCollection: () => mocks.createCollection,
    useAddToCollection: () => mocks.addToCollection,
    useRemoveFromCollection: () => mocks.removeFromCollection,
    useUpdateCollectionItems: () => mocks.updateCollectionItems,
    useUpdateCollectionInfo: () => mocks.updateCollectionInfo,
    usePlayCollection: () => mocks.playCollection,
    usePlayCollectionAfterCurrent: () => mocks.playCollectionAfterCurrent,
    useAddCollectionToQueue: () => mocks.addCollectionToQueue,
    useExtraCollectionActions: baseConfig.useExtraCollectionActions
      ? () => [{ id: 'extra-action', type: 'item', label: 'Extra action' }]
      : undefined,
    usePlayItem: () => mocks.playItem,
    usePlayItemAfterCurrent: () => mocks.playItemAfterCurrent,
    useAddItemToQueue: () => mocks.addItemToQueue,
  }

  return { config, mocks }
}

export const createTestPlaylistCollectionConfig = (
  collections: Playlist[] = [testPlaylist]
) => createTestConfig(playlistCollectionConfig, collections)

export const createTestAlbumCollectionConfig = (
  collections: AlbumCollection[] = [testAlbumCollection]
) => createTestConfig(albumCollectionConfig, collections)

export const createTestArtistCollectionConfig = (
  collections: ArtistCollection[] = [testArtistCollection]
) => createTestConfig(artistCollectionConfig, collections)

export function HookWrapper({ children }: PropsWithChildren) {
  return (
    <Provider store={makeStore()}>
      <MemoryRouter>{children}</MemoryRouter>
    </Provider>
  )
}
