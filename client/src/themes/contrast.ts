// WCAG 2 contrast helpers. Colors are 6-digit hex strings (#rrggbb).

// Minimum contrast ratio of normal text (WCAG AA).
export const MIN_TEXT_CONTRAST = 4.5

const toRgb = (hex: string) =>
  [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16))

const toHex = (rgb: number[]) =>
  `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`

function relativeLuminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((value) => {
    const channel = value / 255

    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(first: string, second: string) {
  const [lighter, darker] = [
    relativeLuminance(first),
    relativeLuminance(second),
  ].sort((a, b) => b - a)

  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Black or white, whichever is the most readable over the background.
 */
export function readableTextColor(background: string) {
  return contrastRatio('#000000', background) >=
    contrastRatio('#ffffff', background)
    ? '#000000'
    : '#ffffff'
}

/**
 * Mixes two colors, `amount` being the proportion of the second one.
 */
export function mix(first: string, second: string, amount: number) {
  const from = toRgb(first)
  const to = toRgb(second)

  return toHex(from.map((value, index) => value + (to[index] - value) * amount))
}

/**
 * Lightens the color on a dark background, or darkens it on a light one,
 * until it reaches the given contrast ratio.
 */
export function ensureContrast(
  color: string,
  background: string,
  minRatio = MIN_TEXT_CONTRAST
) {
  const target = relativeLuminance(background) < 0.5 ? '#ffffff' : '#000000'
  let result = color
  let amount = 0

  // Stops at white or black if the ratio can't be reached.
  while (contrastRatio(result, background) < minRatio && result !== target) {
    amount = Math.min(amount + 0.05, 1)
    result = mix(color, target, amount)
  }

  return result
}
