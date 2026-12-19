import {
  clearLogs,
  flushLogs,
  getLogEntries,
  isLoggingEnabled,
  log,
  LOGS_ENABLED_STORAGE_KEY,
  MAX_LOG_AGE_MS,
  MAX_LOG_ENTRIES,
  setLoggingEnabled,
  subscribeToLogs,
} from 'modules/logs/logger'

describe('logger', () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    setLoggingEnabled(false)
    await clearLogs()
  })

  it('is disabled by default and records nothing', async () => {
    expect(isLoggingEnabled()).toBe(false)

    log.error('error', 'Something failed')

    expect(await getLogEntries()).toEqual([])
  })

  describe('when enabled', () => {
    beforeEach(() => {
      setLoggingEnabled(true)
    })

    it('remembers the setting on this device', () => {
      expect(isLoggingEnabled()).toBe(true)
      expect(localStorage.getItem(LOGS_ENABLED_STORAGE_KEY)).toBe('true')

      setLoggingEnabled(false)

      expect(localStorage.getItem(LOGS_ENABLED_STORAGE_KEY)).toBeNull()
    })

    it('records entries, newest first', async () => {
      log.info('player', 'First', { position: 1 })
      log.warn('network', 'Second')
      log.error('error', 'Third')

      const entries = await getLogEntries()

      expect(entries.map((entry) => entry.message)).toEqual([
        'Third',
        'Second',
        'First',
      ])
      expect(entries[2]).toMatchObject({
        level: 'info',
        category: 'player',
        message: 'First',
        details: { position: 1 },
      })
      expect(entries[2].timestamp).toEqual(expect.any(Number))
    })

    it('writes entries in batches, shortly after they are logged', async () => {
      const listener = vi.fn()
      const unsubscribe = subscribeToLogs(listener)

      log.info('player', 'Batched')
      expect(listener).not.toHaveBeenCalled()

      await vi.waitFor(() => expect(listener).toHaveBeenCalled(), {
        timeout: 3000,
      })
      unsubscribe()
      expect((await getLogEntries())[0].message).toBe('Batched')
    })

    it('stops recording when disabled, and keeps existing entries', async () => {
      log.info('player', 'Kept')
      await flushLogs()

      setLoggingEnabled(false)
      log.info('player', 'Not recorded')

      expect((await getLogEntries()).map((entry) => entry.message)).toEqual([
        'Kept',
      ])
    })

    it('removes entries older than the maximum age', async () => {
      const now = Date.now()
      const dateNow = vi.spyOn(Date, 'now')
      dateNow.mockReturnValue(now - MAX_LOG_AGE_MS - 1000)
      log.info('player', 'Too old')
      await flushLogs()

      dateNow.mockReturnValue(now)
      log.info('player', 'Recent')

      expect((await getLogEntries()).map((entry) => entry.message)).toEqual([
        'Recent',
      ])
    })

    it('keeps at most the maximum number of entries, dropping the oldest', async () => {
      for (let i = 0; i <= MAX_LOG_ENTRIES; i++) {
        log.info('player', `Entry ${i}`)
      }

      const entries = await getLogEntries()

      expect(entries).toHaveLength(MAX_LOG_ENTRIES)
      expect(entries[0].message).toBe(`Entry ${MAX_LOG_ENTRIES}`)
      expect(entries.at(-1)?.message).toBe('Entry 1')
    })

    it('never stores credentials, and truncates long values', async () => {
      log.error('auth', 'Sanitized', {
        status: 401,
        refreshToken: 'secret-value',
        headers: { Authorization: 'Bearer abc', accept: 'json' },
        body: 'x'.repeat(2000),
        error: new Error('Boom'),
      })

      const [entry] = await getLogEntries()

      expect(entry.details).toMatchObject({
        status: 401,
        headers: { accept: 'json' },
        error: { name: 'Error', message: 'Boom' },
      })
      expect(JSON.stringify(entry.details)).not.toMatch(
        /secret-value|Bearer abc/
      )
      expect((entry.details?.body as string).length).toBeLessThan(600)
    })

    it('clears all entries', async () => {
      log.info('player', 'Cleared')
      await flushLogs()

      await clearLogs()

      expect(await getLogEntries()).toEqual([])
    })
  })
})
