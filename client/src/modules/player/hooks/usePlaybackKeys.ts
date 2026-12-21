import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import { playerTogglePlayPause } from 'modules/player/store/store'
import { markUserIntent } from 'modules/player/userIntent'

// Inputs on which Space is only a click, like on buttons: they keep the shortcut.
const BUTTON_INPUT_TYPES = ['button', 'submit', 'reset', 'image']

// Widgets that use Space themselves (typing, toggling, selecting an option...).
const SPACE_CONSUMING_ROLES = [
  'checkbox',
  'combobox',
  'listbox',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'radio',
  'searchbox',
  'slider',
  'spinbutton',
  'switch',
  'textbox',
]

function isSpaceUsedByTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  if (target instanceof HTMLInputElement) {
    return !BUTTON_INPUT_TYPES.includes(target.type)
  }

  if (
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  ) {
    return true
  }

  const role = target.getAttribute('role')

  return role !== null && SPACE_CONSUMING_ROLES.includes(role)
}

function isPlayPauseShortcut(e: KeyboardEvent) {
  return (
    e.code === 'Space' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.shiftKey &&
    // A focused component already handled the key.
    !e.defaultPrevented &&
    !isSpaceUsedByTarget(e.target)
  )
}

/**
 * Space toggles play / pause anywhere in the app, also on focused buttons and links: they keep
 * the focus after a mouse click, and Space would click them again. Enter still activates them.
 * Other keys, and Space in form fields, keep their default behavior.
 */
export default function usePlaybackKeys() {
  const dispatch = useAppDispatch()
  // Select only `loading`: the player state changes every second (progress),
  // and this hook runs in the layout, which would re-render the whole app.
  const loading = useAppSelector((state) => state.player.loading)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!isPlayPauseShortcut(e)) {
        return
      }

      // Also prevents the page from scrolling and the focused button from being clicked,
      // including on the repeated events of a held key.
      e.preventDefault()
      // Playback is locked while the next track is being fetched.
      if (!e.repeat && !loading) {
        markUserIntent('keyboard', 'toggle play / pause')
        dispatch(playerTogglePlayPause())
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return function cleanup() {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [dispatch, loading])
}
