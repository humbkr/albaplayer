import type React from 'react'
import styled from 'styled-components'
import { contextMenu } from 'react-contexify'
import { useAppSelector } from 'store/hooks'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'
import QueueActionsMoreContextMenu from './QueueActionsMoreContextMenu'

function NowPlayingQueueActions() {
  const { items } = useAppSelector((state) => state.queue)

  const handleQueueActionsMore = (e: React.MouseEvent) => {
    e.preventDefault()
    contextMenu.show({
      id: 'queue-actions-more-menu',
      event: e,
      props: {
        items,
      },
    })
  }

  return (
    <QueueActionsWrapper>
      <QueueActionButton
        icon="more_horiz"
        size={25}
        onClick={handleQueueActionsMore}
        testId="queue-actions-more"
      />
      <QueueActionsMoreContextMenu />
    </QueueActionsWrapper>
  )
}

export default NowPlayingQueueActions

const QueueActionsWrapper = styled.div`
  display: flex;
  align-items: center;
`
const QueueActionButton = styled(ActionButtonIcon)`
  margin-left: 10px;
  padding: 0;
  color: ${(props) => props.theme.buttons.backgroundColor};

  &:hover {
    color: ${(props) => props.theme.buttons.backgroundColorHover};
  }
`
