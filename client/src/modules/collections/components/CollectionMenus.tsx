import ContextMenu from 'common/components/ContextMenu'
import useCollectionContextualActions from 'modules/collections/hooks/useCollectionContextualActions'
import useCollectionActionsContextualActions from 'modules/collections/hooks/useCollectionActionsContextualActions'
import useCollectionItemContextualActions from 'modules/collections/hooks/useCollectionItemContextualActions'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'
import { getCollectionMenuId } from 'modules/collections/utils/collectionConfigs'

type Props<TItem extends CollectionItem> = {
  config: CollectionConfig<TItem>
}

export function CollectionContextMenu<TItem extends CollectionItem>({
  config,
}: Props<TItem>) {
  const actionItems = useCollectionContextualActions(config)

  return (
    <ContextMenu
      id={getCollectionMenuId(config.type, 'collection')}
      menuItems={actionItems}
    />
  )
}

export function CollectionActionsMoreContextMenu<TItem extends CollectionItem>({
  config,
}: Props<TItem>) {
  const actionItems = useCollectionActionsContextualActions(config)

  return (
    <ContextMenu
      id={getCollectionMenuId(config.type, 'collectionActionsMore')}
      menuItems={actionItems}
    />
  )
}

export function CollectionItemContextMenu<TItem extends CollectionItem>({
  config,
}: Props<TItem>) {
  const actionItems = useCollectionItemContextualActions(config)

  return (
    <ContextMenu
      id={getCollectionMenuId(config.type, 'item')}
      menuItems={actionItems}
    />
  )
}
