import { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import { useAppSelector } from 'store/hooks'
import ActionButton from 'common/components/buttons/ActionButton'
import { useAreCollectionsLoaded } from 'modules/collections/services/collections'
import useOpenCreateCollectionModal from 'modules/collections/hooks/useOpenCreateCollectionModal'
import { COLLECTION_PANE } from 'modules/collections/store'
import { EditCollectionContext } from 'modules/collections/CollectionEditContext'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'
import CollectionListPane from '../components/CollectionListPane'
import CollectionDetailsPane from '../components/CollectionDetailsPane'
import CollectionEditModal from '../components/CollectionEditModal'
import CollectionCarePane from '../components/CollectionCarePane'

type Props<TItem extends CollectionItem> = {
  config: CollectionConfig<TItem>
}

/**
 * Collections screen of a type (playlists, album or artist collections): list of collections and
 * details of the selected one, or an invitation to create one if there is none yet.
 */
export default function CollectionSection<TItem extends CollectionItem>({
  config,
}: Props<TItem>) {
  const { t } = useTranslation()
  const [editModalIsOpen, setEditModalIsOpen] = useState(false)
  const openCreateCollectionModal = useOpenCreateCollectionModal()
  const createCollection = config.useCreateCollection()

  const collections = config.useGetCollections()
  const areCollectionsLoaded = useAreCollectionsLoaded()
  const isEmpty = areCollectionsLoaded && collections.length === 0

  const currentPane = useAppSelector(
    (state) => state.collections.selection[config.type].currentPane
  )

  const listPane = useRef<HTMLDivElement>(null)
  const detailsPane = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Give focus to the collection list pane, also when it replaces the empty state.
    // @ts-ignore
    listPane.current?.children[0].focus()
  }, [isEmpty])

  const handleSwitchPaneList = (e: KeyboardEvent) => {
    if (e.code === 'ArrowRight') {
      // @ts-ignore
      detailsPane.current?.children[0].focus()
    }
  }

  const handleSwitchPaneDetails = (e: KeyboardEvent) => {
    if (e.code === 'ArrowLeft') {
      // @ts-ignore
      listPane.current?.children[0].focus()
    }
  }

  const handleNewCollection = () => {
    openCreateCollectionModal({
      type: config.type,
      onCreate: (title) => createCollection({ title, ids: [] }),
    })
  }

  const handleEditCollection = () => setEditModalIsOpen(true)

  return (
    <EditCollectionContext.Provider value={handleEditCollection}>
      {isEmpty ? (
        <EmptyState>
          <p>{t(`${config.i18nPrefix}.empty`)}</p>
          <ActionButton raised onClick={handleNewCollection}>
            {t('common.add')}
          </ActionButton>
        </EmptyState>
      ) : (
        <Container>
          <CollectionListPane
            config={config}
            ref={listPane}
            openCollectionModal={handleNewCollection}
            switchPaneHandler={handleSwitchPaneList}
          />
          {currentPane === COLLECTION_PANE.detail && (
            <CollectionDetailsPane
              config={config}
              ref={detailsPane}
              switchPaneHandler={handleSwitchPaneDetails}
            />
          )}
          {currentPane === COLLECTION_PANE.fix && (
            <CollectionCarePane config={config} />
          )}
        </Container>
      )}
      <CollectionEditModal
        config={config}
        isOpen={editModalIsOpen}
        onClose={() => setEditModalIsOpen(false)}
      />
    </EditCollectionContext.Provider>
  )
}

const Container = styled.div`
  display: grid;
  grid-template-columns: 34% 66%;
  width: 100%;
  height: 100%;
`
const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  width: 100%;
  height: 100%;
  color: ${(props) => props.theme.colors.textSecondary};
`
