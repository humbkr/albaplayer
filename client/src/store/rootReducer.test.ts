import { persistStore } from 'redux-persist'
import { makeStore } from 'store/store'
import { fetchLibrary, setLastScan } from 'modules/library/store'
import { setScanProgress, setTheme } from 'modules/settings/store'
import indexedDBStorage from 'store/indexedDBStorage'

const createPersistedStore = async () => {
  const store = makeStore()
  // Resolves once the persisted state has been rehydrated.
  const persistor = await new Promise<ReturnType<typeof persistStore>>(
    (resolve) => {
      const p = persistStore(store, null, () => resolve(p))
    }
  )

  return { store, persistor }
}

describe('library persistence', () => {
  beforeEach(async () => {
    await indexedDBStorage.removeItem('persist:library')
  })

  it('persists the library data in IndexedDB but not the transient flags', async () => {
    const { store, persistor } = await createPersistedStore()

    store.dispatch(setLastScan('2026-10-01'))
    store.dispatch(fetchLibrary.pending('requestId'))
    await persistor.flush()

    expect(localStorage.getItem('persist:library')).toBeNull()
    const persisted = JSON.parse(
      (await indexedDBStorage.getItem('persist:library')) ?? '{}'
    )

    expect(persisted.lastScan).toBe(JSON.stringify('2026-10-01'))
    expect(persisted).not.toHaveProperty('isFetching')
    expect(persisted).not.toHaveProperty('isInitialized')
    expect(persisted).not.toHaveProperty('initHasFailed')
  })

  it('does not restore a fetch in progress after a page reload', async () => {
    const first = await createPersistedStore()
    first.store.dispatch(setLastScan('2026-10-01'))
    first.store.dispatch(fetchLibrary.pending('requestId'))
    await first.persistor.flush()
    first.persistor.pause()

    const { store } = await createPersistedStore()
    const { library } = store.getState()

    expect(library.lastScan).toBe('2026-10-01')
    expect(library.isFetching).toBe(false)
  })
})

describe('settings persistence', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('restores the theme but not the library scan state after a page reload', async () => {
    const first = await createPersistedStore()
    first.store.dispatch(setTheme('dark'))
    first.store.dispatch(
      setScanProgress({ step: 'SCANNING', filesProcessed: 3, filesTotal: 5 })
    )
    await first.persistor.flush()
    first.persistor.pause()

    const { store } = await createPersistedStore()
    const { settings } = store.getState()

    expect(settings.theme).toBe('dark')
    expect(settings.library.isUpdating).toBe(false)
    expect(settings.library.scanProgress.filesTotal).toBe(0)
    expect(settings.library.scanErrors).toEqual([])
  })
})
