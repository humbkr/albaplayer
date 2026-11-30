import { useTranslation } from 'react-i18next'
import { contextMenu } from 'react-contexify'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import { queueClear } from 'modules/player/store/store'
import { useGetCollectionsQuery } from 'modules/collections/services/api'
import { useAddCurrentQueueToPlaylist } from 'modules/collections/services/playlists'
import { notify } from 'common/utils/notifications'
import useOpenCreateCollectionModal from 'modules/collections/hooks/useOpenCreateCollectionModal'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'

export default function useQueueActionsContextualActions(): ContextualActionsItem[] {
  const { t } = useTranslation()
  const { data: { playlists = [] } = {} } = useGetCollectionsQuery()
  const addCurrentQueueToPlaylist = useAddCurrentQueueToPlaylist()
  const openCreateCollectionModal = useOpenCreateCollectionModal()
  const isQueueEmpty = useAppSelector((state) => state.queue.items.length === 0)
  const dispatch = useAppDispatch()

  return [
    {
      id: 'queue-clear',
      type: 'item',
      label: t('player.queueActions.clearQueue'),
      disabled: isQueueEmpty,
      action: () => {
        // Clearing disables this item, which interrupts the closing animation of the menu.
        contextMenu.hideAll()
        dispatch(queueClear())
      },
    },
    { type: 'separator' },
    {
      id: 'queue-add-to-playlist',
      type: 'subMenu',
      label: t('collections.playlists.actions.addToPlaylist'),
      // There is nothing to add.
      disabled: isQueueEmpty,
      subActions: [
        ...playlists.map((playlist: Playlist) => ({
          id: playlist.id,
          type: 'item' as ContextualActionsItem['type'],
          label: playlist.title,
          action: () => {
            addCurrentQueueToPlaylist(playlist.id)
            notify(
              t('notifications.queueAddedToPlaylist', {
                playlistName: playlist.title,
              })
            )
          },
        })),
        {
          id: 'create-new-playlist',
          type: 'item' as ContextualActionsItem['type'],
          label: t('collections.playlists.actions.createNewPlaylist'),
          // Asks the name of the new playlist first.
          action: () => {
            openCreateCollectionModal({
              type: COLLECTION_TYPE.tracks,
              onCreate: async (title) => {
                const created = await addCurrentQueueToPlaylist(null, title)
                notify(
                  t('notifications.queueAddedToPlaylist', {
                    playlistName: title,
                  })
                )

                return created
              },
            })
          },
        },
      ],
    },
  ]
}
