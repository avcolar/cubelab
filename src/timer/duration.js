/**
 * Formats a duration for the stopwatch: "s.cc" below one minute, "m:ss.cc" after.
 * Centiseconds are truncated, not rounded.
 * @param {number} ms a non-negative number of milliseconds
 * @returns {string}
 * @throws {TypeError} when ms is not a finite non-negative number
 */
export function formatDuration (ms) {
  if (!Number.isFinite(ms) || ms < 0) {
    throw new TypeError('Duration must be a finite, non-negative number of milliseconds.')
  }
  const totalCentis = Math.floor(ms / 10)
  const centis = String(totalCentis % 100).padStart(2, '0')
  const totalSeconds = Math.floor(totalCentis / 100)
  const seconds = totalSeconds % 60
  const minutes = Math.floor(totalSeconds / 60)
  if (minutes === 0) {
    return `${seconds}.${centis}`
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}.${centis}`
}

/** A stop sooner than this after the start is treated as an accidental touch. */
export const MIN_STOP_MS = 150

/** @param {number} elapsedMs time since the timer started */
export function isValidStop (elapsedMs) {
  return elapsedMs >= MIN_STOP_MS
}
