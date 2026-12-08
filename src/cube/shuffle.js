import { ALLOWED_TURNS, FACE_NAMES, SHUFFLE_MOVE_NAMES } from './constants.js'

/**
 * Generates random moves (faces and middle slices) with no move name repeated
 * on consecutive moves.
 * @param {number} [count] number of moves, a non-negative integer
 * @param {() => number} [random] returns a value in [0, 1)
 * @param {boolean} [facesOnly] only outer faces (no M/E/S slices)
 * @returns {{face: string, turns: number}[]}
 * @throws {TypeError} when count is not a non-negative integer
 */
export function generateShuffle (count = 20, random = Math.random, facesOnly = false) {
  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError('Shuffle count must be a non-negative integer.')
  }
  const names = facesOnly ? FACE_NAMES : SHUFFLE_MOVE_NAMES
  const moves = []
  let previousName = null
  for (let i = 0; i < count; i += 1) {
    const candidates = previousName === null
      ? names
      : names.filter((name) => name !== previousName)
    const face = candidates[Math.floor(random() * candidates.length)]
    const turns = ALLOWED_TURNS[Math.floor(random() * ALLOWED_TURNS.length)]
    moves.push({ face, turns })
    previousName = face
  }
  return moves
}