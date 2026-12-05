import { formatMoves, invertMove, parseNotation } from '../cube/index.js'

/**
 * Returns the inverse of a move sequence: reversed, with each move inverted.
 * @param {{face: string, turns: number}[]} moves
 * @returns {{face: string, turns: number}[]}
 */
export function invertMoves (moves) {
  return [...moves].reverse().map(invertMove)
}

/**
 * Inverts an algorithm written as text.
 * @param {string} text for example "R U R' U'"
 * @returns {string} for example "U R U' R'"
 * @throws {NotationError} when the text contains an unsupported token
 */
export function invertNotation (text) {
  return formatMoves(invertMoves(parseNotation(text)))
}