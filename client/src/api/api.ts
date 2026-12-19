import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { graphqlRequestBaseQuery } from '@rtk-query/graphql-request-base-query'
import constants from 'api/constants'
import type { ClientError } from 'graphql-request'
import { gql, GraphQLClient } from 'graphql-request'
import {
  isRefreshTokenRejected,
  isSessionOver,
  refreshToken,
} from 'modules/user/authApi'
import { logoutUser } from 'modules/user/services'
import { log } from 'modules/logs/logger'

const operationName = (query: string) =>
  query.match(/\b(?:query|mutation|subscription)\s+(\w+)/)?.[1] ?? 'unknown'

export type GraphQLApiResponse = {
  status: number
  data?: any
  error?: string
}

// Direct client.
const graphQLClient = new GraphQLClient(
  `${constants.BACKEND_BASE_URL}/graphql`,
  { credentials: 'include' }
)

export async function request(
  query: string,
  variables?: { [key: string]: string }
): Promise<GraphQLApiResponse> {
  const response = {
    status: 200,
    data: undefined,
    error: '',
  }

  try {
    response.data = await graphQLClient.request(query, variables)
  } catch (error: any) {
    log.warn('network', 'GraphQL request failed', {
      operation: operationName(query),
      status: error?.response?.status,
      message: error?.message,
    })
    if (error.response.status === 401 && !isSessionOver()) {
      // Try to get a new token.
      const refreshResult = await refreshToken()
      if (!refreshResult.error) {
        // New token has been stored, retry the initial query.
        // @ts-ignore
        response.data = await graphQLClient.request(query, variables)
      } else {
        response.status = refreshResult.status
        response.error = refreshResult.error
        if (isRefreshTokenRejected(refreshResult.status)) {
          await logoutUser()
        }
      }
    } else {
      response.status = error.response.status
      response.error = JSON.stringify(error, undefined, 2)
    }
  }

  return response
}

// Client for RTK Queries
const baseQuery = graphqlRequestBaseQuery<
  Partial<ClientError> & { errorCode: string }
>({
  // @ts-ignore
  client: graphQLClient,
  // @ts-ignore TODO: fix this
  customErrors: ({ name, stack, response }) => {
    if (!response?.status.toString().startsWith('2')) {
      // This is a server error, not a GraphQL error.
      return {
        name: 'Request or server error',
        message: response.error,
        errorCode: response.status.toString(),
        stack,
      }
    }

    if (response?.errors?.length) {
      const error = response.errors[0]

      return {
        name,
        message: error.message,
        errorCode: (error.extensions?.code as string) || 'unknown_error',
        stack,
      }
    }

    return {
      name: name,
      message: 'Unknown error',
      errorCode: 'unknown_error',
      stack,
    }
  },
})

const baseQueryWithReauth: (...args: any[]) => Promise<any> = async (
  ...args: any[]
) => {
  // @ts-ignore
  let result = await baseQuery(...args)

  if (result.error && result.error.errorCode === '401' && !isSessionOver()) {
    // Try to get a new token.
    const refreshResult = await refreshToken()
    if (!refreshResult.error) {
      // New token has been stored, retry the initial query.
      // @ts-ignore
      result = await baseQuery(...args)
    } else if (isRefreshTokenRejected(refreshResult.status)) {
      await logoutUser()
    }
  }

  if (result.error) {
    log.warn('network', 'API request failed', {
      endpoint: args[1]?.endpoint,
      code: result.error.errorCode,
      message: result.error.message,
    })
  }

  return result
}

export const graphqlAPISlice = createApi({
  reducerPath: 'graphqlApi',
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
  tagTypes: ['Auth'],
})

export const restAPISlice = createApi({
  reducerPath: 'restApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${constants.BACKEND_BASE_URL}`,
  }),
  endpoints: () => ({}),
})

export const getSettings = () => {
  const getSettingsQuery = gql`
    query getSettingsQuery {
      settings {
        libraryPath
        coversPreferredSource
        disableLibrarySettings
        version
        libraryLastUpdated
      }
    }
  `

  return request(getSettingsQuery)
}
