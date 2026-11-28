import { useTranslation } from 'react-i18next'
import { notify } from 'common/utils/notifications'
import { useFindAllByArtist, useFindAllOnAlbum } from 'modules/browser/services'
import useAddToPlaylistsContextualAction from 'modules/collections/hooks/useAddToPlaylistsContextualAction'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'

/**
 * Actions of an item (album or artist) of an album or artist collection.
 */
export default function useCollectionItemContextualActions<
  TItem extends LibraryCollectionItem,
>(config: LibraryCollectionConfig<TItem>): ContextualActionsItem<TItem>[] {
  const { t } = useTranslation()

  const collection = config.useGetCurrentCollection()
  const playItem = config.usePlayItem()
  const playItemAfterCurrent = config.usePlayItemAfterCurrent()
  const addItemToQueue = config.useAddItemToQueue()
  const removeFromCollection = config.useRemoveFromCollection()
  const findAllByArtist = useFindAllByArtist()
  const findAllOnAlbum = useFindAllOnAlbum()

  // The add to playlist actions expect the library entity, not the collection item.
  const addToPlaylist = useAddToPlaylistsContextualAction<
    Track | CollectionAlbum | CollectionArtist
  >(config.addToPlaylistType)
  const addItemToPlaylist: ContextualActionsItem<TItem> = {
    id: addToPlaylist.id,
    type: addToPlaylist.type,
    label: addToPlaylist.label,
    subActions: addToPlaylist.subActions?.map((subAction) => ({
      id: subAction.id,
      type: subAction.type,
      label: subAction.label,
      action: (item: ContextualActionItem<TItem>) =>
        subAction.action?.(config.getItemEntity(item)),
    })),
  }

  const handlePlay: ContextualAction<TItem> = (item) => {
    playItem(config.getItemEntityId(item))
    notify(
      t('notifications.nowPlaying', { itemName: config.getItemTitle(item) })
    )
  }
  const handlePlayAfterCurrent: ContextualAction<TItem> = (item) => {
    playItemAfterCurrent(config.getItemEntityId(item))
    notify(
      t('notifications.playingNext', { itemName: config.getItemTitle(item) })
    )
  }
  const handleAddToQueue: ContextualAction<TItem> = (item) => {
    addItemToQueue(config.getItemEntityId(item))
    notify(
      t('notifications.addedToQueue', { itemName: config.getItemTitle(item) })
    )
  }
  const handleFindAllByArtist: ContextualAction<TItem> = (item) => {
    const artistId = config.getItemArtistId(item)
    if (artistId) {
      findAllByArtist(artistId)
    }
  }
  const handleFindAllOnAlbum: ContextualAction<TItem> = (item) => {
    const albumId = config.getItemAlbumId(item)
    if (albumId) {
      findAllOnAlbum(albumId)
    }
  }
  const handleRemove: ContextualAction<TItem> = (item) => {
    if (collection) {
      removeFromCollection([item.position], collection.id)
      notify(
        t('notifications.removedFromCollection', {
          itemName: config.getItemTitle(item),
        })
      )
    }
  }

  const findActions: ContextualActionsItem<TItem>[] = [
    {
      id: `${config.type}-collection-item-find-all-by-artist`,
      type: 'item',
      label: t('browser.actions.findAllByArtist'),
      action: handleFindAllByArtist,
    },
  ]
  // Artists have no album.
  if (config.type !== COLLECTION_TYPE.artists) {
    findActions.push({
      id: `${config.type}-collection-item-find-all-on-album`,
      type: 'item',
      label: t('browser.actions.findAllOnAlbum'),
      action: handleFindAllOnAlbum,
    })
  }

  return [
    {
      id: `${config.type}-collection-item-play-now`,
      type: 'item',
      label: t('player.actions.playNow'),
      action: handlePlay,
    },
    {
      id: `${config.type}-collection-item-play-after`,
      type: 'item',
      label: t('player.actions.playAfter'),
      action: handlePlayAfterCurrent,
    },
    {
      id: `${config.type}-collection-item-play-last`,
      type: 'item',
      label: t('player.actions.addToQueue'),
      action: handleAddToQueue,
    },
    { type: 'separator' },
    addItemToPlaylist,
    { type: 'separator' },
    ...findActions,
    { type: 'separator' },
    {
      id: `${config.type}-collection-item-remove`,
      type: 'item',
      label: t(`${config.i18nPrefix}.actions.removeFromCollection`),
      action: handleRemove,
    },
  ]
}
