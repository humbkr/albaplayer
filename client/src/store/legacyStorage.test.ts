import { migrateLegacyStorage } from 'store/legacyStorage'

describe('migrateLegacyStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns the legacy theme and removes the legacy keys', () => {
    localStorage.setItem(
      'persist:root',
      JSON.stringify({
        settings: JSON.stringify({ theme: 'dark', library: {} }),
        _persist: JSON.stringify({ version: -1, rehydrated: true }),
      })
    )
    localStorage.setItem('persist:library', '{"tracks":"{}"}')
    localStorage.setItem('persist:player', '{"volume":"1"}')

    expect(migrateLegacyStorage()).toBe('dark')
    expect(localStorage.getItem('persist:root')).toBeNull()
    expect(localStorage.getItem('persist:library')).toBeNull()
    // Other keys are left untouched.
    expect(localStorage.getItem('persist:player')).toBe('{"volume":"1"}')
  })

  it('returns nothing when there is no legacy data', () => {
    expect(migrateLegacyStorage()).toBeUndefined()
  })

  it('ignores corrupted legacy data', () => {
    localStorage.setItem('persist:root', 'not json')

    expect(migrateLegacyStorage()).toBeUndefined()
    expect(localStorage.getItem('persist:root')).toBeNull()
  })
})
