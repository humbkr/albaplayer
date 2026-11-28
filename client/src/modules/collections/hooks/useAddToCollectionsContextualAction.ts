import { useTranslation } from 'react-i18next'
import { notify } from 'common/utils/notifications'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'
import useOpenCreateCollectionModal from 'modules/collections/hooks/useOpenCreateCollectionModal'

/**
 * "Add to collection" sub menu for library entities (albums or artists), listing the collections
 * of the given type plus an entry to create a new one.
 */
export default function useAddToCollectionsContextualAction<
  T extends { id: string },
  TItem extends CollectionItem,
>(
  config: CollectionConfig<TItem>,
  getItemName: (item: T) => string
): ContextualActionsItem<T> {
  const { t } = useTranslation()
  const collections = config.useGetCollections()
  const addToCollection = config.useAddToCollection()
  const openCreateCollectionModal = useOpenCreateCollectionModal()

  const handleAdd = (collectionId: string, collectionName: string, item: T) => {
    addToCollection([item.id], collectionId)
    notify(
      t('notifications.addedToCollection', {
        itemName: getItemName(item),
        collectionName,
      })
    )
  }

  // Asks the name of the new collection first.
  const handleAddToNewCollection = (item: T) => {
    openCreateCollectionModal({
      type: config.type,
      onCreate: async (title) => {
        const created = await addToCollection([item.id], null, title)
        notify(
          t('notifications.addedToCollection', {
            itemName: getItemName(item),
            collectionName: title,
          })
        )

        return created
      },
    })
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
        action: handleAddToNewCollection,
      },
    ],
  }
}
