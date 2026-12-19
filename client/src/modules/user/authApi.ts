/* v8 ignore start */

import constants from 'api/constants'
import i18n from 'i18n/i18n'
import { log } from 'modules/logs/logger'
import { describeError } from 'modules/logs/sanitize'

export type AuthApiResponse<T> = {
  status: number
  data?: T
  error?: string
}

// Set from a logout until the next login. Logging out resets the API state, which refetches the
// queries still mounted (e.g. the current user): their 401 must not trigger a new refresh and logout,
// which would loop.
let sessionOver = false

export const isSessionOver = () => sessionOver

export async function login(
  username: string,
  password: string
): Promise<AuthApiResponse<User>> {
  const response = await fetch(`${constants.BACKEND_BASE_URL}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  })

  if (response.status === 200) {
    sessionOver = false
  }

  return {
    status: response.status,
    data: response.status === 200 ? await response.json() : undefined,
    error:
      response.status === 200
        ? undefined
        : i18n.t('user.login.errors.invalidCredentials'),
  }
}

// Status of a refresh that could not reach the server.
const NETWORK_ERROR_STATUS = 0
// Delay before retrying a refresh that could not reach the server, in ms.
const REFRESH_RETRY_DELAY = 1000

const fetchRefreshToken = () =>
  fetch(`${constants.BACKEND_BASE_URL}/auth/refresh-token`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  })

// The network may not be available yet when the app resumes after being idle, so a refresh that
// cannot reach the server is retried once.
async function requestTokenRefresh(): Promise<AuthApiResponse<undefined>> {
  let response: Response
  try {
    response = await fetchRefreshToken()
  } catch {
    await new Promise((resolve) => setTimeout(resolve, REFRESH_RETRY_DELAY))
    try {
      response = await fetchRefreshToken()
    } catch (error) {
      log.warn('auth', 'Token refresh could not reach the server', {
        error: describeError(error),
      })

      return {
        status: NETWORK_ERROR_STATUS,
        error: i18n.t('common.errors.unknown'),
      }
    }
  }

  if (response.status === 200) {
    log.info('auth', 'Token refreshed')
  } else {
    log.warn('auth', 'Token refresh rejected', { status: response.status })
  }

  return {
    status: response.status,
    data: undefined,
    error:
      response.status === 200
        ? undefined
        : i18n.t('user.login.errors.invalidCredentials'),
  }
}

let pendingRefresh: Promise<AuthApiResponse<undefined>> | undefined

// Requests rejected at the same time (e.g. when the app resumes after being idle) share a single
// refresh, so that the new cookies are only set once.
export function refreshToken() {
  pendingRefresh ??= requestTokenRefresh().finally(() => {
    pendingRefresh = undefined
  })

  return pendingRefresh
}

// The server answers 400 to a missing or invalid refresh token: the session is over. Other failures
// (network, server restarting) are transient and must not log the user out.
export const isRefreshTokenRejected = (status: number) =>
  status === 400 || status === 401

export async function logout() {
  sessionOver = true
  log.info('auth', 'Logging out')
  const response = await fetch(`${constants.BACKEND_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  return {
    status: response.status,
    data: undefined,
    error:
      response.status === 200
        ? undefined
        : i18n.t('user.logout.errors.generic'),
  }
}

export async function createRootUser(
  username: string,
  password: string
): Promise<AuthApiResponse<User>> {
  const response = await fetch(
    `${constants.BACKEND_BASE_URL}/auth/create-root`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    }
  )

  return {
    status: response.status,
    data: undefined,
    error:
      response.status === 200
        ? undefined
        : i18n.t('user.createRoot.errors.generic'),
  }
}
