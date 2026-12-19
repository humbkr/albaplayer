import { log } from 'modules/logs/logger'

export type UserIntentSource = 'ui' | 'keyboard' | 'media-session' | 'queue'

export type UserIntent = {
  source: UserIntentSource
  action: string
  time: number
}

let lastIntent: UserIntent | null = null

/**
 * Records a playback action requested by the user, so that a stop following
 * it is not reported as unexpected. Media session actions include headset
 * buttons and media keys.
 */
export function markUserIntent(source: UserIntentSource, action: string) {
  lastIntent = { source, action, time: Date.now() }
  log.info('player', `User action: ${action}`, { source })
}

export function getLastUserIntent() {
  return lastIntent
}
