import Modal from 'common/components/layout/Modal'
import { useTranslation } from 'react-i18next'
import { useRef } from 'react'
import type { CollectionEditFormData } from 'modules/collections/components/CollectionEditForm'
import CollectionEditForm from 'modules/collections/components/CollectionEditForm'
import {
  useCreatePlaylist,
  useGetCurrentPlaylist,
  useUpdatePlaylistInfo,
} from 'modules/collections/services/services'
import { useAppDispatch } from 'store/hooks'
import { playlistSelectPlaylist } from 'modules/collections/store'

type Props = {
  addMode: boolean
  isOpen: boolean
  onClose: () => void
}

function PlaylistEditModal({ addMode, isOpen, onClose }: Props) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const createPlaylist = useCreatePlaylist()
  const updateInfo = useUpdatePlaylistInfo()

  const playlist = useGetCurrentPlaylist()

  const formRef = useRef<HTMLFormElement | null>(null)

  const onValidate = () => {
    formRef.current?.dispatchEvent(
      new Event('submit', { cancelable: true, bubbles: true })
    )
  }

  const onSubmit = async (data: CollectionEditFormData) => {
    if (!addMode && playlist) {
      updateInfo({
        ...playlist,
        title: data.title,
      })
    } else {
      const created = await createPlaylist({ title: data.title, tracks: [] })
      if (created?.id) {
        dispatch(playlistSelectPlaylist(created.id))
      }
    }

    onClose()
  }

  const isEditMode = !addMode && !!playlist
  const title = isEditMode
    ? t('collections.playlists.actions.editPlaylist')
    : t('collections.playlists.actions.createANewPlaylist')
  const actionLabel = isEditMode ? t('common.edit') : t('common.create')

  return (
    <Modal
      id="playlist-edit-modal"
      isOpen={isOpen}
      onClose={onClose}
      onValidate={onValidate}
      title={title}
      cancelActionLabel={t('collections.playlists.actions.cancel')}
      mainActionLabel={actionLabel}
    >
      <CollectionEditForm
        formRef={formRef}
        collection={addMode ? undefined : playlist}
        onSubmit={onSubmit}
      />
    </Modal>
  )
}

export default PlaylistEditModal
