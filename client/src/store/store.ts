import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import {
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist'
import { graphqlAPISlice, restAPISlice } from 'api/api'
import { setTheme } from 'modules/settings/store'
import { themeSettingsFromLegacyName } from 'themes'
import rootReducer from './rootReducer'
import { migrateLegacyStorage } from './legacyStorage'

// The store setup is wrapped in `makeStore` to allow reuse
// when setting up tests that need the same store config
export const makeStore = (preloadedState?: Partial<RootState>) => {
  const store = configureStore({
    reducer: rootReducer,
    // Adding the api middleware enables caching, invalidation, polling,
    // and other useful features of `rtk-query`.
    middleware: (getDefaultMiddleware) => {
      return getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }).concat(graphqlAPISlice.middleware, restAPISlice.middleware)
    },
    preloadedState,
  })

  // Configure listeners using the provided defaults
  // optional, but required for `refetchOnFocus`/`refetchOnReconnect` behaviors
  setupListeners(store.dispatch)
  return store
}

export const store = makeStore()

const legacyTheme = migrateLegacyStorage()
export const persistor = persistStore(store, null, () => {
  if (legacyTheme) {
    store.dispatch(setTheme(themeSettingsFromLegacyName(legacyTheme)))
  }
})
