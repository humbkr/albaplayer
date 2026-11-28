import type { Ref } from 'react'
import { useMemo, useState } from 'react'
import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import type React from 'react'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import VirtualList from 'common/components/virtualLists/VirtualList'
import VirtualListItem from 'common/components/virtualLists/VirtualListItem'
import KeyboardNavPlayModal from 'common/components/KeyboardNavPlayModal'
import CollectionListHeader from 'modules/collections/components/CollectionListHeader'
import { selectCollection } from 'modules/collections/store'
import { COLLECTION_SORT } from 'modules/collections/utils/constants'
import {
  selectUserConfig,
  updateCollectionsConfig,
} from 'modules/settings/userConfig'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'
import CollectionTeaser from './CollectionTeaser'
import { CollectionContextMenu } from './CollectionMenus'

type Props<TItem extends CollectionItem> = {
  config: CollectionConfig<TItem>
  switchPaneHandler: (e: KeyboardEvent) => void
  openCollectionModal: () => void
  ref?: Ref<HTMLDivElement>
}

function CollectionListPane<TItem extends CollectionItem>({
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
        item: Collection<TItem>
        index: number
        onContextMenu: (itemId: string, index: number) => void
      }) {
        return (
          <CollectionTeaser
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
      dispatch(selectCollection({ type: config.type, collectionId }))
    }
  }

  const sortBy = useAppSelector(
    (state) => selectUserConfig(state).collections[config.sortConfigKey]
  )
  const sortOptions = Object.values(COLLECTION_SORT).map((value) => ({
    value,
    label: t(`collections.sort.${value}`),
  }))

  const onSortChange = (event: React.MouseEvent<HTMLSelectElement>) => {
    dispatch(
      updateCollectionsConfig({
        [config.sortConfigKey]: event.currentTarget.value as COLLECTION_SORT,
      })
    )
  }

  const currentIndex = collections.findIndex(
    (item) => item.id === currentCollection?.id
  )
  const currentPosition = currentIndex === -1 ? 0 : currentIndex

  return (
    <Wrapper data-testid={`${config.type}-collection-list`}>
      <List>
        <CollectionListHeader
          onAddClick={openCollectionModal}
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={onSortChange}
          sortSelectId={`${config.type}-collections-sort`}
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
      <CollectionContextMenu config={config} />
    </Wrapper>
  )
}

export default CollectionListPane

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
