import { useEffect } from 'react'
import { isLoggingEnabled, log } from 'modules/logs/logger'
import type { LogDetails } from 'modules/logs/sanitize'
import { getLastUserIntent } from 'modules/player/userIntent'

const LOGGED_EVENTS = [
  'loadstart',
  'play',
  'playing',
  'pause',
  'waiting',
  'stalled',
  'ended',
  'error',
  'emptied',
  'abort',
]

// A pause this close to a user action or a track change is explained by it.
export const UNEXPECTED_STOP_WINDOW_MS = 1500
// Buffering longer than this is reported, recovered from or not.
export const STALL_WARNING_DELAY_MS = 10_000
const RECENT_EVENTS_LENGTH = 20
// Set while playing: still set at startup means the app stopped mid-playback
// without the page being closed (crash, browser discard).
export const WAS_PLAYING_STORAGE_KEY = 'albaplayer:logs:wasPlaying'

const MEDIA_ERROR_NAMES: Record<number, string> = {
  1: 'MEDIA_ERR_ABORTED',
  2: 'MEDIA_ERR_NETWORK',
  3: 'MEDIA_ERR_DECODE',
  4: 'MEDIA_ERR_SRC_NOT_SUPPORTED',
}

type RecentEvent = { type: string; time: string; position: number }

const round = (value: number) =>
  Number.isFinite(value) ? Math.round(value * 10) / 10 : null

/**
 * The state of the audio element and the page, attached to player entries.
 */
export function getPlaybackSnapshot(audio: HTMLAudioElement): LogDetails {
  const buffered = []
  for (let i = 0; i < Math.min(audio.buffered?.length ?? 0, 5); i++) {
    buffered.push([
      round(audio.buffered.start(i)),
      round(audio.buffered.end(i)),
    ])
  }

  return {
    trackId: audio.src.match(/\/stream\/(\d+)/)?.[1] ?? null,
    position: round(audio.currentTime),
    duration: round(audio.duration),
    paused: audio.paused,
    readyState: audio.readyState,
    networkState: audio.networkState,
    buffered,
    visibility: document.visibilityState,
    online: navigator.onLine,
  }
}

function setWasPlaying(value: boolean) {
  try {
    if (value) {
      localStorage.setItem(WAS_PLAYING_STORAGE_KEY, 'true')
    } else {
      localStorage.removeItem(WAS_PLAYING_STORAGE_KEY)
    }
  } catch {
    // Storage unavailable: restart detection is simply skipped.
  }
}

function checkPlaybackInterruptedByRestart() {
  try {
    if (localStorage.getItem(WAS_PLAYING_STORAGE_KEY) === null) {
      return
    }
    setWasPlaying(false)
  } catch {
    return
  }

  if (isLoggingEnabled()) {
    log.warn(
      'player',
      'Playback was interrupted by an app restart (crash or page discarded by the browser)',
      { unexpectedStop: true }
    )
  }
}

/**
 * Records what happens to the audio element, and reports stops that no user
 * action or track change explains. Does nothing while logging is disabled.
 */
export default function usePlayerEventLog(audio: HTMLAudioElement) {
  useEffect(() => {
    checkPlaybackInterruptedByRestart()

    const recentEvents: RecentEvent[] = []
    let lastLoadStartAt = 0
    let stallTimer: ReturnType<typeof setTimeout> | null = null
    const pauseChecks = new Set<ReturnType<typeof setTimeout>>()

    const clearStallTimer = () => {
      if (stallTimer) {
        clearTimeout(stallTimer)
        stallTimer = null
      }
    }

    const recentEventsDetails = () => [...recentEvents]

    const checkPause = (pausedAt: number, snapshot: LogDetails) => {
      const intent = getLastUserIntent()
      const causedByUser =
        intent !== null &&
        Math.abs(intent.time - pausedAt) <= UNEXPECTED_STOP_WINDOW_MS
      const causedByTrackChange =
        Math.abs(lastLoadStartAt - pausedAt) <= UNEXPECTED_STOP_WINDOW_MS

      if (causedByUser || causedByTrackChange) {
        return
      }

      log.warn(
        'player',
        'Unexpected stop: playback paused without user action',
        {
          ...snapshot,
          unexpectedStop: true,
          lastUserAction: intent
            ? {
                action: intent.action,
                source: intent.source,
                secondsBeforeStop: round((pausedAt - intent.time) / 1000),
              }
            : null,
          recentEvents: recentEventsDetails(),
        }
      )
    }

    // The user action or track change explaining a pause can be recorded just
    // after it: decide once they had time to happen.
    const schedulePauseCheck = (pausedAt: number, snapshot: LogDetails) => {
      const check = setTimeout(() => {
        pauseChecks.delete(check)
        checkPause(pausedAt, snapshot)
      }, UNEXPECTED_STOP_WINDOW_MS)
      pauseChecks.add(check)
    }

    const handleEvent = (event: Event) => {
      if (!isLoggingEnabled()) {
        clearStallTimer()

        return
      }

      const now = Date.now()
      const snapshot = getPlaybackSnapshot(audio)
      recentEvents.push({
        type: event.type,
        time: new Date(now).toISOString(),
        position: snapshot.position as number,
      })
      if (recentEvents.length > RECENT_EVENTS_LENGTH) {
        recentEvents.shift()
      }

      switch (event.type) {
        case 'error': {
          const code = audio.error?.code ?? 0
          log.error('player', 'Media error', {
            ...snapshot,
            code,
            codeName: MEDIA_ERROR_NAMES[code] ?? 'UNKNOWN',
            errorMessage: audio.error?.message,
          })
          break
        }

        case 'pause':
          setWasPlaying(false)
          clearStallTimer()
          if (audio.ended) {
            log.info('player', 'Paused at the end of the track', snapshot)
            break
          }
          log.info('player', 'Paused', snapshot)
          schedulePauseCheck(now, snapshot)
          break

        case 'playing':
          setWasPlaying(true)
          clearStallTimer()
          log.info('player', 'Playing', snapshot)
          break

        case 'waiting':
        case 'stalled':
          log.info(
            'player',
            event.type === 'waiting' ? 'Buffering (waiting)' : 'Stalled',
            snapshot
          )
          stallTimer ??= setTimeout(() => {
            stallTimer = null
            if (
              !audio.paused &&
              audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA
            ) {
              log.warn(
                'player',
                `Playback stalled for ${STALL_WARNING_DELAY_MS / 1000} seconds`,
                {
                  ...getPlaybackSnapshot(audio),
                  recentEvents: recentEventsDetails(),
                }
              )
            }
          }, STALL_WARNING_DELAY_MS)
          break

        case 'loadstart':
          lastLoadStartAt = now
          log.info('player', 'Loading track', snapshot)
          break

        case 'ended':
          setWasPlaying(false)
          log.info('player', 'Track ended', snapshot)
          break

        default:
          log.info('player', `Media event: ${event.type}`, snapshot)
      }
    }

    // A closed page is not an interrupted playback.
    const handlePageHide = () => setWasPlaying(false)

    LOGGED_EVENTS.forEach((type) => audio.addEventListener(type, handleEvent))
    window.addEventListener('pagehide', handlePageHide)

    return () => {
      LOGGED_EVENTS.forEach((type) =>
        audio.removeEventListener(type, handleEvent)
      )
      window.removeEventListener('pagehide', handlePageHide)
      clearStallTimer()
      pauseChecks.forEach((check) => clearTimeout(check))
    }
  }, [audio])
}
