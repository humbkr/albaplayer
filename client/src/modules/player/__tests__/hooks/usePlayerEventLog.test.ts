import { act, renderHook } from '@testing-library/react'
import usePlayerEventLog, {
  STALL_WARNING_DELAY_MS,
  UNEXPECTED_STOP_WINDOW_MS,
  WAS_PLAYING_STORAGE_KEY,
} from 'modules/player/hooks/usePlayerEventLog'
import { getLastUserIntent, markUserIntent } from 'modules/player/userIntent'
import type { LogEntry } from 'modules/logs/logger'
import {
  clearLogs,
  getLogEntries,
  setLoggingEnabled,
} from 'modules/logs/logger'

// Jsdom does not play media: the tests drive the state the hook reads.
function createAudio() {
  const audio = document.createElement('audio')
  audio.src = 'http://localhost/stream/42'
  const media = {
    paused: true,
    ended: false,
    readyState: HTMLMediaElement.HAVE_ENOUGH_DATA as number,
    error: null as { code: number; message: string } | null,
  }
  Object.defineProperty(audio, 'paused', { get: () => media.paused })
  Object.defineProperty(audio, 'ended', { get: () => media.ended })
  Object.defineProperty(audio, 'readyState', { get: () => media.readyState })
  Object.defineProperty(audio, 'error', { get: () => media.error })

  const fire = (type: string) =>
    act(() => {
      audio.dispatchEvent(new Event(type))
    })

  return { audio, media, fire }
}

// The last user action is module state, left by the previous tests: start
// the fake clock well after it, so it never explains a pause by accident.
function useFakeTimers() {
  const lastActionTime = getLastUserIntent()?.time ?? 0
  vi.useFakeTimers()
  vi.setSystemTime(Math.max(Date.now(), lastActionTime) + 60_000)
}

// Fake timers drive the hook's delays; IndexedDB needs the real ones.
async function storedEntries() {
  vi.useRealTimers()

  return getLogEntries()
}

const findMessage = (entries: LogEntry[], message: string) =>
  entries.find((entry) => entry.message.startsWith(message))

describe('usePlayerEventLog', () => {
  beforeEach(() => {
    setLoggingEnabled(true)
    localStorage.removeItem(WAS_PLAYING_STORAGE_KEY)
  })

  afterEach(async () => {
    vi.useRealTimers()
    setLoggingEnabled(false)
    await clearLogs()
  })

  describe('on pause', () => {
    it('reports an unexpected stop when no user action explains it', async () => {
      useFakeTimers()
      const { audio, media, fire } = createAudio()
      renderHook(() => usePlayerEventLog(audio))
      media.paused = false
      fire('playing')

      media.paused = true
      fire('pause')
      act(() => {
        vi.advanceTimersByTime(UNEXPECTED_STOP_WINDOW_MS)
      })

      const stop = findMessage(await storedEntries(), 'Unexpected stop')
      expect(stop).toMatchObject({
        level: 'warn',
        category: 'player',
        details: { trackId: '42', unexpectedStop: true },
      })
      expect(
        (stop?.details?.recentEvents as { type: string }[]).map(
          (event) => event.type
        )
      ).toEqual(['playing', 'pause'])
    })

    it('does not report a pause requested by the user', async () => {
      useFakeTimers()
      const { audio, fire } = createAudio()
      renderHook(() => usePlayerEventLog(audio))

      markUserIntent('media-session', 'pause')
      fire('pause')
      act(() => {
        vi.advanceTimersByTime(UNEXPECTED_STOP_WINDOW_MS)
      })

      const entries = await storedEntries()
      expect(findMessage(entries, 'Unexpected stop')).toBeUndefined()
      expect(findMessage(entries, 'User action: pause')).toMatchObject({
        details: { source: 'media-session' },
      })
    })

    it('does not report a pause caused by a track change', async () => {
      useFakeTimers()
      const { audio, fire } = createAudio()
      renderHook(() => usePlayerEventLog(audio))

      fire('pause')
      fire('loadstart')
      act(() => {
        vi.advanceTimersByTime(UNEXPECTED_STOP_WINDOW_MS)
      })

      expect(
        findMessage(await storedEntries(), 'Unexpected stop')
      ).toBeUndefined()
    })

    it('does not report the pause at the end of a track', async () => {
      useFakeTimers()
      const { audio, media, fire } = createAudio()
      renderHook(() => usePlayerEventLog(audio))

      media.ended = true
      fire('pause')
      act(() => {
        vi.advanceTimersByTime(UNEXPECTED_STOP_WINDOW_MS)
      })

      const entries = await storedEntries()
      expect(findMessage(entries, 'Unexpected stop')).toBeUndefined()
      expect(findMessage(entries, 'Paused at the end')).toBeDefined()
    })
  })

  it('records media errors with their code', async () => {
    const { audio, media, fire } = createAudio()
    renderHook(() => usePlayerEventLog(audio))

    media.error = { code: 2, message: 'Network failure' }
    fire('error')

    expect(findMessage(await storedEntries(), 'Media error')).toMatchObject({
      level: 'error',
      details: {
        code: 2,
        codeName: 'MEDIA_ERR_NETWORK',
        errorMessage: 'Network failure',
      },
    })
  })

  it('reports playback still stalled after the stall delay', async () => {
    useFakeTimers()
    const { audio, media, fire } = createAudio()
    renderHook(() => usePlayerEventLog(audio))

    media.paused = false
    media.readyState = HTMLMediaElement.HAVE_CURRENT_DATA
    fire('waiting')
    act(() => {
      vi.advanceTimersByTime(STALL_WARNING_DELAY_MS)
    })

    expect(
      findMessage(await storedEntries(), 'Playback stalled')
    ).toMatchObject({ level: 'warn' })
  })

  it('does not report a stall that recovered', async () => {
    useFakeTimers()
    const { audio, media, fire } = createAudio()
    renderHook(() => usePlayerEventLog(audio))

    media.paused = false
    fire('waiting')
    fire('playing')
    act(() => {
      vi.advanceTimersByTime(STALL_WARNING_DELAY_MS)
    })

    expect(
      findMessage(await storedEntries(), 'Playback stalled')
    ).toBeUndefined()
  })

  describe('app restarts', () => {
    it('reports playback interrupted by a restart', async () => {
      const first = createAudio()
      const { unmount } = renderHook(() => usePlayerEventLog(first.audio))
      first.media.paused = false
      first.fire('playing')
      unmount()

      // The app starts again without the page having been closed.
      const second = createAudio()
      renderHook(() => usePlayerEventLog(second.audio))

      expect(
        findMessage(await storedEntries(), 'Playback was interrupted')
      ).toMatchObject({ level: 'warn', details: { unexpectedStop: true } })
      expect(localStorage.getItem(WAS_PLAYING_STORAGE_KEY)).toBeNull()
    })

    it('does not report a page that was closed during playback', async () => {
      const first = createAudio()
      const { unmount } = renderHook(() => usePlayerEventLog(first.audio))
      first.media.paused = false
      first.fire('playing')
      act(() => {
        window.dispatchEvent(new Event('pagehide'))
      })
      unmount()

      const second = createAudio()
      renderHook(() => usePlayerEventLog(second.audio))

      expect(
        findMessage(await storedEntries(), 'Playback was interrupted')
      ).toBeUndefined()
    })
  })

  it('records nothing when logging is disabled', async () => {
    setLoggingEnabled(false)
    useFakeTimers()
    const { audio, media, fire } = createAudio()
    renderHook(() => usePlayerEventLog(audio))

    media.paused = false
    fire('playing')
    media.paused = true
    fire('pause')
    act(() => {
      vi.advanceTimersByTime(UNEXPECTED_STOP_WINDOW_MS)
    })

    expect(await storedEntries()).toEqual([])
    expect(localStorage.getItem(WAS_PLAYING_STORAGE_KEY)).toBeNull()
  })
})
