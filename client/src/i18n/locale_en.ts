/* eslint-disable max-len */

// @ts-ignore This is just to make sure we have the same keys in all translations, en being the reference
const en: Translation = {
  common: {
    by: 'by',
    forms: {
      requiredField: 'This field is required.',
    },
    title: 'Title',
    edit: 'Edit',
    create: 'Create',
    back: 'Back',
    add: 'Add',
    cancel: 'Cancel',
    space: 'Space',
    enter: 'Enter',
    press: 'Press',
    search: 'Search',
    clear: 'Clear',
    validate: 'Validate',
    unknown: 'Unknown',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    errors: {
      unknown: 'An unknown error occurred, please try again later.',
    },
  },
  sidebar: {
    navigation: {
      nowPlaying: 'Now Playing',
      libraryBrowser: 'Library Browser',
      collections: 'Collections',
      inspiration: 'Inspiration',
    },
  },
  player: {
    actions: {
      playNow: 'Play now',
      playAfter: 'Play next',
      addToQueue: 'Play last',
    },
    noTrackPlaying: 'No song currently playing',
    queue: 'Queue',
    queueHeader: {
      track: 'track',
      artist: 'artist',
      album: 'album',
    },
    queueActions: {
      playTrack: 'Play track',
      removeTrack: 'Remove track from queue',
      clearQueue: 'Clear queue',
    },
    queueItem: {
      disc: 'disc {{disc}}',
    },
    toggleTimeDisplay: 'Switch between elapsed and remaining time',
  },
  collections: {
    title: 'Collections',
    createError: 'Unable to create "{{title}}", please try again.',
    sort: {
      name: 'name',
      dateCreated: 'created',
      dateModified: 'last edited',
    },
    care: {
      experimental: 'Experimental',
      found: 'found',
      notFound: 'not found',
      start: 'Start',
    },
    albums: {
      title: 'Albums',
      empty: 'You have no album collection yet',
      defaultCollectionName: 'New album collection',
      itemsCount: '{{count}} album(s)',
      deleteConfirm: 'Are you sure you wish to delete this album collection?',
      deleted: 'Album collection deleted',
      actions: {
        addToCollection: 'Add to album collection...',
        createNewCollection: '+ Create new album collection',
        createANewCollection: 'Create a new album collection',
        editCollection: 'Edit album collection',
        deleteCollection: 'Delete album collection',
        removeFromCollection: 'Remove from album collection',
      },
      care: {
        fixDeadItems: 'Fix dead albums...',
        description:
          'fix an album collection that has become desynchronised from the library, for example after having cleaned up the library and rebuilt it. This will try to find your albums again and update the collection.',
      },
    },
    artists: {
      title: 'Artists',
      empty: 'You have no artist collection yet',
      defaultCollectionName: 'New artist collection',
      itemsCount: '{{count}} artist(s)',
      deleteConfirm: 'Are you sure you wish to delete this artist collection?',
      deleted: 'Artist collection deleted',
      actions: {
        addToCollection: 'Add to artist collection...',
        createNewCollection: '+ Create new artist collection',
        createANewCollection: 'Create a new artist collection',
        editCollection: 'Edit artist collection',
        deleteCollection: 'Delete artist collection',
        removeFromCollection: 'Remove from artist collection',
      },
      care: {
        fixDeadItems: 'Fix dead artists...',
        description:
          'fix an artist collection that has become desynchronised from the library, for example after having cleaned up the library and rebuilt it. This will try to find your artists again and update the collection.',
      },
    },
    playlists: {
      title: 'Playlists',
      empty: 'You have no playlist yet',
      defaultCollectionName: 'New playlist',
      copyOf: 'Copy of {{title}}',
      itemsCount: '{{count}} track(s)',
      deleteConfirm: 'Are you sure you wish to delete this playlist?',
      deleted: 'Playlist deleted',
      actions: {
        addToPlaylist: 'Add to playlist...',
        createNewPlaylist: '+ Create new playlist',
        duplicatePlaylist: '+ Duplicate playlist',
        createANewCollection: 'Create a new playlist',
        editCollection: 'Edit playlist',
        deleteCollection: 'Delete playlist',
        removeFromCollection: 'Remove from playlist',
      },
      care: {
        fixDeadItems: 'Fix dead tracks...',
        description:
          'fix a playlist that has become desynchronised from the library, for example after having cleaned up the library and rebuilt it. This will try to find your tracks again and update the playlist.',
      },
    },
  },
  browser: {
    actions: {
      findAllByArtist: 'Find all by the artist',
      findAllOnAlbum: 'Find all on album',
      pressToAddToPlaylist: 'again to add to the current playlist',
      pressToReplacePlaylist: 'to replace playlist with current selection',
    },
    album: {
      disc: 'Disc {{disc}}',
      title: 'Album',
    },
    albums: {
      title: 'Albums',
      sort: {
        title: 'title',
        year: 'year',
        artist: 'artist',
      },
      addedToQueue: '{{itemName}} added to queue',
    },
    artists: {
      title: 'Artists',
      sort: {
        name: 'name',
      },
      addedToQueue: '{{itemName}} added to queue',
    },
    tracks: {
      title: 'Tracks',
      selectAnArtistOrAlbum: 'Select an artist or album',
      sort: {
        title: 'title',
        artist: 'artist',
        album: 'album',
        number: 'track number',
      },
      addedToQueue: '{{itemName}} added to queue',
      discAddedToQueue: 'Disc {{itemName}} added to queue',
    },
  },
  notifications: {
    nowPlaying: 'Now playing {{itemName}}',
    playingNext: '{{itemName}} will play next',
    addedToQueue: '{{itemName}} added to queue',
    addedToPlaylist: '{{itemName}} added to playlist {{playlistName}}',
    playlistDuplicated: 'Playlist duplicated',
    queueAddedToPlaylist: 'Queue added to playlist {{playlistName}}',
    removedFromQueue: '{{itemName}} removed from queue',
    removedFromPlaylist: '{{itemName}} removed from playlist',
    addedToCollection: '{{itemName}} added to collection {{collectionName}}',
    removedFromCollection: '{{itemName}} removed from collection',
  },
  dashboard: {
    noAlbumsFound: 'No album found in the library.',
    scanLibrary: 'Scan library',
    randomAlbums: 'Random albums',
    recentlyAdded: 'Recently added',
    seeMore: 'See more',
  },
  library: {
    unknownArtist: 'Unknown artist',
    unknownAlbum: 'Unknown album',
    unknownTitle: 'Unknown title',
    initializing: 'Initializing library...',
    initialisationFailed:
      'Initialization has failed, check your server is accessible.',
  },
  settings: {
    administration: {
      title: 'Administration',
    },
    preferences: {
      title: 'Preferences',
    },
    title: 'Settings',
    library: {
      title: 'Library',
      stats:
        'There are currently {{nbArtists}} artists, {{nbAlbums}} albums, and {{nbTracks}} tracks in the library.',
      updateButton: 'Scan library',
      updateInProgress: 'Library is updating. This could take several minutes.',
      scanSteps: {
        counting: 'Counting files...',
        scanning: '{{processed}} / {{total}} files scanned',
        cleaningUpStarting: 'Removing deleted files...',
        cleaningUp: 'Removing deleted files: {{processed}} / {{total}}',
      },
      scanErrors: {
        message_one: 'The last scan encountered {{count}} error.',
        message_other: 'The last scan encountered {{count}} errors.',
        detailsButton: 'See details',
        modalTitle: 'Library scan errors',
      },
      clearButton: 'Empty library',
      clearConfirm:
        'Are you sure you wish to empty the library? This cannot be undone.',
    },
    appearance: {
      title: 'Appearance & Behaviour',
    },
    global: {
      theme: 'Theme',
      themeMode: 'Theme mode',
      themeModes: {
        system: 'Same as the system',
        light: 'Light',
        dark: 'Dark',
      },
      highlightColor: 'Highlight color',
      accessibility: 'Accessibility',
      highContrast: 'High contrast',
      highlightColors: {
        teal: 'Teal',
        cyan: 'Cyan',
        green: 'Green',
        blue: 'Blue',
        indigo: 'Indigo',
        purple: 'Purple',
        pink: 'Pink',
        red: 'Red',
        orange: 'Orange',
      },
    },
    libraryBrowser: {
      title: 'Library browser',
      clickBehavior: {
        label: 'On an item double click:',
        play: 'Replace current playlist and play item',
        add: 'Add item to the current playlist',
        none: 'Do nothing',
      },
      tracksPaneDisplay: {
        label: 'When selecting an album:',
        displayAlbumInfo: 'Display album information',
        displayTracksOnly: 'Display tracks list only',
      },
    },
    player: {
      title: 'Player',
      timeVisibility: {
        label: 'Display track time:',
        always: 'Always',
        progressBarHover: 'Only when hovering the progress bar',
        never: 'Never',
      },
    },
    logs: {
      title: 'Logs',
      enable: 'Record logs on this device',
      filters: {
        level: 'Level',
        category: 'Category',
        all: 'All',
        unexpectedStopsOnly: 'Unexpected stops only',
      },
      levels: {
        info: 'Info',
        warn: 'Warning',
        error: 'Error',
      },
      categories: {
        player: 'Player',
        lifecycle: 'App lifecycle',
        network: 'Network',
        auth: 'Authentication',
        error: 'Errors',
      },
      count_one: '{{count}} entry stored (maximum {{max}}).',
      count_other: '{{count}} entries stored (maximum {{max}}).',
      empty: 'No log entries.',
      noMatch: 'No entry matches the filters.',
      moreActions: 'More actions',
      copy: 'Copy as JSON',
      copied: 'Logs copied to the clipboard.',
      copyError: 'The logs could not be copied.',
      download: 'Download',
      clear: 'Clear logs',
      clearConfirm: 'Delete all the log entries stored on this device?',
    },
    about: {
      title: 'About',
      version: 'Version: {{version}}',
    },
    refreshAppData: 'Synchronise',
    saveError: 'Your settings could not be saved, please try again.',
    updateAvailable: 'A new version is available. Click to update.',
    libraryUpdateAvailable: 'The library has been updated. Click to refresh.',
  },
  user: {
    login: {
      username: 'Username',
      password: 'Password',
      title: 'Login',
      login: 'Login',
      errors: {
        invalidCredentials: 'Invalid credentials',
      },
    },
    createRoot: {
      username: 'Username',
      password: 'Password',
      confirmPassword: 'Confirm password',
      title: 'Create root user',
      description:
        'This is your first time using the application. Please create an admin user.',
      description_noauth:
        'This user will be used if you decide to enable authentication later on.',
      create: 'Create user',
      errors: {
        generic: 'An error occurred',
        passwordConfirm: 'Passwords do not match',
        noWhitespace: 'Your username must not contain any whitespace',
      },
    },
    profile: {
      title: 'Profile',
      roles: 'Role(s)',
      username: 'Username',
      changePassword: 'Change password',
      keepPassword: 'Keep password',
      currentPassword: 'Current password',
      newPassword: 'New password',
      submit: 'Update',
      errors: {
        passwordMinLength:
          'Your password must contain at least {{count}} characters',
        currentPassword: 'Invalid current password',
        noWhitespace: 'Your username must not contain any whitespace',
      },
      profileUpdated: 'Profile updated',
    },
    logout: {
      label: 'Logout',
      errors: {
        generic: 'An error occurred',
      },
    },
    usersManagement: {
      title: 'Users',
      newUser: 'New user',
      columns: {
        id: 'ID',
        name: 'Name',
        roles: 'Roles',
        created: 'Created',
      },
      confirmDeleteUser: 'Are you sure you wish to delete this user?',
      userCreated: 'User created',
      userDeleted: 'User deleted',
      userUpdated: 'User updated',
      you: 'you',
      form: {
        editUser: 'Edit user',
        editUserCancel: 'cancel',
        addUser: 'Add new user',
        username: 'Username',
        password: 'Password',
        newPassword: 'New password',
        roles: 'Role(s)',
      },
      errors: {
        passwordMinLength:
          'The password must contain at least {{count}} characters',
      },
    },
    roles: {
      owner: {
        label: 'Owner',
        description: 'Can manage global app settings',
      },
      admin: {
        label: 'Admin',
        description: 'Can manage users and re-scan library',
      },
      listener: {
        label: 'Listener',
        description: 'Can listen to music and change its profile settings',
      },
    },
  },
}

// @ts-ignore
export default en
