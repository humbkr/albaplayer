import type React from 'react'
import { useState } from 'react'
import styled from 'styled-components'
import { contextMenu } from 'react-contexify'
import { useTranslation } from 'react-i18next'
import ActionsMenu from 'common/components/ActionsMenu'
import useLongPress from 'common/hooks/useLongPress'
import useDoubleClick from 'common/hooks/useDoubleClick'
import { notify } from 'common/utils/notifications'
import { useAppSelector } from 'store/hooks'
import useCollectionContextualActions from 'modules/collections/hooks/useCollectionContextualActions'
import { selectUserConfig } from 'modules/settings/userConfig'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'
import { getCollectionMenuId } from 'modules/collections/utils/collectionConfigs'

type Props<TItem extends CollectionItem> = {
  config: CollectionConfig<TItem>
  item: Collection<TItem>
  index: number
  onContextMenu: (itemId: string, index: number) => void
}

function CollectionTeaser<TItem extends CollectionItem>({
  config,
  item,
  index,
  onContextMenu,
}: Props<TItem>) {
  const { t } = useTranslation()
  const { onClickBehavior } = useAppSelector(
    (state) => selectUserConfig(state).browser
  )
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false)
  const actionItems = useCollectionContextualActions(config)
  const handlers = useLongPress(() => {
    setIsActionsMenuOpen(true)
  })

  const playCollection = config.usePlayCollection()
  const addCollectionToQueue = config.useAddCollectionToQueue()

  const onDoubleClick = () => {
    switch (onClickBehavior) {
      case 'play':
        playCollection(item.id)
        break
      case 'add':
        addCollectionToQueue(item.id)
        notify(
          t('notifications.addedToQueue', { itemName: item.title }),
          'info'
        )
        break
      default:
        break
    }
  }

  const doubleClickHandlers = useDoubleClick(onDoubleClick)

  const onRightClick = (e: React.MouseEvent) => {
    e.preventDefault()
    onContextMenu(item.id, index)
    contextMenu.show({
      id: getCollectionMenuId(config.type, 'collection'),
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
      <div>{item.title}</div>
      <ActionsMenu
        isOpen={isActionsMenuOpen}
        onClose={() => setIsActionsMenuOpen(false)}
        items={actionItems}
        data={item}
      />
    </Wrapper>
  )
}

export default CollectionTeaser

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  height: ${(props) => props.theme.layout.itemHeight};
  padding-left: 15px;
  cursor: pointer;
  color: ${(props) => props.theme.colors.textPrimary};
`
