import type { Ref } from 'react'
import type React from 'react'
import { useCallback, useState } from 'react'
import styled from 'styled-components'
import { contextMenu } from 'react-contexify'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'
import VirtualListItem from 'common/components/virtualLists/VirtualListItem'
import KeyboardNavPlayModal from 'common/components/KeyboardNavPlayModal'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import CollectionItemList from 'modules/collections/components/CollectionItemList'
import {
  libraryCollectionSelectCollection,
  libraryCollectionSelectItem,
} from 'modules/collections/store'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import { getLibraryCollectionMenuId } from 'modules/collections/utils/libraryCollectionConfigs'
import {
  LibraryCollectionActionsMoreContextMenu,
  LibraryCollectionItemContextMenu,
} from './LibraryCollectionMenus'
import LibraryCollectionItemComponent from './LibraryCollectionItemComponent'

type Props<TItem extends LibraryCollectionItem> = {
  config: LibraryCollectionConfig<TItem>
  switchPaneHandler: (e: KeyboardEvent) => void
  ref?: Ref<HTMLDivElement>
}

function LibraryCollectionDetailsPane<TItem extends LibraryCollectionItem>({
  config,
  switchPaneHandler,
  ref,
}: Props<TItem>) {
  const { t } = useTranslation()
  const [modalIsOpen, setModalIsOpen] = useState(false)

  const collection = config.useGetCurrentCollection()
  const removeFromCollection = config.useRemoveFromCollection()
  const updateCollectionItems = config.useUpdateCollectionItems()
  const playCollection = config.usePlayCollection()
  const addCollectionToQueue = config.useAddCollectionToQueue()
  const playItem = config.usePlayItem()
  const addItemToQueue = config.useAddItemToQueue()

  const { currentCollection: selectedCollectionId, currentItem } =
    useAppSelector((state) => state.playlist.libraryCollections[config.type])
  // The item selection belongs to the selected collection, which differs from the displayed one
  // when it has been deleted or is awaiting the collections refetch.
  const selectedItem =
    collection?.id === selectedCollectionId ? currentItem : undefined
  // Default to the first item so keyboard navigation works before any click.
  const currentPosition = selectedItem?.position ?? 0
  const currentItemId =
    selectedItem?.id ??
    (collection?.items[0] ? config.getItemEntityId(collection.items[0]) : '')

  const dispatch = useAppDispatch()

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Enter') {
      setModalIsOpen(true)
    } else {
      switchPaneHandler(e)
    }
  }

  const handleSelectItem = (itemId: string, position: number) => {
    // We have to explicitly give the focus on click, probably because of the drag'n'drop lib.
    // @ts-ignore
    ref?.current?.children[0].focus()
    if (collection && collection.id !== selectedCollectionId) {
      // Adopt the displayed fallback collection so the item selection belongs to it.
      dispatch(
        libraryCollectionSelectCollection({
          type: config.type,
          collectionId: collection.id,
        })
      )
    }
    dispatch(
      libraryCollectionSelectItem({ type: config.type, itemId, position })
    )
  }

  const handleRemoveItem = (position: number) => {
    if (collection) {
      removeFromCollection([position], collection.id)
    }
  }

  const handleCollectionPlayNow = () => {
    if (collection && collection.items.length > 0) {
      playCollection(collection.id)
    }
  }
  const handleCollectionAddToQueue = () => {
    if (collection && collection.items.length > 0) {
      addCollectionToQueue(collection.id)
    }
  }

  const handleCollectionActionsMore = (e: React.MouseEvent) => {
    e.preventDefault()
    contextMenu.show({
      id: getLibraryCollectionMenuId(config.type, 'collectionActionsMore'),
      event: e,
      props: {
        data: collection,
      },
    })
  }

  const getItemId = useCallback(
    (item: TItem) => config.getItemEntityId(item),
    [config]
  )

  // If no collection is selected, display nothing.
  if (!collection) {
    return null
  }

  const collectionDate = dayjs.unix(collection.dateCreated).format('YYYY-MM-DD')

  return (
    <Wrapper>
      <List>
        <Header>
          <Info>
            <Title>{collection.title}</Title>
            <Subtitle>
              {collectionDate} -{' '}
              {t(`${config.i18nPrefix}.itemsCount`, {
                count: collection.items.length,
              })}
            </Subtitle>
          </Info>
          <Actions>
            <CollectionActionButton
              icon="play_arrow"
              size={30}
              onClick={handleCollectionPlayNow}
            />
            <CollectionActionButton
              icon="playlist_add"
              size={30}
              onClick={handleCollectionAddToQueue}
            />
            <CollectionActionButton
              icon="more_horiz"
              size={25}
              onClick={handleCollectionActionsMore}
            />
          </Actions>
          <LibraryCollectionActionsMoreContextMenu config={config} />
        </Header>
        <CollectionItemList
          collectionId={collection.id}
          items={collection.items}
          getItemId={getItemId}
          renderItem={({ item, selected, dragHandleProps, onContextMenu }) => (
            <LibraryCollectionItemComponent
              config={config}
              item={item}
              selected={selected}
              onContextMenu={onContextMenu}
              handleRemoveItem={handleRemoveItem}
              dragHandleProps={dragHandleProps}
            />
          )}
          currentPosition={currentPosition}
          onItemClick={handleSelectItem}
          onItemsUpdate={(collectionId, newItems) =>
            updateCollectionItems(newItems, collectionId)
          }
          onKeyDown={onKeyDown}
          ref={ref}
        />
        <KeyboardNavPlayModal
          id={`${config.type}-collection-items-nav-modal`}
          isOpen={modalIsOpen}
          onClose={() => setModalIsOpen(false)}
          itemId={currentItemId}
          handlePlayNow={playItem}
          handleAddToQueue={addItemToQueue}
        />
      </List>
      <LibraryCollectionItemContextMenu config={config} />
    </Wrapper>
  )
}

export default LibraryCollectionDetailsPane

const Wrapper = styled.div`
  vertical-align: top;
  overflow: hidden;
  height: 100%;

  &:focus-within {
    // Can't find a way to manage that directly in the
    // VirtualListItem component.

    ${VirtualListItem}.selected {
      ${(props) =>
        `background-color: ${props.theme.colors.elementHighlightFocus}`};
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
const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: ${(props) => props.theme.layout.itemHeight};
  border-bottom: 1px solid ${(props) => props.theme.colors.separator};
`
const Actions = styled.div`
  display: inline-block;
`
const CollectionActionButton = styled(ActionButtonIcon)`
  color: ${(props) => props.theme.buttons.backgroundColor};

  &:hover {
    color: ${(props) => props.theme.buttons.backgroundColorHover};
  }
`
const Info = styled.div`
  display: inline-block;
  padding-left: 15px;
`
const Title = styled.h1`
  font-size: 1.3em;
`
const Subtitle = styled.p`
  font-size: 0.8em;
  margin-top: 2px;
  font-weight: normal;
  color: ${(props) => props.theme.colors.textSecondary};
`
