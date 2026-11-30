import type { ReactNode, Ref } from 'react'
import React, { useEffect } from 'react'
import styled, { useTheme } from 'styled-components'
import type { VirtuosoHandle } from 'react-virtuoso'
import { Virtuoso } from 'react-virtuoso'
import VirtualListItem from 'common/components/virtualLists/VirtualListItem'
import type {
  DraggableProvided,
  DraggableProvidedDragHandleProps,
  DropResult,
} from '@hello-pangea/dnd'
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd'
import { arrayMoveImmutable } from 'common/utils/utils'

export type CollectionItemRenderProps<TItem> = {
  item: TItem
  index: number
  selected: boolean
  dragHandleProps?: DraggableProvidedDragHandleProps | null
  // Selects the item, to call on context click.
  onContextMenu: () => void
}

type ItemProps<TItem> = {
  provided: DraggableProvided
  item: TItem
  index: number
  isDragging: boolean
}

type Props<TItem> = {
  collectionId: string
  items: TItem[]
  getItemId: (item: TItem) => string
  renderItem: (props: CollectionItemRenderProps<TItem>) => ReactNode
  currentPosition: number
  onItemClick: (itemId: string, index: number) => void
  onKeyDown: (e: KeyboardEvent) => void
  onItemsUpdate: (collectionId: string, newItems: TItem[]) => void
  ref?: Ref<HTMLDivElement>
}

/**
 * Virtual list of collection items that can be reordered by drag and drop.
 */
function CollectionItemList<TItem>({
  collectionId,
  items,
  getItemId,
  renderItem,
  currentPosition,
  onItemClick,
  onKeyDown,
  onItemsUpdate,
  ref: forwardedRef,
}: Props<TItem>) {
  const theme = useTheme()

  useEffect(() => {
    // Virtuoso's resize observer can throw this error,
    // which is caught by DnD and aborts dragging.
    window.addEventListener('error', (e) => {
      if (
        e.message ===
          'ResizeObserver loop completed with undelivered notifications.' ||
        e.message === 'ResizeObserver loop limit exceeded'
      ) {
        e.stopImmediatePropagation()
      }
    })

    // TODO: remove event listener at unmount.
  }, [])

  const onDragEnd = React.useCallback(
    (result: DropResult) => {
      if (
        !result.destination ||
        result.source.index === result.destination.index
      ) {
        return
      }

      const oldIndex = result.source.index
      const newIndex = result.destination.index

      onItemsUpdate(collectionId, arrayMoveImmutable(items, oldIndex, newIndex))
      onItemClick(getItemId(items[oldIndex]), newIndex)
    },
    [items, getItemId, onItemClick, onItemsUpdate, collectionId]
  )

  const ref = React.useRef<VirtuosoHandle | null>(null)

  // A render function rather than a component: a component recreated when the selection changes
  // would remount the row between the two clicks of a double click, which then never fires.
  const renderDraggableItem = ({
    provided,
    item,
    index,
    isDragging,
  }: ItemProps<TItem>) => {
    const selected = index === currentPosition
    const itemId = getItemId(item)

    return (
      <div
        {...provided.draggableProps}
        ref={provided.innerRef}
        style={{ ...provided.draggableProps.style }}
      >
        <DraggableItem isDragging={isDragging}>
          <VirtualListItem
            className={selected ? 'selected' : ''}
            selected={selected}
            border
            key={itemId}
            onClick={() => onItemClick(itemId, index)}
          >
            {renderItem({
              item,
              index,
              selected,
              dragHandleProps: provided.dragHandleProps,
              onContextMenu: () => onItemClick(itemId, index),
            })}
          </VirtualListItem>
        </DraggableItem>
      </div>
    )
  }

  const HeightPreservingItem = React.useMemo(
    () =>
      // @ts-ignore
      function ({ children, ...props }) {
        return (
          <div {...props} style={{ height: theme.layout.itemHeight }}>
            {children}
          </div>
        )
      },
    [theme.layout.itemHeight]
  )

  const keyDownCallback = React.useCallback(
    (e: KeyboardEvent) => {
      let nextIndex = -1

      if (e.code === 'ArrowUp') {
        nextIndex = Math.max(0, currentPosition - 1)
      } else if (e.code === 'ArrowDown') {
        nextIndex = Math.min(items.length - 1, currentPosition + 1)
      } else {
        // Pass the event to the parent and abort.
        onKeyDown(e)
        return
      }

      if (nextIndex !== -1 && ref.current) {
        ref.current.scrollIntoView({
          index: nextIndex,
          behavior: 'auto',
          done: () => {
            onItemClick(getItemId(items[nextIndex]), nextIndex)
          },
        })
        e.preventDefault()
      }
    },
    [currentPosition, getItemId, items, onItemClick, onKeyDown]
  )

  return (
    <Wrapper
      ref={forwardedRef}
      // Important: drag and drop won't work without this.
      style={{ overflow: 'auto' }}
      // @ts-ignore
      onKeyDown={keyDownCallback}
    >
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable
          droppableId="droppable"
          mode="virtual"
          renderClone={(provided, snapshot, rubric) =>
            renderDraggableItem({
              provided,
              isDragging: snapshot.isDragging,
              item: items[rubric.source.index],
              index: rubric.source.index,
            })
          }
        >
          {(provided) => (
            <Virtuoso
              ref={ref}
              // @ts-ignore
              scrollerRef={provided.innerRef}
              style={{ width: '100%' }}
              fixedItemHeight={parseInt(theme.layout.itemHeight, 10)}
              data={items}
              components={{
                // @ts-ignore
                Item: HeightPreservingItem,
              }}
              itemContent={(index, item) => (
                <Draggable
                  // A collection can contain the same entity several times (playlists).
                  draggableId={`${getItemId(item)}-${index}`}
                  index={index}
                  key={`${getItemId(item)}-${index}`}
                >
                  {(provided) =>
                    renderDraggableItem({
                      provided,
                      item,
                      isDragging: false,
                      index,
                    })
                  }
                </Draggable>
              )}
            />
          )}
        </Droppable>
      </DragDropContext>
    </Wrapper>
  )
}

export default CollectionItemList

const Wrapper = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
`
const DraggableItem = styled.div<{ isDragging: boolean }>`
  ${(props) =>
    props.isDragging
      ? `background-color: ${props.theme.colors.elementHighlight}`
      : ''};
`
