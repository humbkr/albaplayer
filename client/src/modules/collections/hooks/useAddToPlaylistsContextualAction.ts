import { useGetCollectionsQuery } from 'modules/collections/services/api'
import {
  useAddAlbumDiscToPlaylist,
  useAddAlbumToPlaylist,
  useAddArtistToPlaylist,
  useAddTrackToPlaylist,
} from 'modules/collections/services/playlists'
import { notify } from 'common/utils/notifications'
import { useTranslation } from 'react-i18next'
import useOpenCreateCollectionModal from 'modules/collections/hooks/useOpenCreateCollectionModal'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'

type DiscItem = { albumId: string; disc: string }

export default function useAddToPlaylistsContextualAction<
  T = ContextualActionItem,
>(
  type:
    | 'artist'
    | 'album'
    | 'track'
    | 'playlist'
    | 'playlistItem'
    | 'queueItem'
    | 'disc'
): ContextualActionsItem<T> {
  const { t } = useTranslation()
  const { data: { playlists = [] } = {} } = useGetCollectionsQuery()

  const addArtistToPlaylist = useAddArtistToPlaylist()
  const addAlbumToPlaylist = useAddAlbumToPlaylist()
  const addTrackToPlaylist = useAddTrackToPlaylist()
  const addAlbumDiscToPlaylist = useAddAlbumDiscToPlaylist()
  const openCreateCollectionModal = useOpenCreateCollectionModal()

  // Selects the correct action to call based on the type of item. Without playlist id, a new
  // playlist is created with the given title and returned.
  const getAddItemToPlaylistFunction = (
    playlistId: string | null,
    title?: string
  ): ((item: T) => Promise<ApiCollection> | undefined) => {
    switch (type) {
      case 'artist':
        return (item: T) =>
          addArtistToPlaylist({
            playlistId,
            artistId: (item as Artist).id,
            title,
          })
      case 'album':
        return (item: T) =>
          addAlbumToPlaylist({
            playlistId,
            albumId: (item as Album).id,
            title,
          })
      case 'track':
        return (item: T) =>
          addTrackToPlaylist({
            playlistId,
            trackId: (item as Track).id,
            title,
          })
      case 'playlistItem':
        return (item: T) =>
          addTrackToPlaylist({
            playlistId,
            trackId: (item as PlaylistItem).track.id,
            title,
          })
      case 'queueItem':
        return (item: T) =>
          addTrackToPlaylist({
            playlistId,
            trackId: (item as QueueItemDisplay).track.id,
            title,
          })
      case 'disc':
        return (item: T) =>
          addAlbumDiscToPlaylist({
            playlistId,
            albumId: (item as unknown as DiscItem).albumId,
            disc: (item as unknown as DiscItem).disc,
            title,
          })
      default:
        return () => undefined
    }
  }

  const getItemName = (item: T): string => {
    switch (type) {
      case 'artist':
        return (item as Artist).name
      case 'album':
        return (item as Album).title
      case 'track':
        return (item as Track).title
      case 'playlistItem':
        return (item as PlaylistItem).track.title
      case 'queueItem':
        return (item as QueueItemDisplay).track.title
      case 'disc':
        return t('browser.album.disc', {
          disc: (item as unknown as DiscItem).disc,
        })
      default:
        return ''
    }
  }

  const handleAddItemToPlaylist = (
    playlistId: string,
    playlistName: string,
    item: T
  ) => {
    getAddItemToPlaylistFunction(playlistId)(item)
    notify(
      t('notifications.addedToPlaylist', {
        itemName: getItemName(item),
        playlistName,
      })
    )
  }

  // Asks the name of the new playlist first.
  const handleAddItemToNewPlaylist = (item: T) => {
    openCreateCollectionModal({
      type: COLLECTION_TYPE.tracks,
      onCreate: async (title) => {
        const created = await getAddItemToPlaylistFunction(null, title)(item)
        notify(
          t('notifications.addedToPlaylist', {
            itemName: getItemName(item),
            playlistName: title,
          })
        )

        return created
      },
    })
  }

  return {
    id: `${type}-add-to-playlist`,
    type: 'subMenu',
    label: t('collections.playlists.actions.addToPlaylist'),
    subActions: [
      ...playlists.map((playlist: Playlist) => ({
        id: playlist.id,
        type: 'item' as ContextualActionsItem['type'],
        label: playlist.title,
        action: (item: T) =>
          handleAddItemToPlaylist(playlist.id, playlist.title, item),
      })),
      {
        id: 'create-new-playlist',
        type: 'item' as ContextualActionsItem['type'],
        label: t('collections.playlists.actions.createNewPlaylist'),
        action: handleAddItemToNewPlaylist,
      },
    ],
  }
}
