import ContextMenu from 'common/components/ContextMenu'
import useCollectionContextualActions from 'modules/collections/hooks/useCollectionContextualActions'
import useCollectionActionsContextualActions from 'modules/collections/hooks/useCollectionActionsContextualActions'
import useCollectionItemContextualActions from 'modules/collections/hooks/useCollectionItemContextualActions'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import { getLibraryCollectionMenuId } from 'modules/collections/utils/libraryCollectionConfigs'

type Props<TItem extends LibraryCollectionItem> = {
  config: LibraryCollectionConfig<TItem>
}

export function LibraryCollectionContextMenu<
  TItem extends LibraryCollectionItem,
>({ config }: Props<TItem>) {
  const actionItems = useCollectionContextualActions(config)

  return (
    <ContextMenu
      id={getLibraryCollectionMenuId(config.type, 'collection')}
      menuItems={actionItems}
    />
  )
}

export function LibraryCollectionActionsMoreContextMenu<
  TItem extends LibraryCollectionItem,
>({ config }: Props<TItem>) {
  const actionItems = useCollectionActionsContextualActions(config)

  return (
    <ContextMenu
      id={getLibraryCollectionMenuId(config.type, 'collectionActionsMore')}
      menuItems={actionItems}
    />
  )
}

export function LibraryCollectionItemContextMenu<
  TItem extends LibraryCollectionItem,
>({ config }: Props<TItem>) {
  const actionItems = useCollectionItemContextualActions(config)

  return (
    <ContextMenu
      id={getLibraryCollectionMenuId(config.type, 'item')}
      menuItems={actionItems}
    />
  )
}
