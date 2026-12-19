import type { RootOptions } from 'react-dom/client'
import { flushLogs, isLoggingEnabled, log } from 'modules/logs/logger'
import { describeError } from 'modules/logs/sanitize'

let installed = false

/**
 * Records uncaught errors and the page lifecycle (visibility, freezing,
 * connectivity, audio output changes). Listeners do nothing while logging is
 * disabled, so this is installed once at startup.
 */
export function installAppLogging() {
  if (installed) {
    return
  }
  installed = true

  window.addEventListener('error', (event) => {
    log.error('error', 'Uncaught error', {
      message: event.message,
      source: event.filename,
      line: event.lineno,
      column: event.colno,
      error: event.error ? describeError(event.error) : undefined,
    })
  })

  window.addEventListener('unhandledrejection', (event) => {
    log.error('error', 'Unhandled promise rejection', {
      reason: describeError(event.reason),
    })
  })

  document.addEventListener('visibilitychange', () => {
    log.info('lifecycle', `Page ${document.visibilityState}`)
  })

  window.addEventListener('pagehide', (event) => {
    log.info('lifecycle', 'Page hidden (pagehide)', {
      persisted: event.persisted,
    })
    // The page may not run again: write what is queued now.
    flushLogs()
  })

  window.addEventListener('pageshow', (event) => {
    log.info('lifecycle', 'Page shown (pageshow)', {
      fromBackForwardCache: event.persisted,
    })
  })

  // Page Lifecycle API (Chromium): the browser freezes background pages.
  document.addEventListener('freeze', () => {
    log.warn('lifecycle', 'Page frozen by the browser')
    flushLogs()
  })
  document.addEventListener('resume', () => {
    log.info('lifecycle', 'Page resumed after being frozen')
  })

  window.addEventListener('online', () => {
    log.info('network', 'Browser is online')
  })
  window.addEventListener('offline', () => {
    log.warn('network', 'Browser is offline')
  })

  // Browsers pause media when the audio output (e.g. headphones) goes away.
  navigator.mediaDevices?.addEventListener?.('devicechange', () => {
    log.warn('lifecycle', 'Audio / media devices changed')
  })

  if (isLoggingEnabled()) {
    const wasDiscarded = Boolean(
      (document as Document & { wasDiscarded?: boolean }).wasDiscarded
    )
    if (wasDiscarded) {
      log.warn('lifecycle', 'App started: the browser had discarded the page')
    } else {
      log.info('lifecycle', 'App started', {
        standalone: window.matchMedia?.('(display-mode: standalone)').matches,
        userAgent: navigator.userAgent,
      })
    }
  }
}

/**
 * React root options recording render errors, with or without an error
 * boundary to catch them. They replace React's default reporting, so errors
 * are still written to the console. They are not re-dispatched as a global
 * error, which the window listener above would record a second time.
 */
export const reactRootLoggingOptions: RootOptions = {
  onUncaughtError: (error, errorInfo) => {
    log.error('error', 'Uncaught render error', {
      error: describeError(error),
      componentStack: errorInfo.componentStack,
    })
    console.error(error)
  },
  onCaughtError: (error, errorInfo) => {
    log.error('error', 'Render error caught by an error boundary', {
      error: describeError(error),
      componentStack: errorInfo.componentStack,
    })
    console.error(error)
  },
  onRecoverableError: (error, errorInfo) => {
    log.warn('error', 'Recoverable render error', {
      error: describeError(error),
      componentStack: errorInfo.componentStack,
    })
    console.error(error)
  },
}
