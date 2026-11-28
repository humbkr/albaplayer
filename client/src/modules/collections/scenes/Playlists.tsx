import { useEffect, useRef, useState } from 'react'
import { EditCollectionContext } from 'modules/collections/CollectionEditContext'
import styled from 'styled-components'
import PlaylistDetailPane from 'modules/collections/components/PlaylistDetailsPane'
import { useAppSelector } from 'store/hooks'
import PlaylistEditModal from 'modules/collections/components/PlaylistEditModal'
import { COLLECTION_PANE } from 'modules/collections/store'
import PlaylistListPane from '../components/PlaylistListPane'
import PlaylistsCarePane from '../components/PlaylistCarePane'

export default function Playlists() {
  const [modalPlaylistIsOpen, setModalPlaylistIsOpen] = useState(false)
  const [addNewPlaylist, setAddNewPlaylist] = useState(false)

  const currentPane = useAppSelector((state) => state.playlist.currentPane)

  const playlistListPane = useRef<HTMLDivElement>(null)
  const playlistDetailPane = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Give focus to the playlist list pane.
    // @ts-ignore
    playlistListPane.current?.children[0].focus()
  }, [])

  const handleSwitchPaneList = (e: KeyboardEvent) => {
    if (e.code === 'ArrowRight') {
      // @ts-ignore
      playlistDetailPane.current?.children[0].focus()
    }
  }

  const handleSwitchPaneDetails = (e: KeyboardEvent) => {
    if (e.code === 'ArrowLeft') {
      // @ts-ignore
      playlistListPane.current?.children[0].focus()
    }
  }

  const handleNewPlaylist = () => {
    setAddNewPlaylist(true)
    setModalPlaylistIsOpen(true)
  }

  const handleEditPlaylist = () => {
    setAddNewPlaylist(false)
    setModalPlaylistIsOpen(true)
  }

  const handleOnModalClose = () => {
    setAddNewPlaylist(false)
    setModalPlaylistIsOpen(false)
  }

  return (
    <Container>
      <EditCollectionContext.Provider value={handleEditPlaylist}>
        <PlaylistListPane
          ref={playlistListPane}
          openPlaylistModal={handleNewPlaylist}
          switchPaneHandler={handleSwitchPaneList}
        />
        {currentPane === COLLECTION_PANE.detail && (
          <PlaylistDetailPane
            ref={playlistDetailPane}
            switchPaneHandler={handleSwitchPaneDetails}
          />
        )}
        {currentPane === COLLECTION_PANE.fix && <PlaylistsCarePane />}
        <PlaylistEditModal
          addMode={addNewPlaylist}
          isOpen={modalPlaylistIsOpen}
          onClose={handleOnModalClose}
        />
      </EditCollectionContext.Provider>
    </Container>
  )
}

const Container = styled.div`
  display: grid;
  grid-template-columns: 34% 66%;
  width: 100%;
  height: 100%;
`
