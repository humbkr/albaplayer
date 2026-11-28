import type { Ref } from 'react'
import React, { useState } from 'react'
import styled from 'styled-components'
import { contextMenu } from 'react-contexify'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'
import { addTrack, playTrack } from 'modules/player/store/store'
import VirtualListItem from 'common/components/virtualLists/VirtualListItem'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import KeyboardNavPlayModal from 'common/components/KeyboardNavPlayModal'
import {
  useAddPlaylist,
  useGetCurrentPlaylist,
  usePlayPlaylist,
  useRemoveTrackFromPlaylist,
  useUpdatePlaylistItems,
} from 'modules/collections/services/services'
import {
  playlistSelectPlaylist,
  playlistSelectTrack,
} from 'modules/collections/store'
import dayjs from 'dayjs'
import CollectionItemList from './CollectionItemList'
import PlaylistItemComponent from './PlaylistItemComponent'
import PlaylistTrackContextMenu from './PlaylistTrackContextMenu'
import PlaylistActionsMoreContextMenu from './PlaylistActionsMoreContextMenu'

const getPlaylistItemId = (item: PlaylistItem) => item.track.id

type Props = {
  switchPaneHandler: (e: KeyboardEvent) => void
}

type InternalProps = Props & {
  forwardedRef: Ref<HTMLDivElement>
}

function PlaylistDetailsPane({
  switchPaneHandler,
  forwardedRef,
}: InternalProps) {
  const [modalIsOpen, setModalIsOpen] = useState(false)

  const removeTrack = useRemoveTrackFromPlaylist()
  const updatePlaylist = useUpdatePlaylistItems()

  const playlist = useGetCurrentPlaylist()
  const selectedPlaylistId = useAppSelector(
    (state) => state.playlist.currentPlaylist
  )
  const selectedTrack = useAppSelector((state) => state.playlist.currentTrack)
  // The track selection belongs to the selected playlist, which differs from the
  // displayed one when it has been deleted or is awaiting the collections refetch.
  const playlistTrack =
    playlist?.id === selectedPlaylistId ? selectedTrack : undefined
  // Default to the first track so keyboard navigation works before any click.
  const currentPosition = playlistTrack?.position ?? 0
  const currentTrackId =
    playlistTrack?.id ?? playlist?.items?.[0]?.track.id ?? ''

  const playPlaylist = usePlayPlaylist()
  const addPlaylist = useAddPlaylist()

  const dispatch = useAppDispatch()

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Enter') {
      setModalIsOpen(true)
    } else {
      switchPaneHandler(e)
    }
  }

  const handleRemoveTrack = (trackPosition: number) => {
    removeTrack(trackPosition, playlist!.id)
  }

  const handlePlaylistSelectTrack = (trackId: string, trackIndex: number) => {
    // We have to explicitly give the focus on click, I don't know exactly why.
    // Probably because of the drag'n'drop lib.
    // @ts-ignore
    forwardedRef.current.children[0].focus()
    if (playlist && playlist.id !== selectedPlaylistId) {
      // Adopt the displayed fallback playlist so the track selection belongs to it.
      dispatch(playlistSelectPlaylist(playlist.id))
    }
    dispatch(playlistSelectTrack({ trackId, trackIndex }))
  }

  const handlePlaylistUpdateTracklist = (
    playlistId: string,
    newItems: PlaylistItem[]
  ) => {
    updatePlaylist(newItems, playlistId)
  }

  const handleTrackPlayNow = (trackId: string) => {
    dispatch(playTrack(trackId))
  }
  const handleTrackAddToQueue = (trackId: string) => {
    dispatch(addTrack(trackId))
  }

  const handlePlaylistPlayNow = (playlistToPlay: Playlist) => {
    if (playlistToPlay.items.length > 0) {
      playPlaylist(playlistToPlay.id)
    }
  }
  const handlePlaylistAddToQueue = (playlistToAdd: Playlist) => {
    if (playlistToAdd.items.length > 0) {
      addPlaylist(playlistToAdd.id)
    }
  }

  const handlePlaylistActionsMore = (e: React.MouseEvent) => {
    e.preventDefault()
    contextMenu.show({
      id: 'playlist-actions-more-menu',
      event: e,
      props: {
        data: playlist,
      },
    })
  }

  // If no playlist is selected, display nothing.
  if (!playlist) {
    return null
  }

  const playlistDate = dayjs.unix(playlist.dateCreated).format('YYYY-MM-DD')

  return (
    <Wrapper>
      <List>
        <Header>
          <Info>
            <Title>{playlist.title}</Title>
            <Subtitle>
              {playlistDate} - {playlist.items?.length || 0} track(s)
            </Subtitle>
          </Info>
          <Actions>
            <PlaylistActionButton
              icon="play_arrow"
              size={30}
              onClick={() => handlePlaylistPlayNow(playlist)}
            />
            <PlaylistActionButton
              icon="playlist_add"
              size={30}
              onClick={() => handlePlaylistAddToQueue(playlist)}
            />
            <PlaylistActionButton
              icon="more_horiz"
              size={25}
              onClick={handlePlaylistActionsMore}
            />
          </Actions>
          <PlaylistActionsMoreContextMenu />
        </Header>
        <CollectionItemList
          collectionId={playlist.id}
          items={playlist.items}
          getItemId={getPlaylistItemId}
          renderItem={({ item, selected, dragHandleProps, onContextMenu }) => (
            <PlaylistItemComponent
              item={item}
              selected={selected}
              onContextMenu={onContextMenu}
              handleRemoveTrack={handleRemoveTrack}
              dragHandleProps={dragHandleProps}
            />
          )}
          currentPosition={currentPosition}
          onItemClick={handlePlaylistSelectTrack}
          onItemsUpdate={handlePlaylistUpdateTracklist}
          onKeyDown={onKeyDown}
          ref={forwardedRef}
        />
        <KeyboardNavPlayModal
          id="playlist-tracks-nav-modal"
          isOpen={modalIsOpen}
          onClose={() => setModalIsOpen(false)}
          itemId={currentTrackId}
          handlePlayNow={handleTrackPlayNow}
          handleAddToQueue={handleTrackAddToQueue}
        />
      </List>
      <PlaylistTrackContextMenu />
    </Wrapper>
  )
}

export default React.forwardRef<HTMLDivElement, Props>((props, ref) => (
  <PlaylistDetailsPane {...props} forwardedRef={ref} />
))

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
const PlaylistActionButton = styled(ActionButtonIcon)`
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
