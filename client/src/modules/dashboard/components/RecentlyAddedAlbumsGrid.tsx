import { useState } from 'react'
import styled from 'styled-components'
import AlbumTeaserHorizontal from 'modules/dashboard/components/AlbumTeaserHorizontal'
import { devices } from 'themes/breakpoints'
import AlbumContextMenu from 'modules/browser/components/AlbumContextMenu'

type Props = {
  albums: Album[]
}

function RecentlyAddedAlbumsGrid({ albums }: Props) {
  const [selectedAlbum, setSelectedAlbum] = useState<string | undefined>(
    undefined
  )

  return (
    <>
      <AlbumsList>
        {albums.map((album) => (
          <Cell key={album.id}>
            <AlbumTeaserHorizontal
              album={album}
              selected={selectedAlbum === album.id}
              setSelected={setSelectedAlbum}
            />
          </Cell>
        ))}
      </AlbumsList>
      <AlbumContextMenu
        id="recent-album-more-actions-context-menu"
        onHidden={() => setSelectedAlbum(undefined)}
      />
    </>
  )
}

export default RecentlyAddedAlbumsGrid

const AlbumsList = styled.div`
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr;
  grid-column-gap: 20px;

  @media only screen and ${devices.lg} {
    grid-template-columns: 1fr 1fr;
  }
`
const Cell = styled.div`
  display: inline-flex;
  align-items: center;
  min-width: 220px;
  padding-bottom: 10px;
`
