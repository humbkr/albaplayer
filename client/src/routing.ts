/* v8 ignore start */

const ROUTES = {
  home: '/',
  nowPlaying: '/queue',
  libraryBrowser: '/library',
  libraryBrowserArtists: '/library/artists',
  libraryBrowserArtist: '/library/artists/:artistId',
  libraryBrowserAlbums: '/library/albums',
  libraryBrowserAlbum: '/library/albums/:albumId',
  libraryBrowserTracks: '/library/tracks',
  collections: '/collections',
  collectionsSection: '/collections/:section',
  // Legacy route, redirects to the playlists section of the collections.
  playlists: '/playlists',
  dashboard: '/inspiration',
  dashboardRecentlyAdded: '/inspiration/recently-added',
  preferences: '/preferences',
  administration: '/administration',
}

export default ROUTES
