import type { Ref } from 'react'
import { useMemo, useState } from 'react'
import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import { useAppDispatch } from 'store/hooks'
import VirtualList from 'common/components/virtualLists/VirtualList'
import VirtualListItem from 'common/components/virtualLists/VirtualListItem'
import KeyboardNavPlayModal from 'common/components/KeyboardNavPlayModal'
import CollectionListHeader from 'modules/collections/components/CollectionListHeader'
import { libraryCollectionSelectCollection } from 'modules/collections/store'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import LibraryCollectionTeaser from './LibraryCollectionTeaser'
import { LibraryCollectionContextMenu } from './LibraryCollectionMenus'

type Props<TItem extends LibraryCollectionItem> = {
  config: LibraryCollectionConfig<TItem>
  switchPaneHandler: (e: KeyboardEvent) => void
  openCollectionModal: () => void
  ref?: Ref<HTMLDivElement>
}

function LibraryCollectionListPane<TItem extends LibraryCollectionItem>({
  config,
  switchPaneHandler,
  openCollectionModal,
  ref,
}: Props<TItem>) {
  const { t } = useTranslation()
  const [modalPlayerIsOpen, setModalPlayerIsOpen] = useState(false)

  const collections = config.useGetCollections()
  const currentCollection = config.useGetCurrentCollection()
  const playCollection = config.usePlayCollection()
  const addCollectionToQueue = config.useAddCollectionToQueue()

  const dispatch = useAppDispatch()

  // VirtualList only passes the item display props, bind the configuration here.
  const Teaser = useMemo(
    () =>
      function ({
        item,
        index,
        onContextMenu,
      }: {
        item: LibraryCollection<TItem>
        index: number
        onContextMenu: (itemId: string, index: number) => void
      }) {
        return (
          <LibraryCollectionTeaser
            config={config}
            item={item}
            index={index}
            onContextMenu={onContextMenu}
          />
        )
      },
    [config]
  )

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Enter') {
      setModalPlayerIsOpen(true)
    } else {
      switchPaneHandler(e)
    }
  }

  const currentCollectionHasItems = (currentCollection?.items.length ?? 0) > 0

  const handlePlayNow = (collectionId: string) => {
    if (currentCollectionHasItems) {
      playCollection(collectionId)
    }
  }
  const handleAddToQueue = (collectionId: string) => {
    if (currentCollectionHasItems) {
      addCollectionToQueue(collectionId)
    }
  }

  const onItemClick = (collectionId: string) => {
    if (collectionId) {
      dispatch(
        libraryCollectionSelectCollection({ type: config.type, collectionId })
      )
    }
  }

  const currentIndex = collections.findIndex(
    (item) => item.id === currentCollection?.id
  )
  const currentPosition = currentIndex === -1 ? 0 : currentIndex

  return (
    <Wrapper>
      <List>
        <CollectionListHeader
          title={t(`${config.i18nPrefix}.title`)}
          onAddClick={openCollectionModal}
        />
        <VirtualList
          ref={ref ?? null}
          items={collections}
          itemDisplay={Teaser}
          currentPosition={currentPosition}
          onItemClick={onItemClick}
          onKeyDown={onKeyDown}
        />
        <KeyboardNavPlayModal
          id={`${config.type}-collections-nav-modal`}
          isOpen={modalPlayerIsOpen}
          onClose={() => setModalPlayerIsOpen(false)}
          itemId={currentCollection?.id ?? ''}
          handlePlayNow={handlePlayNow}
          handleAddToQueue={handleAddToQueue}
        />
      </List>
      <LibraryCollectionContextMenu config={config} />
    </Wrapper>
  )
}

export default LibraryCollectionListPane

const Wrapper = styled.div`
  vertical-align: top;
  overflow: hidden;
  height: 100%;
  border-right: 1px solid ${(props) => props.theme.colors.separator};

  &:focus-within {
    // Can't find a way to manage that directly in the
    // VirtualListItem component.
    ${VirtualListItem}.selected {
      ${(props) =>
        `background-color: ${props.theme.colors.elementHighlightFocus}`};
      ${(props) =>
        `color: ${props.theme.colors.elementHighlightFocusTextColor}`};
    }
    ${VirtualListItem} .selected {
      ${(props) =>
        `color: ${props.theme.colors.elementHighlightFocusTextColor}`};
    }
  }
`
const List = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
`
