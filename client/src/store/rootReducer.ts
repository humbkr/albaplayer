import { combineSlices } from '@reduxjs/toolkit'
import { createMigrate, persistReducer } from 'redux-persist'
import storage from 'redux-persist/es/storage'
import indexedDBStorage from 'store/indexedDBStorage'
import { playerSlice, queueSlice } from 'modules/player/store/store'
import { graphqlAPISlice, restAPISlice } from 'api/api'
import { librarySlice } from 'modules/library/store'
import { browserSlice } from 'modules/browser/store'
import { collectionsSlice } from 'modules/collections/store'
import { settingsSlice } from 'modules/settings/store'
import { dashboardSlice } from 'modules/dashboard/store'
import { themeSettingsFromLegacyName } from 'themes'

// Only persist the library data: transient flags like `isFetching` must
// always start from their initial values, otherwise a page reload during a
// fetch would leave the app stuck on the loading screen.
// Stored in IndexedDB: large libraries exceed the localStorage quota.
const libraryPersistConfig = {
  key: 'library',
  storage: indexedDBStorage,
  whitelist: ['lastScan', 'artists', 'albums', 'tracks'],
}

// Remember the random albums shown today so that they are not shown again
// after a page reload.
const dashboardPersistConfig = {
  key: 'dashboard',
  storage,
  whitelist: ['shownRandomAlbums'],
}

// Playback preferences are kept per device.
const playerPersistConfig = {
  key: 'player',
  storage,
  whitelist: ['volume', 'repeat', 'shuffle'],
}

// Only persist the theme: the library scan state (`isUpdating`,
// `scanProgress`, ...) is transient and its shape changes with the app.
const settingsPersistConfig = {
  key: 'settings',
  storage,
  whitelist: ['theme'],
  version: 2,
  migrate: createMigrate({
    // The theme was the name of a fixed theme, it is now a mode and a
    // highlight color.
    1: (state: any) => ({
      ...state,
      theme:
        typeof state?.theme === 'string'
          ? themeSettingsFromLegacyName(state.theme)
          : state?.theme,
    }),
    2: (state: any) => ({
      ...state,
      theme: state?.theme && { highContrast: false, ...state.theme },
    }),
  }),
}

// `combineSlices` automatically combines the reducers using
// their `reducerPath`s, therefore we don't need to call `combineReducers`.
const rootReducer = combineSlices(
  browserSlice,
  {
    [dashboardSlice.reducerPath]: persistReducer(
      dashboardPersistConfig,
      dashboardSlice.reducer
    ),
    [librarySlice.reducerPath]: persistReducer(
      libraryPersistConfig,
      librarySlice.reducer
    ),
    [playerSlice.reducerPath]: persistReducer(
      playerPersistConfig,
      playerSlice.reducer
    ),
    [settingsSlice.reducerPath]: persistReducer(
      settingsPersistConfig,
      settingsSlice.reducer
    ),
  },
  collectionsSlice,
  queueSlice,
  restAPISlice,
  graphqlAPISlice
)

export default rootReducer
