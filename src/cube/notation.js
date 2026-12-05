import { ALLOWED_TURNS, MOVE_NAMES } from './constants.js'

/** Raised when a notation string contains an unsupported token. */
export class NotationError extends Error {
  constructor (message, token) {
    super(message)
    this.name = 'NotationError'
    this.token = token
  }
}

// Move letter (face, slice, whole-cube rotation or wide move), optionally
// followed by 2, an ASCII apostrophe or U+2019.
const TOKEN_PATTERN = /^([UDLRFBMESxyzudlrfb])(2|'|\u2019)?$/

/**
 * @param {*} move
 * @returns {boolean} true when move is { face, turns } with permitted values.
 */
export function isValidMove (move) {
  return typeof move === 'object' &&
    move !== null &&
    MOVE_NAMES.includes(move.face) &&
    ALLOWED_TURNS.includes(move.turns)
}

function parseToken (token) {
  const match = TOKEN_PATTERN.exec(token)
  if (match === null) {
    throw new NotationError(`Unrecognised move token: "${token}".`, token)
  }
  const face = match[1]
  const modifier = match[2]
  let turns = 1
  if (modifier === '2') {
    turns = 2
  } else if (modifier !== undefined) {
    turns = -1
  }
  return { face, turns }
}

/**
 * Parses whitespace-separated twist notation, for example "R U R' U'".
 * @param {string} text
 * @returns {{face: string, turns: number}[]}
 * @throws {TypeError} when text is not a string
 * @throws {NotationError} when a token is not supported
 */
export function parseNotation (text) {
  if (typeof text !== 'string') {
    throw new TypeError('Notation must be a string.')
  }
  const trimmed = text.trim()
  if (trimmed === '') {
    return []
  }
  return trimmed.split(/\s+/).map(parseToken)
}

/**
 * @param {{face: string, turns: number}} move
 * @returns {string} for example "R", "R2" or "R'".
 */
export function formatMove (move) {
  if (!isValidMove(move)) {
    throw new TypeError(`Invalid move: ${JSON.stringify(move)}`)
  }
  if (move.turns === 2) {
    return `${move.face}2`
  }
  return move.turns === 1 ? move.face : `${move.face}'`
}

/**
 * @param {{face: string, turns: number}[]} moves
 * @returns {string}
 */
export function formatMoves (moves) {
  return moves.map(formatMove).join(' ')
}

/**
 * Returns the inverse of a move. A half turn is its own inverse.
 * @param {{face: string, turns: number}} move
 * @returns {{face: string, turns: number}}
 */
export function invertMove (move) {
  if (!isValidMove(move)) {
    throw new TypeError(`Invalid move: ${JSON.stringify(move)}`)
  }
  return { face: move.face, turns: move.turns === 2 ? 2 : -move.turns }
}