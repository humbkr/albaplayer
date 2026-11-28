import { useTranslation } from 'react-i18next'
import { notify } from 'common/utils/notifications'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import { getExtraCollectionActionsHook } from 'modules/collections/utils/libraryCollectionConfigs'

/**
 * Actions of a collection in the album or artist collections list.
 */
export default function useCollectionContextualActions<
  TItem extends LibraryCollectionItem,
>(
  config: LibraryCollectionConfig<TItem>
): ContextualActionsItem<LibraryCollection<TItem>>[] {
  const { t } = useTranslation()

  const playCollection = config.usePlayCollection()
  const playCollectionAfterCurrent = config.usePlayCollectionAfterCurrent()
  const addCollectionToQueue = config.useAddCollectionToQueue()
  const useExtraCollectionActions = getExtraCollectionActionsHook(config)
  const extraActions = useExtraCollectionActions()

  const handlePlay: ContextualAction<LibraryCollection<TItem>> = ({
    id,
    title,
  }) => {
    playCollection(id)
    notify(t('notifications.nowPlaying', { itemName: title }))
  }
  const handlePlayAfterCurrent: ContextualAction<LibraryCollection<TItem>> = ({
    id,
    title,
  }) => {
    playCollectionAfterCurrent(id)
    notify(t('notifications.playingNext', { itemName: title }))
  }
  const handleAddToQueue: ContextualAction<LibraryCollection<TItem>> = ({
    id,
    title,
  }) => {
    addCollectionToQueue(id)
    notify(t('notifications.addedToQueue', { itemName: title }))
  }

  return [
    {
      id: `${config.type}-collection-play-now`,
      type: 'item',
      label: t('player.actions.playNow'),
      action: handlePlay,
    },
    {
      id: `${config.type}-collection-play-after`,
      type: 'item',
      label: t('player.actions.playAfter'),
      action: handlePlayAfterCurrent,
    },
    {
      id: `${config.type}-collection-play-last`,
      type: 'item',
      label: t('player.actions.addToQueue'),
      action: handleAddToQueue,
    },
    ...(extraActions.length > 0
      ? [{ type: 'separator' as const }, ...extraActions]
      : []),
  ]
}
