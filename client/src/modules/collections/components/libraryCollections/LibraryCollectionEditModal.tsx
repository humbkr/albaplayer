import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from 'common/components/layout/Modal'
import { useAppDispatch } from 'store/hooks'
import type { CollectionEditFormData } from 'modules/collections/components/CollectionEditForm'
import CollectionEditForm from 'modules/collections/components/CollectionEditForm'
import { libraryCollectionSelectCollection } from 'modules/collections/store'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'

type Props<TItem extends LibraryCollectionItem> = {
  config: LibraryCollectionConfig<TItem>
  addMode: boolean
  isOpen: boolean
  onClose: () => void
}

function LibraryCollectionEditModal<TItem extends LibraryCollectionItem>({
  config,
  addMode,
  isOpen,
  onClose,
}: Props<TItem>) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const createCollection = config.useCreateCollection()
  const updateInfo = config.useUpdateCollectionInfo()

  const collection = config.useGetCurrentCollection()

  const formRef = useRef<HTMLFormElement | null>(null)

  const onValidate = () => {
    formRef.current?.dispatchEvent(
      new Event('submit', { cancelable: true, bubbles: true })
    )
  }

  const onSubmit = async (data: CollectionEditFormData) => {
    if (!addMode && collection) {
      updateInfo({ ...collection, title: data.title })
    } else {
      const created = await createCollection({ title: data.title, ids: [] })
      if (created?.id) {
        dispatch(
          libraryCollectionSelectCollection({
            type: config.type,
            collectionId: created.id,
          })
        )
      }
    }

    onClose()
  }

  const isEditMode = !addMode && !!collection
  const title = isEditMode
    ? t(`${config.i18nPrefix}.actions.editCollection`)
    : t(`${config.i18nPrefix}.actions.createANewCollection`)
  const actionLabel = isEditMode ? t('common.edit') : t('common.create')

  return (
    <Modal
      id={`${config.type}-collection-edit-modal`}
      isOpen={isOpen}
      onClose={onClose}
      onValidate={onValidate}
      title={title}
      cancelActionLabel={t('common.cancel')}
      mainActionLabel={actionLabel}
    >
      <CollectionEditForm
        formRef={formRef}
        collection={addMode ? undefined : collection}
        onSubmit={onSubmit}
      />
    </Modal>
  )
}

export default LibraryCollectionEditModal
