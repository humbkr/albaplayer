import { clear, createStore, delMany, keys, setMany, values } from 'idb-keyval'
import type { LogDetails } from 'modules/logs/sanitize'
import { sanitizeDetails } from 'modules/logs/sanitize'

export type LogLevel = 'info' | 'warn' | 'error'
export type LogCategory = 'player' | 'lifecycle' | 'network' | 'auth' | 'error'

export type LogEntry = {
  id: string
  timestamp: number
  level: LogLevel
  category: LogCategory
  message: string
  details?: LogDetails
}

export const LOGS_ENABLED_STORAGE_KEY = 'albaplayer:logsEnabled'
export const MAX_LOG_ENTRIES = 5000
export const MAX_LOG_AGE_MS = 7 * 24 * 60 * 60 * 1000
// Entries are written in batches so that logging never slows playback down.
const FLUSH_DELAY_MS = 1000

// A database of its own: idb-keyval creates one store per database, so the
// logs cannot be added to the one used by redux-persist.
const logsStore = createStore('albaplayer-logs', 'entries')

function readEnabled() {
  try {
    return localStorage.getItem(LOGS_ENABLED_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

// Read once and cached: a disabled logger costs a single boolean check.
let enabled = readEnabled()
let queue: LogEntry[] = []
let flushTimer: ReturnType<typeof setTimeout> | null = null
let flushing: Promise<void> = Promise.resolve()
// Orders entries logged within the same millisecond.
let sequence = 0
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

export function isLoggingEnabled() {
  return enabled
}

/**
 * Turns logging on or off for this device. When off, nothing is recorded;
 * existing entries are kept until cleared.
 */
export function setLoggingEnabled(value: boolean) {
  enabled = value
  try {
    if (value) {
      localStorage.setItem(LOGS_ENABLED_STORAGE_KEY, 'true')
    } else {
      localStorage.removeItem(LOGS_ENABLED_STORAGE_KEY)
    }
  } catch {
    // Storage unavailable (private mode): the setting lasts for the session.
  }

  if (!value) {
    queue = []
  }
  notify()
}

// Sortable as strings: the store returns entries in chronological order.
function entryId(timestamp: number) {
  sequence = (sequence + 1) % 1_000_000

  return `${timestamp.toString().padStart(15, '0')}-${sequence
    .toString()
    .padStart(6, '0')}`
}

function timestampFromId(id: string) {
  return Number(id.slice(0, 15))
}

async function prune() {
  const ids = (await keys<string>(logsStore)).sort()
  const cutoff = Date.now() - MAX_LOG_AGE_MS
  const tooOld = ids.filter((id) => timestampFromId(id) < cutoff)
  const remaining = ids.length - tooOld.length
  const overflow =
    remaining > MAX_LOG_ENTRIES
      ? ids.slice(tooOld.length, tooOld.length + remaining - MAX_LOG_ENTRIES)
      : []

  if (tooOld.length > 0 || overflow.length > 0) {
    await delMany([...tooOld, ...overflow], logsStore)
  }
}

/**
 * Writes the queued entries to the device storage. Called automatically
 * shortly after logging, and when the page is hidden.
 */
export function flushLogs(): Promise<void> {
  if (flushTimer) {
    clearTimeout(flushTimer)
    flushTimer = null
  }

  flushing = flushing.then(async () => {
    if (queue.length === 0) {
      return
    }

    const batch = queue
    queue = []
    try {
      await setMany(
        batch.map((entry) => [entry.id, entry]),
        logsStore
      )
      await prune()
    } catch {
      // Logging must never break the app.
    }
    notify()
  })

  return flushing
}

function addEntry(
  level: LogLevel,
  category: LogCategory,
  message: string,
  details?: LogDetails
) {
  if (!enabled) {
    return
  }

  try {
    const timestamp = Date.now()
    const entry: LogEntry = {
      id: entryId(timestamp),
      timestamp,
      level,
      category,
      message,
    }
    if (details) {
      entry.details = sanitizeDetails(details)
    }
    queue.push(entry)

    flushTimer ??= setTimeout(() => {
      flushLogs()
    }, FLUSH_DELAY_MS)
  } catch {
    // Logging must never break the app.
  }
}

export const log = {
  info: (category: LogCategory, message: string, details?: LogDetails) =>
    addEntry('info', category, message, details),
  warn: (category: LogCategory, message: string, details?: LogDetails) =>
    addEntry('warn', category, message, details),
  error: (category: LogCategory, message: string, details?: LogDetails) =>
    addEntry('error', category, message, details),
}

/**
 * Returns the stored entries, newest first.
 */
export async function getLogEntries(): Promise<LogEntry[]> {
  await flushLogs()

  try {
    const entries = await values<LogEntry>(logsStore)

    return entries.sort((a, b) => b.id.localeCompare(a.id))
  } catch {
    return []
  }
}

export async function clearLogs() {
  queue = []
  await flushing
  try {
    await clear(logsStore)
  } catch {
    // Nothing more to do.
  }
  notify()
}

/**
 * Called when entries are written or cleared, or logging is toggled.
 * Returns the unsubscribe function.
 */
export function subscribeToLogs(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}
