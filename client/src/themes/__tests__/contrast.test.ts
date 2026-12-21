import { buildTheme } from 'themes'
import type { ColorScheme } from 'themes'
import {
  contrastRatio,
  ensureContrast,
  MIN_TEXT_CONTRAST,
  mix,
} from 'themes/contrast'
import { highlightColors } from 'themes/highlightColors'
import type { HighlightColorId } from 'themes/highlightColors'

// Minimum contrast ratio of icons and large texts (WCAG AA).
const MIN_NON_TEXT_CONTRAST = 3

describe('contrast helpers', () => {
  it('computes the WCAG contrast ratio', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1)
  })

  it('mixes two colors', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080')
  })

  it('lightens a color on a dark background until it is readable', () => {
    const color = ensureContrast('#5c6bc0', '#323638')

    expect(contrastRatio(color, '#323638')).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST
    )
  })

  it('darkens a color on a light background until it is readable', () => {
    const color = ensureContrast('#00bdab', '#f3f3f3')

    expect(contrastRatio(color, '#f3f3f3')).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST
    )
  })
})

describe('high contrast themes', () => {
  const cases = (['dark', 'light'] as ColorScheme[]).flatMap((scheme) =>
    (Object.keys(highlightColors) as HighlightColorId[]).map(
      (highlight) => [scheme, highlight] as const
    )
  )

  it.each(cases)('keeps every text readable (%s, %s)', (scheme, highlight) => {
    const { colors, buttons, player } = buildTheme(scheme, highlight, true)

    const textPairs: [string, string][] = [
      [colors.textPrimary, colors.background],
      [colors.textSecondary, colors.background],
      [colors.textPrimary, colors.elementHighlight],
      [colors.textSecondary, colors.elementHighlight],
      [colors.highlightText, colors.background],
      [colors.elementHighlightFocusTextPrimary, colors.elementHighlightFocus],
      [colors.elementHighlightFocusTextColor, colors.elementHighlightFocus],
      [colors.sidebarTextPrimaryHover, colors.elementHighlightFocus],
      [buttons.color, buttons.backgroundColor],
      [buttons.color, buttons.backgroundColorHover],
      // Selects and flat buttons draw their texts over the page background.
      [buttons.backgroundColor, colors.background],
      [buttons.backgroundColorHover, colors.background],
      [buttons.backgroundColor, colors.selectOptionBackgroundHover],
      [colors.contextMenuItemHoverText, colors.contextMenuItemHoverBackground],
    ]
    textPairs.forEach(([text, background]) => {
      expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(
        MIN_TEXT_CONTRAST
      )
    })

    expect(
      contrastRatio(player.buttons.colorEnabled, colors.sidebarBackground)
    ).toBeGreaterThanOrEqual(MIN_NON_TEXT_CONTRAST)
  })
})

describe('disabled buttons', () => {
  it.each([
    ['dark', false],
    ['light', false],
    ['dark', true],
    ['light', true],
  ] as const)(
    'keep a readable text (%s, high contrast: %s)',
    (scheme, highContrast) => {
      const { buttons } = buildTheme(scheme, 'teal', highContrast)

      expect(
        contrastRatio(buttons.colorDisabled, buttons.backgroundColorDisabled)
      ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST)
    }
  )
})
