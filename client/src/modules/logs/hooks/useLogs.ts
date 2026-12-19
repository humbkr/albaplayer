import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import type { LogEntry } from 'modules/logs/logger'
import {
  clearLogs,
  getLogEntries,
  isLoggingEnabled,
  setLoggingEnabled,
  subscribeToLogs,
} from 'modules/logs/logger'

/**
 * The stored log entries (newest first) and the logging switch of this
 * device, kept up to date as entries are written.
 */
export default function useLogs() {
  const [entries, setEntries] = useState<LogEntry[]>([])
  const [loaded, setLoaded] = useState(false)
  const enabled = useSyncExternalStore(subscribeToLogs, isLoggingEnabled)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      const storedEntries = await getLogEntries()
      if (!cancelled) {
        setEntries(storedEntries)
        setLoaded(true)
      }
    }

    load()
    const unsubscribe = subscribeToLogs(load)

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  const clear = useCallback(() => clearLogs(), [])

  return {
    entries,
    loaded,
    enabled,
    setEnabled: setLoggingEnabled,
    clear,
  }
}
