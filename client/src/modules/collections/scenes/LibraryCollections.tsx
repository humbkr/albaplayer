import { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { useAppSelector } from 'store/hooks'
import { COLLECTION_PANE } from 'modules/collections/store'
import { EditCollectionContext } from 'modules/collections/CollectionEditContext'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import LibraryCollectionListPane from '../components/libraryCollections/LibraryCollectionListPane'
import LibraryCollectionDetailsPane from '../components/libraryCollections/LibraryCollectionDetailsPane'
import LibraryCollectionEditModal from '../components/libraryCollections/LibraryCollectionEditModal'
import LibraryCollectionCarePane from '../components/libraryCollections/LibraryCollectionCarePane'

type Props<TItem extends LibraryCollectionItem> = {
  config: LibraryCollectionConfig<TItem>
}

/**
 * Album or artist collections screen: list of collections and details of the selected one.
 */
export default function LibraryCollections<
  TItem extends LibraryCollectionItem,
>({ config }: Props<TItem>) {
  const [modalIsOpen, setModalIsOpen] = useState(false)
  const [addNewCollection, setAddNewCollection] = useState(false)

  const currentPane = useAppSelector(
    (state) => state.playlist.libraryCollections[config.type].currentPane
  )

  const listPane = useRef<HTMLDivElement>(null)
  const detailsPane = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Give focus to the collection list pane.
    // @ts-ignore
    listPane.current?.children[0].focus()
  }, [])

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
    setAddNewCollection(true)
    setModalIsOpen(true)
  }

  const handleEditCollection = () => {
    setAddNewCollection(false)
    setModalIsOpen(true)
  }

  const handleOnModalClose = () => {
    setAddNewCollection(false)
    setModalIsOpen(false)
  }

  return (
    <Container>
      <EditCollectionContext.Provider value={handleEditCollection}>
        <LibraryCollectionListPane
          config={config}
          ref={listPane}
          openCollectionModal={handleNewCollection}
          switchPaneHandler={handleSwitchPaneList}
        />
        {currentPane === COLLECTION_PANE.detail && (
          <LibraryCollectionDetailsPane
            config={config}
            ref={detailsPane}
            switchPaneHandler={handleSwitchPaneDetails}
          />
        )}
        {currentPane === COLLECTION_PANE.fix && (
          <LibraryCollectionCarePane config={config} />
        )}
        <LibraryCollectionEditModal
          config={config}
          addMode={addNewCollection}
          isOpen={modalIsOpen}
          onClose={handleOnModalClose}
        />
      </EditCollectionContext.Provider>
    </Container>
  )
}

const Container = styled.div`
  display: grid;
  grid-template-columns: 34% 66%;
  width: 100%;
  height: 100%;
`
