import type React from 'react'
import { useRef } from 'react'

export const DOUBLE_TAP_DELAY = 300

/**
 * Calls the callback on a mouse double click and on a touch double tap.
 *
 * Touch browsers don't reliably turn a double tap into a dblclick event (iOS Safari doesn't), so
 * taps are detected from pointerup events. They are listened to in the capture phase so the
 * returned handlers can be spread next to the useLongPress ones without overriding them.
 */
export default function useDoubleClick(callback: () => void) {
  const lastTapTime = useRef<number | null>(null)
  const lastPointerType = useRef<string | null>(null)

  const onPointerUpCapture = (event: React.PointerEvent<HTMLElement>) => {
    // Events from portals (e.g. the actions menu) bubble through the React tree: ignore them.
    if (!event.currentTarget.contains(event.target as Node)) {
      return
    }

    lastPointerType.current = event.pointerType
    if (event.pointerType !== 'touch') {
      return
    }

    const now = Date.now()
    const isDoubleTap =
      lastTapTime.current !== null &&
      now - lastTapTime.current <= DOUBLE_TAP_DELAY

    if (isDoubleTap) {
      lastTapTime.current = null
      callback()
    } else {
      lastTapTime.current = now
    }
  }

  const onDoubleClick = () => {
    // Some touch browsers also fire dblclick after a double tap, already handled on pointerup.
    if (lastPointerType.current === 'touch') {
      return
    }

    callback()
  }

  return { onDoubleClick, onPointerUpCapture }
}
