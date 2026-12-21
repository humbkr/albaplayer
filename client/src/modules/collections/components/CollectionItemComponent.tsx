import type React from 'react'
import { useState } from 'react'
import styled from 'styled-components'
import { contextMenu } from 'react-contexify'
import { useTranslation } from 'react-i18next'
import type { DraggableProvidedDragHandleProps } from '@hello-pangea/dnd'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'
import ActionsMenu from 'common/components/ActionsMenu'
import Icon from 'common/components/Icon'
import useLongPress from 'common/hooks/useLongPress'
import useDoubleClick from 'common/hooks/useDoubleClick'
import { notify } from 'common/utils/notifications'
import { formatDuration } from 'common/utils/utils'
import { useAppSelector } from 'store/hooks'
import useCollectionItemContextualActions from 'modules/collections/hooks/useCollectionItemContextualActions'
import { selectUserConfig } from 'modules/settings/userConfig'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'
import { getCollectionMenuId } from 'modules/collections/utils/collectionConfigs'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import AnimatedEQ from 'common/components/AnimatedEQ'
import useIsTrackPlaying from 'modules/player/hooks/useIsTrackPlaying'

type Props<TItem extends CollectionItem> = {
  config: CollectionConfig<TItem>
  item: TItem
  selected?: boolean
  handleRemoveItem: (position: number) => void
  onContextMenu: () => void
  dragHandleProps?: DraggableProvidedDragHandleProps | null
}

function CollectionItemComponent<TItem extends CollectionItem>({
  config,
  item,
  selected = false,
  handleRemoveItem,
  onContextMenu,
  dragHandleProps,
}: Props<TItem>) {
  const { t } = useTranslation()
  const { onClickBehavior } = useAppSelector(
    (state) => selectUserConfig(state).browser
  )
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false)
  const actionItems = useCollectionItemContextualActions(config)
  const handlers = useLongPress(() => {
    setIsActionsMenuOpen(true)
  })

  const playItem = config.usePlayItem()
  const addItemToQueue = config.useAddItemToQueue()

  const title = config.getItemTitle(item)
  const subtitle = config.getItemSubtitle(item)
  const duration = config.getItemDuration?.(item)
  const selectedClassName = selected ? 'selected' : ''
  const isPlaying = useIsTrackPlaying(
    config.type === COLLECTION_TYPE.tracks
      ? config.getItemEntityId(item)
      : undefined
  )

  const onDoubleClick = () => {
    switch (onClickBehavior) {
      case 'play':
        playItem(config.getItemEntityId(item))
        break
      case 'add':
        addItemToQueue(config.getItemEntityId(item))
        notify(t('notifications.addedToQueue', { itemName: title }), 'info')
        break
      default:
        break
    }
  }

  const doubleClickHandlers = useDoubleClick(onDoubleClick)

  const onRightClick = (e: React.MouseEvent) => {
    e.preventDefault()
    onContextMenu()
    contextMenu.show({
      id: getCollectionMenuId(config.type, 'item'),
      event: e,
      props: {
        data: item,
      },
    })
  }

  return (
    <Wrapper
      onContextMenu={onRightClick}
      {...doubleClickHandlers}
      {...handlers()}
    >
      <DragHandle className={selectedClassName} {...dragHandleProps}>
        <Icon size={20}>drag_indicator</Icon>
      </DragHandle>
      <Position className={selectedClassName}>
        {isPlaying && (
          <PlayingIcon>
            <AnimatedEQ />
          </PlayingIcon>
        )}
        <ItemPosition isPlaying={isPlaying}>{item.position}</ItemPosition>
      </Position>
      <div>
        <div>{title}</div>
        {subtitle && (
          <Subtitle className={selectedClassName}>{subtitle}</Subtitle>
        )}
      </div>
      <LastColumn>
        {!!duration && (
          <Duration className={selectedClassName}>
            {formatDuration(duration)}
          </Duration>
        )}
        <Actions className={selectedClassName}>
          <ActionButtonIcon
            icon="delete"
            onClick={() => handleRemoveItem(item.position)}
          />
        </Actions>
      </LastColumn>
      <ActionsMenu
        isOpen={isActionsMenuOpen}
        onClose={() => setIsActionsMenuOpen(false)}
        items={actionItems}
        data={item}
      />
    </Wrapper>
  )
}

export default CollectionItemComponent

const Actions = styled.div`
  display: none;
  color: ${(props) => props.theme.colors.textSecondary};
  padding-right: 6px;

  &.selected button:hover {
    color: ${(props) => props.theme.colors.textPrimary};
  }
`
const Duration = styled.div`
  font-size: 0.8em;
  color: ${(props) => props.theme.colors.textSecondary};
  padding-right: 15px;
`
const LastColumn = styled.div`
  justify-self: end;
`
const DragHandle = styled.div`
  display: flex;
  align-items: center;
  padding-left: 10px;
  cursor: grab;
  color: ${(props) => props.theme.colors.textSecondary};
  touch-action: none;

  &.selected {
    color: ${(props) => props.theme.colors.textPrimary};
  }

  &:active {
    cursor: grabbing;
  }
`
// While playing, the position replaces the animated icon on hover only.
const ItemPosition = styled.span<{ isPlaying: boolean }>`
  ${(props) => (props.isPlaying ? 'display: none;' : '')}
`
const PlayingIcon = styled.div``
const Wrapper = styled.div`
  display: grid;
  grid-template-columns: 28px 50px auto minmax(44px, max-content);
  height: ${(props) => props.theme.layout.itemHeight};
  color: ${(props) => props.theme.colors.textPrimary};
  cursor: pointer;

  > * {
    align-self: center;
  }

  // On hover, the actions replace the duration and the position replaces the
  // playing icon.
  &:hover {
    ${Duration}, ${PlayingIcon} {
      display: none;
    }

    ${ItemPosition} {
      display: inline;
    }

    ${Actions} {
      display: block;
    }
  }
`
const Position = styled.div`
  justify-self: center;
  color: ${(props) => props.theme.colors.textSecondary};
`
const Subtitle = styled.div`
  font-size: 0.8em;
  color: ${(props) => props.theme.colors.textSecondary};
`
