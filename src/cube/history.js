import { invertMove, isValidMove } from './notation.js'

/**
 * Creates a move history used by Undo.
 * undo() removes the last move and returns its inverse. The caller applies
 * that inverse without pushing it, so Undo is not itself recorded.
 */
export function createHistory () {
  const moves = []
  return {
    get length () {
      return moves.length
    },
    push (move) {
      if (!isValidMove(move)) {
        throw new TypeError(`Invalid move: ${JSON.stringify(move)}`)
      }
      moves.push({ face: move.face, turns: move.turns })
    },
    undo () {
      const last = moves.pop()
      return last === undefined ? null : invertMove(last)
    },
    clear () {
      moves.length = 0
    },
    toArray () {
      return moves.map((move) => ({ ...move }))
    }
  }
}