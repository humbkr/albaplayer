import { buildTheme, themeSettingsFromLegacyName } from 'themes'
import { highlightColors } from 'themes/highlightColors'
import type { HighlightColorId } from 'themes/highlightColors'

describe('themes', () => {
  describe('buildTheme', () => {
    it('builds a dark theme with the highlight color', () => {
      const theme = buildTheme('dark', 'orange')

      expect(theme.isDark).toBe(true)
      expect(theme.colors.background).toBe('#323638')
      expect(theme.colors.elementHighlightFocus).toBe('#e96a38')
      expect(theme.colors.buttonBackground).toBe('#e96a38')
      expect(theme.colors.buttonBackgroundHover).toBe('#f97c4b')
      expect(theme.buttons.backgroundColor).toBe('#e96a38')
      expect(theme.player.buttons.colorEnabled).toBe('#e96a38')
    })

    it('uses the light tone of the highlight color for focused elements in light mode', () => {
      const theme = buildTheme('light', 'teal')

      expect(theme.isDark).toBe(false)
      expect(theme.colors.background).toBe('#f3f3f3')
      expect(theme.colors.elementHighlightFocus).toBe('#00bdab')
      expect(theme.colors.buttonBackground).toBe('#019a8b')
    })

    it('falls back to the default highlight color for an unknown id', () => {
      const theme = buildTheme('dark', 'unknown' as HighlightColorId)

      expect(theme.colors.buttonBackground).toBe(highlightColors.teal.main)
    })
  })

  describe('themeSettingsFromLegacyName', () => {
    it.each([
      ['default', { mode: 'dark', highlight: 'teal', highContrast: false }],
      [
        'darkOrange',
        { mode: 'dark', highlight: 'orange', highContrast: false },
      ],
      ['light', { mode: 'light', highlight: 'teal', highContrast: false }],
      ['unknown', { mode: 'dark', highlight: 'teal', highContrast: false }],
    ])('converts the "%s" theme', (name, expected) => {
      expect(themeSettingsFromLegacyName(name)).toEqual(expected)
    })
  })
})
