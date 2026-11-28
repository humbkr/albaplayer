export declare global {
  type PlaylistItem = {
    track: Track
    position: number
  }

  type PlaylistCareItem = PlaylistItem & {
    similarTracks: Track[]
    processed?: boolean
  }

  type Playlist = {
    id: string
    title: string
    dateCreated: number
    dateModified: number
    items: PlaylistItem[]
  }

  // Album stored in a collection: its tracks are not stored as they can be inferred from the
  // library, but the artist name is kept to be able to find the album again after a library reset.
  type CollectionAlbum = Omit<Album, 'tracks' | 'artist'> & {
    artist?: Pick<Artist, 'id' | 'name'>
  }

  // Artist stored in a collection: its albums are not stored as they can be inferred from the
  // library.
  type CollectionArtist = Omit<Artist, 'albums'>

  type AlbumCollectionItem = {
    album: CollectionAlbum
    position: number
  }

  type ArtistCollectionItem = {
    artist: CollectionArtist
    position: number
  }

  type LibraryCollection<TItem> = {
    id: string
    title: string
    dateCreated: number
    dateModified: number
    items: TItem[]
  }

  type AlbumCollection = LibraryCollection<AlbumCollectionItem>

  type ArtistCollection = LibraryCollection<ArtistCollectionItem>

  type Collections = {
    playlists: Playlist[]
    albums: AlbumCollection[]
    artists: ArtistCollection[]
  }
}
