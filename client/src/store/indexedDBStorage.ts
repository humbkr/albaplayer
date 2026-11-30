import { createStore, del, get, set } from 'idb-keyval'

// Redux-persist storage backed by IndexedDB, for state too large for
// localStorage (about 5 MB per origin), like the library.
const idbStore = createStore('albaplayer', 'persist')

const indexedDBStorage = {
  getItem: (key: string) => get<string>(key, idbStore),
  setItem: (key: string, value: string) => set(key, value, idbStore),
  removeItem: (key: string) => del(key, idbStore),
}

export default indexedDBStorage
