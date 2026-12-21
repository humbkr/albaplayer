import type React from 'react'
import { useState } from 'react'
import styled from 'styled-components'
import { contextMenu } from 'react-contexify'
import { useAppSelector } from 'store/hooks'
import { useAddTrack, usePlayTrack } from 'modules/browser/services'
import { notify } from 'common/utils/notifications'
import { useTranslation } from 'react-i18next'
import ActionsMenu from 'common/components/ActionsMenu'
import useLongPress from 'common/hooks/useLongPress'
import useDoubleClick from 'common/hooks/useDoubleClick'
import useTrackContextualActions from 'modules/browser/hooks/useTrackContextualActions'
import { selectUserConfig } from 'modules/settings/userConfig'
import { formatDuration } from 'common/utils/utils'
import AnimatedEQ from 'common/components/AnimatedEQ'
import useIsTrackPlaying from 'modules/player/hooks/useIsTrackPlaying'

type Props = {
  item: Track
  index: number
  selected?: boolean
  onContextMenu: (itemId: string, index: number) => void
}

function TrackTeaser({ item, index, selected, onContextMenu }: Props) {
  const { onClickBehavior } = useAppSelector(
    (state) => selectUserConfig(state).browser
  )

  const { t } = useTranslation()
  const isPlaying = useIsTrackPlaying(item.id)
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false)
  const actionItems = useTrackContextualActions()
  const handlers = useLongPress(() => {
    setIsActionsMenuOpen(true)
  })

  const playTrack = usePlayTrack()
  const addTrack = useAddTrack()

  const onDoubleClick = () => {
    switch (onClickBehavior) {
      case 'play':
        playTrack(item.id)
        break
      case 'add':
        addTrack(item.id)
        notify(
          t('browser.tracks.addedToQueue', { itemName: item.title }),
          'info'
        )
        break
      default:
        // Do nothing.
        break
    }
  }

  const doubleClickHandlers = useDoubleClick(onDoubleClick)

  const onRightClick = (e: React.MouseEvent) => {
    e.preventDefault()
    onContextMenu(item.id, index)
    contextMenu.show({
      id: 'track-context-menu',
      event: e,
      props: {
        data: item,
      },
    })
  }

  return (
    <TrackWrapper
      onContextMenu={onRightClick}
      {...doubleClickHandlers}
      {...handlers()}
    >
      <TrackTeaserNumber className={selected ? 'selected' : ''}>
        {isPlaying && (
          <PlayingIcon>
            <AnimatedEQ />
          </PlayingIcon>
        )}
        <TrackNumber isPlaying={isPlaying}>{item.number}</TrackNumber>
      </TrackTeaserNumber>
      <TrackTeaserName>{item.title}</TrackTeaserName>
      {!!item.duration && (
        <TrackTeaserDuration className={selected ? 'selected' : ''}>
          {formatDuration(item.duration)}
        </TrackTeaserDuration>
      )}
      <ActionsMenu
        isOpen={isActionsMenuOpen}
        onClose={() => setIsActionsMenuOpen(false)}
        items={actionItems}
        data={item}
      />
    </TrackWrapper>
  )
}

export default TrackTeaser

const TrackTeaserNumber = styled.div`
  display: table-cell;
  width: 40px;
  text-align: center;
  vertical-align: middle;
  font-size: 0.8em;
  color: ${(props) => props.theme.colors.textSecondary};
  flex-shrink: 0;
`
// While playing, the number replaces the animated icon on hover only.
const TrackNumber = styled.span<{ isPlaying: boolean }>`
  ${(props) => (props.isPlaying ? 'display: none;' : '')}
`
const PlayingIcon = styled.div``
const TrackTeaserName = styled.h2`
  display: table-cell;
  min-width: 0;
  font-size: 1em;
  font-weight: normal;
  vertical-align: middle;
`
const TrackTeaserDuration = styled.div`
  flex-shrink: 0;
  margin-left: auto;
  padding-left: 10px;
  font-size: 0.8em;
  color: ${(props) => props.theme.colors.textSecondary};
`
const TrackWrapper = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  height: ${(props) => props.theme.layout.itemHeight};
  padding: 0 15px 0 0;
  cursor: pointer;
  user-select: none;

  &:hover {
    ${PlayingIcon} {
      display: none;
    }

    ${TrackNumber} {
      display: inline;
    }
  }
`
