import {
  installAppLogging,
  reactRootLoggingOptions,
} from 'modules/logs/appLogging'
import {
  clearLogs,
  getLogEntries,
  setLoggingEnabled,
} from 'modules/logs/logger'

function dispatchUnhandledRejection(reason: unknown) {
  const event = new Event('unhandledrejection')
  Object.assign(event, { reason })
  window.dispatchEvent(event)
}

describe('app logging', () => {
  beforeAll(() => {
    installAppLogging()
  })

  afterEach(async () => {
    setLoggingEnabled(false)
    await clearLogs()
  })

  describe('when enabled', () => {
    beforeEach(() => {
      setLoggingEnabled(true)
    })

    it('records uncaught errors', async () => {
      window.dispatchEvent(
        new ErrorEvent('error', {
          message: 'Boom',
          error: new TypeError('Boom'),
        })
      )

      const [entry] = await getLogEntries()

      expect(entry).toMatchObject({
        level: 'error',
        category: 'error',
        message: 'Uncaught error',
        details: { message: 'Boom', error: { name: 'TypeError' } },
      })
    })

    it('records unhandled promise rejections', async () => {
      dispatchUnhandledRejection(new Error('Rejected'))

      const [entry] = await getLogEntries()

      expect(entry).toMatchObject({
        level: 'error',
        message: 'Unhandled promise rejection',
        details: { reason: { message: 'Rejected' } },
      })
    })

    it('records the browser going offline', async () => {
      window.dispatchEvent(new Event('offline'))

      const [entry] = await getLogEntries()

      expect(entry).toMatchObject({
        level: 'warn',
        category: 'network',
        message: 'Browser is offline',
      })
    })

    it('records render errors, and still reports them in the console', async () => {
      const consoleError = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {})
      const error = new Error('Render failed')

      reactRootLoggingOptions.onUncaughtError?.(error, {
        componentStack: '\n    in Player',
      })

      const [entry] = await getLogEntries()
      expect(entry).toMatchObject({
        level: 'error',
        message: 'Uncaught render error',
        details: {
          error: { message: 'Render failed' },
          componentStack: '\n    in Player',
        },
      })
      expect(consoleError).toHaveBeenCalledWith(error)
      consoleError.mockRestore()
    })
  })

  it('records nothing when disabled', async () => {
    window.dispatchEvent(new ErrorEvent('error', { message: 'Boom' }))
    dispatchUnhandledRejection(new Error('Rejected'))
    window.dispatchEvent(new Event('offline'))

    expect(await getLogEntries()).toEqual([])
  })
})
