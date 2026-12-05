import { parseNotation } from '../cube/index.js'
import { invertMoves } from './algorithm.js'

/**
 * For each colour: the face it sits on in the standard solved cube (white U,
 * yellow D, green F, blue B, red R, orange L) and the whole-cube rotation that
 * puts that colour on the bottom face.
 */
export const CROSS_COLOURS = Object.freeze([
  Object.freeze({ id: 'white', label: 'White', face: 'U', moves: Object.freeze([{ face: 'z', turns: 2 }]) }),
  Object.freeze({ id: 'yellow', label: 'Yellow', face: 'D', moves: Object.freeze([]) }),
  Object.freeze({ id: 'green', label: 'Green', face: 'F', moves: Object.freeze([{ face: 'x', turns: -1 }]) }),
  Object.freeze({ id: 'blue', label: 'Blue', face: 'B', moves: Object.freeze([{ face: 'x', turns: 1 }]) }),
  Object.freeze({ id: 'red', label: 'Red', face: 'R', moves: Object.freeze([{ face: 'z', turns: 1 }]) }),
  Object.freeze({ id: 'orange', label: 'Orange', face: 'L', moves: Object.freeze([{ face: 'z', turns: -1 }]) })
])

/**
 * @param {string} id a colour id such as 'white'
 * @returns {typeof CROSS_COLOURS[number]}
 * @throws {TypeError} for an unknown id
 */
export function getCrossColour (id) {
  const found = CROSS_COLOURS.find((colour) => colour.id === id)
  if (found === undefined) {
    throw new TypeError(`Unknown cross colour: ${String(id)}`)
  }
  return found
}

/** Whole-cube rotation moves that put the chosen colour on the bottom face. */
export function orientationMoves (id) {
  return getCrossColour(id).moves.map((move) => ({ ...move }))
}

/**
 * Moves applied instantly to a solved cube to show a case: first the rotation
 * that puts the cross colour on the bottom, then the inverse of the solution.
 * @param {string} id cross colour id
 * @param {string} solution the case solution, in notation
 */
export function buildInitialMoves (id, solution) {
  return [...orientationMoves(id), ...invertMoves(parseNotation(solution))]
}