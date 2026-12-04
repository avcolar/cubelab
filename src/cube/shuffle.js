import { ALLOWED_TURNS, FACE_NAMES } from './constants.js'

/**
 * Generates random moves with no face repeated on consecutive moves.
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
  let previousFace = null
  for (let i = 0; i < count; i += 1) {
    const candidates = previousFace === null
      ? FACE_NAMES
      : FACE_NAMES.filter((face) => face !== previousFace)
    const face = candidates[Math.floor(random() * candidates.length)]
    const turns = ALLOWED_TURNS[Math.floor(random() * ALLOWED_TURNS.length)]
    moves.push({ face, turns })
    previousFace = face
  }
  return moves
}