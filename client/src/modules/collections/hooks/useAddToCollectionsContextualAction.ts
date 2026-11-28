import { useTranslation } from 'react-i18next'
import { notify } from 'common/utils/notifications'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'

/**
 * "Add to collection" sub menu for library entities (albums or artists), listing the collections
 * of the given type plus an entry to create a new one.
 */
export default function useAddToCollectionsContextualAction<
  T extends { id: string },
  TItem extends LibraryCollectionItem,
>(
  config: LibraryCollectionConfig<TItem>,
  getItemName: (item: T) => string
): ContextualActionsItem<T> {
  const { t } = useTranslation()
  const collections = config.useGetCollections()
  const addToCollection = config.useAddToCollection()

  const handleAdd = (
    collectionId: string | null,
    collectionName: string | null,
    item: T
  ) => {
    addToCollection([item.id], collectionId)
    const itemName = getItemName(item)
    if (collectionName) {
      notify(t('notifications.addedToCollection', { itemName, collectionName }))
    } else {
      notify(t('notifications.addedToNewCollection', { itemName }))
    }
  }

  return {
    id: `add-to-${config.type}-collection`,
    type: 'subMenu',
    label: t(`${config.i18nPrefix}.actions.addToCollection`),
    subActions: [
      ...collections.map((collection) => ({
        id: collection.id,
        type: 'item' as ContextualActionsItem['type'],
        label: collection.title,
        action: (item: T) => handleAdd(collection.id, collection.title, item),
      })),
      {
        id: `create-new-${config.type}-collection`,
        type: 'item' as ContextualActionsItem['type'],
        label: t(`${config.i18nPrefix}.actions.createNewCollection`),
        action: (item: T) => handleAdd(null, null, item),
      },
    ],
  }
}
