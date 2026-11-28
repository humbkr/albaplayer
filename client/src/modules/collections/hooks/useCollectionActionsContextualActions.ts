import { useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppDispatch } from 'store/hooks'
import { notify } from 'common/utils/notifications'
import { EditCollectionContext } from 'modules/collections/CollectionEditContext'
import { useDeleteCollection } from 'modules/collections/services/collections'
import {
  COLLECTION_PANE,
  changeCollectionPane,
} from 'modules/collections/store'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'
import { getExtraCollectionActionsHook } from 'modules/collections/utils/collectionConfigs'

/**
 * Actions of the "more" menu of the collection details.
 */
export default function useCollectionActionsContextualActions<
  TItem extends CollectionItem,
>(config: CollectionConfig<TItem>): ContextualActionsItem<Collection<TItem>>[] {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  const playCollectionAfterCurrent = config.usePlayCollectionAfterCurrent()
  const deleteCollection = useDeleteCollection()
  const handleEditCollection = useContext(EditCollectionContext)
  const useExtraCollectionActions = getExtraCollectionActionsHook(config)
  const extraActions = useExtraCollectionActions()

  const handlePlayAfter: ContextualAction<Collection<TItem>> = ({
    id,
    title,
  }) => {
    playCollectionAfterCurrent(id)
    notify(t('notifications.playingNext', { itemName: title }))
  }

  const handleDelete: ContextualAction<Collection<TItem>> = ({ id }) => {
    if (window.confirm(t(`${config.i18nPrefix}.deleteConfirm`))) {
      deleteCollection(id)
      notify(t(`${config.i18nPrefix}.deleted`))
    }
  }

  return [
    {
      id: `${config.type}-collection-actions-play-after`,
      type: 'item',
      label: t('player.actions.playAfter'),
      action: handlePlayAfter,
    },
    ...(extraActions.length > 0
      ? [{ type: 'separator' as const }, ...extraActions]
      : []),
    { type: 'separator' },
    {
      id: `${config.type}-collection-actions-edit`,
      type: 'item',
      label: t(`${config.i18nPrefix}.actions.editCollection`),
      action: () => handleEditCollection(),
    },
    {
      id: `${config.type}-collection-actions-delete`,
      type: 'item',
      label: t(`${config.i18nPrefix}.actions.deleteCollection`),
      action: handleDelete,
    },
    { type: 'separator' },
    {
      id: `${config.type}-collection-actions-fix`,
      type: 'item',
      label: t(`${config.i18nPrefix}.care.fixDeadItems`),
      action: () =>
        dispatch(
          changeCollectionPane({
            type: config.type,
            pane: COLLECTION_PANE.fix,
          })
        ),
    },
  ]
}
