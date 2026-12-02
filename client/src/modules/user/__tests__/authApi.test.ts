import {
  isRefreshTokenRejected,
  isSessionOver,
  login,
  logout,
  refreshToken,
} from 'modules/user/authApi'

const mockFetchStatus = (status: number) =>
  vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => new Response(null, { status }))

describe('authApi', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  describe('refreshToken', () => {
    it('shares a single request between concurrent refreshes', async () => {
      const fetchMock = mockFetchStatus(200)

      const results = await Promise.all([refreshToken(), refreshToken()])

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(results[0].error).toBeUndefined()
      expect(results[1]).toBe(results[0])
    })

    it('sends a new request once the previous refresh is over', async () => {
      const fetchMock = mockFetchStatus(200)

      await refreshToken()
      await refreshToken()

      expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    it('returns an error when the refresh token is rejected', async () => {
      mockFetchStatus(400)

      const result = await refreshToken()

      expect(result.status).toBe(400)
      expect(result.error).toBeDefined()
    })

    it('retries once when the server cannot be reached', async () => {
      vi.useFakeTimers()
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockRejectedValueOnce(new TypeError('Failed to fetch'))
        .mockResolvedValueOnce(new Response(null, { status: 200 }))

      const promise = refreshToken()
      await vi.advanceTimersByTimeAsync(1000)
      const result = await promise

      expect(fetchMock).toHaveBeenCalledTimes(2)
      expect(result.error).toBeUndefined()
    })

    it('returns a network error when the server still cannot be reached', async () => {
      vi.useFakeTimers()
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(
        new TypeError('Failed to fetch')
      )

      const promise = refreshToken()
      await vi.advanceTimersByTimeAsync(1000)
      const result = await promise

      expect(result.status).toBe(0)
      expect(result.error).toBeDefined()
      expect(isRefreshTokenRejected(result.status)).toBe(false)
    })
  })

  describe('isRefreshTokenRejected', () => {
    it.each([400, 401])('is true for a %i response', (status) => {
      expect(isRefreshTokenRejected(status)).toBe(true)
    })

    it.each([0, 500, 502])('is false for a %i response', (status) => {
      expect(isRefreshTokenRejected(status)).toBe(false)
    })
  })

  describe('isSessionOver', () => {
    it('is set by a logout and cleared by a successful login', async () => {
      mockFetchStatus(200)

      await logout()
      expect(isSessionOver()).toBe(true)

      vi.restoreAllMocks()
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ id: 1 }), { status: 200 })
      )
      await login('root', 'password')
      expect(isSessionOver()).toBe(false)
    })

    it('is not cleared by a failed login', async () => {
      mockFetchStatus(200)
      await logout()

      vi.restoreAllMocks()
      mockFetchStatus(401)
      await login('root', 'wrong password')

      expect(isSessionOver()).toBe(true)
    })
  })
})
