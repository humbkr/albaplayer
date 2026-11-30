import type { ReactNode } from 'react'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Modal from 'common/components/layout/Modal'
import { notify } from 'common/utils/notifications'
import { useAppDispatch } from 'store/hooks'
import type { CollectionEditFormData } from 'modules/collections/components/CollectionEditForm'
import CollectionEditForm from 'modules/collections/components/CollectionEditForm'
import type { CollectionType } from 'modules/collections/store'
import { selectCollection } from 'modules/collections/store'
import type { CreateCollectionRequest } from 'modules/collections/CreateCollectionModalContext'
import { CreateCollectionModalContext } from 'modules/collections/CreateCollectionModalContext'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'

const I18N_PREFIXES: Record<CollectionType, string> = {
  [COLLECTION_TYPE.tracks]: 'collections.playlists',
  [COLLECTION_TYPE.albums]: 'collections.albums',
  [COLLECTION_TYPE.artists]: 'collections.artists',
}

type Props = {
  children: ReactNode
}

/**
 * Renders the popup asking the name of a new collection, opened from anywhere in the app with
 * useOpenCreateCollectionModal.
 */
export default function CreateCollectionModalProvider({ children }: Props) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const [request, setRequest] = useState<CreateCollectionRequest | null>(null)
  // Resets the form each time the popup opens.
  const [requestCount, setRequestCount] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const formRef = useRef<HTMLFormElement | null>(null)

  const openModal = useCallback((newRequest: CreateCollectionRequest) => {
    setRequest(newRequest)
    setRequestCount((count) => count + 1)
  }, [])

  const onClose = () => setRequest(null)

  const onValidate = () => {
    formRef.current?.dispatchEvent(
      new Event('submit', { cancelable: true, bubbles: true })
    )
  }

  const onSubmit = async (data: CollectionEditFormData) => {
    // Pressing Enter submits the form even when the button is disabled.
    if (!request || isSubmitting) {
      return
    }

    setIsSubmitting(true)
    try {
      const created = await request.onCreate(data.title)
      if (created?.id) {
        dispatch(
          selectCollection({ type: request.type, collectionId: created.id })
        )
      }
      setRequest(null)
    } catch {
      // Keep the popup open so that the user can try again.
      notify(t('collections.createError', { title: data.title }), 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const i18nPrefix = request ? I18N_PREFIXES[request.type] : ''

  return (
    <CreateCollectionModalContext.Provider value={openModal}>
      {children}
      <Modal
        id="create-collection-modal"
        isOpen={request !== null}
        onClose={onClose}
        onValidate={onValidate}
        title={t(`${i18nPrefix}.actions.createANewCollection`)}
        cancelActionLabel={t('common.cancel')}
        mainActionLabel={t('common.create')}
        mainActionLoading={isSubmitting}
      >
        <CollectionEditForm
          key={requestCount}
          formRef={formRef}
          collection={
            request?.initialTitle ? { title: request.initialTitle } : undefined
          }
          onSubmit={onSubmit}
        />
      </Modal>
    </CreateCollectionModalContext.Provider>
  )
}
