// Load the store before the slice to avoid a circular import.
import 'store/store'
import {
  initialState,
  setScanErrors,
  settingsSlice,
  updateLibrary,
} from 'modules/settings/store'

const reducer = settingsSlice.reducer

describe('settings store', () => {
  it('stores the scan errors', () => {
    const state = reducer(
      initialState,
      setScanErrors(['open /music/private: permission denied'])
    )

    expect(state.library.scanErrors).toEqual([
      'open /music/private: permission denied',
    ])
  })

  it('clears the scan errors when a new scan is launched', () => {
    const stateWithErrors = reducer(
      initialState,
      setScanErrors(['open /music/private: permission denied'])
    )

    const state = reducer(
      stateWithErrors,
      updateLibrary.pending('requestId', undefined)
    )

    expect(state.library.scanErrors).toEqual([])
    expect(state.library.isUpdating).toBe(true)
  })

  it('flags the scan as starting until the server has registered it', () => {
    const startingState = reducer(
      initialState,
      updateLibrary.pending('requestId', undefined)
    )
    expect(startingState.library.isStartingScan).toBe(true)

    const startedState = reducer(
      startingState,
      updateLibrary.fulfilled(undefined, 'requestId', undefined)
    )
    expect(startedState.library.isStartingScan).toBe(false)
    expect(startedState.library.isUpdating).toBe(true)

    const failedState = reducer(
      startingState,
      updateLibrary.rejected(
        new Error('library currently updating'),
        'requestId',
        undefined
      )
    )
    expect(failedState.library.isStartingScan).toBe(false)
    expect(failedState.library.isUpdating).toBe(false)
  })
})
