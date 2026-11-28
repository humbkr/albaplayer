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
import { notify } from 'common/utils/notifications'
import { useAppSelector } from 'store/hooks'
import useCollectionItemContextualActions from 'modules/collections/hooks/useCollectionItemContextualActions'
import { selectUserConfig } from 'modules/settings/userConfig'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import { getLibraryCollectionMenuId } from 'modules/collections/utils/libraryCollectionConfigs'

type Props<TItem extends LibraryCollectionItem> = {
  config: LibraryCollectionConfig<TItem>
  item: TItem
  selected?: boolean
  handleRemoveItem: (position: number) => void
  onContextMenu: () => void
  dragHandleProps?: DraggableProvidedDragHandleProps | null
}

function LibraryCollectionItemComponent<TItem extends LibraryCollectionItem>({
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
  const selectedClassName = selected ? 'selected' : ''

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

  const onRightClick = (e: React.MouseEvent) => {
    e.preventDefault()
    onContextMenu()
    contextMenu.show({
      id: getLibraryCollectionMenuId(config.type, 'item'),
      event: e,
      props: {
        data: item,
      },
    })
  }

  return (
    <Wrapper
      onContextMenu={onRightClick}
      onDoubleClick={onDoubleClick}
      {...handlers()}
    >
      <DragHandle className={selectedClassName} {...dragHandleProps}>
        <Icon size={20}>drag_indicator</Icon>
      </DragHandle>
      <Position className={selectedClassName}>{item.position}</Position>
      <div>
        <div>{title}</div>
        {subtitle && (
          <Subtitle className={selectedClassName}>{subtitle}</Subtitle>
        )}
      </div>
      <Actions className={selectedClassName}>
        <ActionButtonIcon
          icon="delete"
          onClick={() => handleRemoveItem(item.position)}
        />
      </Actions>
      <ActionsMenu
        isOpen={isActionsMenuOpen}
        onClose={() => setIsActionsMenuOpen(false)}
        items={actionItems}
        data={item}
      />
    </Wrapper>
  )
}

export default LibraryCollectionItemComponent

const Actions = styled.div`
  visibility: hidden;
  justify-self: end;
  color: ${(props) => props.theme.colors.textSecondary};
  padding-right: 6px;

  &.selected button:hover {
    color: ${(props) => props.theme.colors.textPrimary};
  }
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
const Wrapper = styled.div`
  display: grid;
  grid-template-columns: 28px 50px auto minmax(44px, max-content);
  height: ${(props) => props.theme.layout.itemHeight};
  color: ${(props) => props.theme.colors.textPrimary};
  cursor: pointer;

  > * {
    align-self: center;
  }

  &:hover ${Actions} {
    visibility: visible;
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
