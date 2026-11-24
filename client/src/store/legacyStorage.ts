// Keys written to localStorage by previous versions of the app:
// - `persist:root` held the whole settings slice (only the theme is kept now,
//   under `persist:settings`).
// - `persist:library` held the library, now stored in IndexedDB.
const LEGACY_ROOT_KEY = 'persist:root'
const LEGACY_LIBRARY_KEY = 'persist:library'

/**
 * Removes the legacy keys from localStorage to free its quota.
 * Returns the theme found in the legacy settings, if any, so it can be restored.
 */
export const migrateLegacyStorage = (): string | undefined => {
  let theme: string | undefined

  try {
    const root = localStorage.getItem(LEGACY_ROOT_KEY)
    if (root) {
      // Redux-persist serializes each slice separately inside the root object.
      const settings = JSON.parse(JSON.parse(root).settings ?? 'null')
      if (typeof settings?.theme === 'string') {
        theme = settings.theme
      }
    }
  } catch {
    // Corrupted legacy data: nothing to restore.
  }

  localStorage.removeItem(LEGACY_ROOT_KEY)
  localStorage.removeItem(LEGACY_LIBRARY_KEY)

  return theme
}
