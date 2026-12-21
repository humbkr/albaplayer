import type React from 'react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import styled from 'styled-components'
import { contextMenu } from 'react-contexify'
import { notify } from 'common/utils/notifications'
import { useAppSelector } from 'store/hooks'
import { useAddAlbumDisc, usePlayAlbumDisc } from 'modules/browser/services'
import ActionsMenu from 'common/components/ActionsMenu'
import useLongPress from 'common/hooks/useLongPress'
import useDoubleClick from 'common/hooks/useDoubleClick'
import useDiscContextualActions from 'modules/browser/hooks/useDiscContextualActions'
import { selectUserConfig } from 'modules/settings/userConfig'

type Props = {
  discNumber: number | string
  selected?: boolean
  index: number
  onContextMenu: (itemId: string, index: number) => void
}

export default function DiscSeparator({
  discNumber,
  selected,
  index,
  onContextMenu,
}: Props) {
  const { t } = useTranslation()
  const { onClickBehavior } = useAppSelector(
    (state) => selectUserConfig(state).browser
  )
  const selectedAlbumId = useAppSelector(
    (state) => state.libraryBrowser.selectedAlbums
  )

  const playAlbumDisc = usePlayAlbumDisc()
  const addAlbumDisc = useAddAlbumDisc()
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false)
  const actionItems = useDiscContextualActions()
  const handlers = useLongPress(() => {
    setIsActionsMenuOpen(true)
  })

  const onDoubleClick = () => {
    switch (onClickBehavior) {
      case 'play':
        playAlbumDisc(selectedAlbumId, discNumber.toString())
        break
      case 'add':
        addAlbumDisc(selectedAlbumId, discNumber.toString())
        notify(
          t('browser.tracks.discAddedToQueue', { itemName: discNumber }),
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
    onContextMenu(discNumber.toString(), index)
    contextMenu.show({
      id: 'disc-context-menu',
      event: e,
      props: {
        data: {
          albumId: selectedAlbumId,
          disc: discNumber.toString(),
        },
      },
    })
  }

  return (
    <Container
      selected={selected}
      onContextMenu={onRightClick}
      {...doubleClickHandlers}
      {...handlers()}
    >
      {t('browser.album.disc', { disc: discNumber })}
      <ActionsMenu
        isOpen={isActionsMenuOpen}
        onClose={() => setIsActionsMenuOpen(false)}
        items={actionItems}
        data={{ albumId: selectedAlbumId, disc: discNumber.toString() }}
      />
    </Container>
  )
}

const Container = styled.div<{ selected?: boolean }>`
  height: ${(props) => props.theme.layout.itemHeight};
  margin-top: 25px;
  padding-left: 40px;
  font-weight: bold;
  display: flex;
  align-items: center;
`
