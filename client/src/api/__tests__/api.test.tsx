import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { renderHook, waitFor } from '@testing-library/react'
import { store } from 'store/store'
import { useGetUserQuery } from 'modules/user/api'

// Name of the backend endpoint called, e.g. "/graphql" or "/auth/logout".
const endpoint = (url: unknown) =>
  String(url).match(/\/(graphql|auth\/[a-z-]+)/)?.[0]

function Wrapper({ children }: { children: ReactNode }) {
  return <Provider store={store}>{children}</Provider>
}

describe('graphql API', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('logs out once and stops when there is no session', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (url) => {
        // Breaks a refresh loop, so that the test fails instead of running forever.
        if (fetchMock.mock.calls.length > 10) {
          throw new TypeError('Failed to fetch')
        }

        switch (endpoint(url)) {
          case '/auth/refresh-token':
            return new Response(null, { status: 400 })
          case '/auth/logout':
            return new Response(null, { status: 200 })
          default:
            return new Response('No authentication token found', {
              status: 401,
            })
        }
      })

    const { result } = renderHook(() => useGetUserQuery(), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
    // Give a looping refetch the time to show up.
    await new Promise((resolve) => setTimeout(resolve, 100))

    // The query refetched after the logout is not refreshed again.
    expect(fetchMock.mock.calls.map(([url]) => endpoint(url))).toEqual([
      '/graphql',
      '/auth/refresh-token',
      '/auth/logout',
      '/graphql',
    ])
    expect(result.current.data).toBeUndefined()
  })
})
