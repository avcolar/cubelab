export const FLICK_LIMITS = Object.freeze({
  maxDurationMs: 300,
  minDistancePx: 48,
  minSpeedPxPerMs: 0.4
})

/**
 * Classifies a finished one-finger gesture on empty space as a flick.
 * @param {Object} input
 * @param {number} input.dx horizontal travel in pixels (positive is right)
 * @param {number} input.dy vertical travel in pixels (positive is down)
 * @param {number} input.durationMs time from touch down to release
 * @param {typeof FLICK_LIMITS} [limits]
 * @returns {'up'|'down'|'left'|'right'|null} null when the gesture is not a flick
 * @throws {TypeError} when an input is not a finite number
 */
export function classifyFlick ({ dx, dy, durationMs }, limits = FLICK_LIMITS) {
  if (![dx, dy, durationMs].every(Number.isFinite)) {
    throw new TypeError('Flick inputs must be finite numbers.')
  }
  const distance = Math.hypot(dx, dy)
  if (
    durationMs <= 0 ||
    durationMs > limits.maxDurationMs ||
    distance < limits.minDistancePx ||
    distance / durationMs < limits.minSpeedPxPerMs
  ) {
    return null
  }
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx > 0 ? 'right' : 'left'
  }
  return dy > 0 ? 'down' : 'up'
}