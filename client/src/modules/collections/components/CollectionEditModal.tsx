import { useTranslation } from 'react-i18next'
import Modal from 'common/components/layout/Modal'
import type { CollectionEditFormData } from 'modules/collections/components/CollectionEditForm'
import CollectionEditForm from 'modules/collections/components/CollectionEditForm'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'

type Props<TItem extends CollectionItem> = {
  config: CollectionConfig<TItem>
  isOpen: boolean
  onClose: () => void
}

/**
 * Popup renaming the current collection. New collections are created with
 * CreateCollectionModalProvider.
 */
function CollectionEditModal<TItem extends CollectionItem>({
  config,
  isOpen,
  onClose,
}: Props<TItem>) {
  const { t } = useTranslation()
  const updateInfo = config.useUpdateCollectionInfo()

  const collection = config.useGetCurrentCollection()

  const formId = `${config.type}-collection-edit-form`

  const onSubmit = (data: CollectionEditFormData) => {
    if (collection) {
      updateInfo({ ...collection, title: data.title })
    }

    onClose()
  }

  return (
    <Modal
      id={`${config.type}-collection-edit-modal`}
      isOpen={isOpen}
      onClose={onClose}
      formId={formId}
      title={t(`${config.i18nPrefix}.actions.editCollection`)}
      cancelActionLabel={t('common.cancel')}
      mainActionLabel={t('common.edit')}
    >
      <CollectionEditForm
        id={formId}
        collection={collection}
        onSubmit={onSubmit}
      />
    </Modal>
  )
}

export default CollectionEditModal
