import { useTranslation } from 'react-i18next'
import { notify } from 'common/utils/notifications'
import {
  useAddTrackItemsToCollection,
  useGetTrackCollections,
} from 'modules/collections/services/libraryCollections'

/**
 * "Add to playlist" sub menu for a playlist: adds its tracks to another playlist, or duplicates it.
 * Tracks are copied as is, including the ones missing from the library.
 */
export default function useAddPlaylistToPlaylistsContextualAction(): ContextualActionsItem<Playlist> {
  const { t } = useTranslation()
  const playlists = useGetTrackCollections()
  const addItems = useAddTrackItemsToCollection()

  return {
    id: 'playlist-add-to-playlist',
    type: 'subMenu',
    label: t('collections.playlists.actions.addToPlaylist'),
    subActions: [
      ...playlists.map((playlist) => ({
        id: playlist.id,
        type: 'item' as ContextualActionsItem['type'],
        label: playlist.title,
        action: (item: Playlist) => {
          addItems(item.items, playlist.id)
          notify(
            t('notifications.addedToPlaylist', {
              itemName: item.title,
              playlistName: playlist.title,
            })
          )
        },
      })),
      {
        id: 'duplicate-playlist',
        type: 'item' as ContextualActionsItem['type'],
        label: t('collections.playlists.actions.duplicatePlaylist'),
        action: (item: Playlist) => {
          addItems(item.items, null)
          notify(t('notifications.playlistDuplicated'))
        },
      },
    ],
  }
}
