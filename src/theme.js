/**
 * PROVISIONAL colour theme. These values are placeholders and are not
 * confirmed to match any reference site. Edit this file only.
 * Three.js colours are hex numbers; glass values are CSS strings.
 */
export const THEME = Object.freeze({
  background: 0x121418,
  plastic: 0x25272e,
  crossMuted: 0x1b1d22,
  patternMuted: 0x8a8f98,
  patternArrow: 0x000000,
  stickers: Object.freeze({
    U: 0xffffff,
    D: 0xffd600,
    F: 0x0f9d58,
    B: 0x4285f4,
    R: 0xdb4437,
    L: 0xff8f00
  }),
  gridLine: 0x000000,
  glassLine: 0xffffff,
  glass: Object.freeze({
    background: '#343840',
    backgroundOn: '#606672',
    border: 'rgba(255, 255, 255, 0.28)',
    foreground: '#ffffff',
    radius: '12px'
  })
})

/** @param {number} hex a 24-bit colour, for example 0x121418 */
export function toCssColor (hex) {
  return `#${hex.toString(16).padStart(6, '0')}`
}