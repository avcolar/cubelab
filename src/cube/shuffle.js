import { ALLOWED_TURNS, SHUFFLE_MOVE_NAMES } from './constants.js'

/**
 * Generates random moves (faces and middle slices) with no move name repeated
 * on consecutive moves.
 * @param {number} [count] number of moves, a non-negative integer
 * @param {() => number} [random] returns a value in [0, 1)
 * @returns {{face: string, turns: number}[]}
 * @throws {TypeError} when count is not a non-negative integer
 */
export function generateShuffle (count = 20, random = Math.random) {
  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError('Shuffle count must be a non-negative integer.')
  }
  const moves = []
  let previousName = null
  for (let i = 0; i < count; i += 1) {
    const candidates = previousName === null
      ? SHUFFLE_MOVE_NAMES
      : SHUFFLE_MOVE_NAMES.filter((name) => name !== previousName)
    const face = candidates[Math.floor(random() * candidates.length)]
    const turns = ALLOWED_TURNS[Math.floor(random() * ALLOWED_TURNS.length)]
    moves.push({ face, turns })
    previousName = face
  }
  return moves
}