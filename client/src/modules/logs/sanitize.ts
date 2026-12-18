export type LogDetails = Record<string, unknown>

const MAX_STRING_LENGTH = 500
const MAX_ARRAY_LENGTH = 50
const MAX_DEPTH = 4
// Credentials must never end up in the logs, which can be exported.
const SENSITIVE_KEY = /token|cookie|password|secret|authorization/i

function sanitizeValue(value: unknown, depth: number): unknown {
  if (value === null || value === undefined) {
    return value
  }

  if (typeof value === 'string') {
    return value.length > MAX_STRING_LENGTH
      ? `${value.slice(0, MAX_STRING_LENGTH)}…`
      : value
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value
  }

  if (value instanceof Error) {
    return sanitizeValue(
      { name: value.name, message: value.message, stack: value.stack },
      depth
    )
  }

  if (depth >= MAX_DEPTH) {
    return '[…]'
  }

  if (Array.isArray(value)) {
    return value
      .slice(0, MAX_ARRAY_LENGTH)
      .map((item) => sanitizeValue(item, depth + 1))
  }

  if (typeof value === 'object') {
    const result: LogDetails = {}
    for (const [key, item] of Object.entries(value)) {
      if (SENSITIVE_KEY.test(key)) {
        continue
      }
      result[key] = sanitizeValue(item, depth + 1)
    }

    return result
  }

  // Functions, symbols, bigints: not useful in logs.
  return String(value)
}

/**
 * Makes log details safe to store and export: plain values only, long
 * strings and arrays truncated, and credential fields removed.
 */
export function sanitizeDetails(details: LogDetails): LogDetails {
  return sanitizeValue(details, 0) as LogDetails
}

/**
 * Turns anything thrown into loggable details.
 */
export function describeError(error: unknown): LogDetails {
  if (error instanceof Error) {
    return { name: error.name, message: error.message, stack: error.stack }
  }

  return { value: String(error) }
}
