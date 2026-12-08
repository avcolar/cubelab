const KEY = 'cubelab.timer.times'

function isEntry (entry) {
  return entry !== null && typeof entry === 'object' &&
    Number.isFinite(entry.id) && Number.isFinite(entry.ms) && entry.ms >= 0
}

/**
 * Reads the saved times. Returns [] when nothing is saved, the data is corrupt
 * or storage is unavailable.
 * @param {Pick<Storage, 'getItem'>} [storage]
 * @returns {{id: number, ms: number}[]}
 */
export function loadTimes (storage = globalThis.localStorage) {
  try {
    const data = JSON.parse(storage.getItem(KEY))
    return Array.isArray(data) && data.every(isEntry) ? data.map(({ id, ms }) => ({ id, ms })) : []
  } catch {
    return []
  }
}

/**
 * Saves the times; failures (quota, private mode) are ignored.
 * @param {{id: number, ms: number}[]} times
 * @param {Pick<Storage, 'setItem'>} [storage]
 */
export function saveTimes (times, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(times))
  } catch {
    // Persistence is best effort.
  }
}
