import {
  ALLOWED_TURNS,
  FACE_NAMES,
  FACES,
  IDENTITY,
  MOVE_NAMES,
  MOVE_SPECS,
  QUARTER_TURN_BASE
} from './constants.js'
import { isValidMove } from './notation.js'

/**
 * @typedef {Object} Cubelet
 * @property {number} id       0..25, assigned in x, y, z loop order
 * @property {number[]} home   [x, y, z], fixed
 * @property {number[]} pos    [x, y, z], current
 * @property {number[]} orient row-major 3x3 integer rotation matrix
 */

function multiplyMatrices (a, b) {
  const out = new Array(9)
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      let sum = 0 // starting at +0 prevents -0 results
      for (let k = 0; k < 3; k += 1) {
        sum += a[row * 3 + k] * b[k * 3 + col]
      }
      out[row * 3 + col] = sum
    }
  }
  return out
}

function multiplyVector (m, v) {
  const out = new Array(3)
  for (let row = 0; row < 3; row += 1) {
    let sum = 0
    for (let k = 0; k < 3; k += 1) {
      sum += m[row * 3 + k] * v[k]
    }
    out[row] = sum
  }
  return out
}

function buildMoveMatrix (name, turns) {
  const { axis, sign } = MOVE_SPECS[name]
  // A clockwise move is a rotation of -sign * 90 degrees about the +axis.
  const quarterTurns = (((-sign * turns) % 4) + 4) % 4
  let matrix = IDENTITY
  for (let i = 0; i < quarterTurns; i += 1) {
    matrix = multiplyMatrices(QUARTER_TURN_BASE[axis], matrix)
  }
  return Object.freeze(matrix)
}

// Built once at module load; keys look like "U1", "M2", "x-1".
const MOVE_MATRICES = {}
for (const name of MOVE_NAMES) {
  for (const turns of ALLOWED_TURNS) {
    MOVE_MATRICES[`${name}${turns}`] = buildMoveMatrix(name, turns)
  }
}

/**
 * Creates the solved state: 26 cubelets (the hidden core is omitted).
 * @returns {Cubelet[]}
 */
export function createSolvedState () {
  const state = []
  let id = 0
  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        if (x !== 0 || y !== 0 || z !== 0) {
          state.push({
            id,
            home: [x, y, z],
            pos: [x, y, z],
            orient: [...IDENTITY]
          })
          id += 1
        }
      }
    }
  }
  return state
}

/**
 * Applies one move (face, slice or whole-cube rotation) and returns a new
 * state. The input is not modified.
 * @param {Cubelet[]} state
 * @param {{face: string, turns: number}} move
 * @returns {Cubelet[]}
 */
export function applyMove (state, move) {
  if (!isValidMove(move)) {
    throw new TypeError(`Invalid move: ${JSON.stringify(move)}`)
  }
  const { axis, layers } = MOVE_SPECS[move.face]
  const matrix = MOVE_MATRICES[`${move.face}${move.turns}`]
  return state.map((cubelet) => {
    if (!layers.includes(cubelet.pos[axis])) {
      return cubelet
    }
    return {
      id: cubelet.id,
      home: cubelet.home,
      pos: multiplyVector(matrix, cubelet.pos),
      orient: multiplyMatrices(matrix, cubelet.orient)
    }
  })
}

/**
 * @param {Cubelet[]} state
 * @param {{face: string, turns: number}[]} moves
 * @returns {Cubelet[]}
 */
export function applyMoves (state, moves) {
  return moves.reduce((current, move) => applyMove(current, move), state)
}

/**
 * Returns the ids of the 9 cubelets currently in the layer of the given face.
 * @param {Cubelet[]} state
 * @param {string} face
 * @returns {number[]}
 */
export function getLayerIds (state, face) {
  if (!FACE_NAMES.includes(face)) {
    throw new TypeError(`Invalid face: ${String(face)}`)
  }
  const { axis, sign } = FACES[face]
  return state.filter((c) => c.pos[axis] === sign).map((c) => c.id)
}

/**
 * Returns the ids of the cubelets a move would turn: 9 for a face, 8 for a
 * slice, 26 for a whole-cube rotation.
 * @param {Cubelet[]} state
 * @param {string} name any move name
 * @returns {number[]}
 */
export function getMoveIds (state, name) {
  if (!MOVE_NAMES.includes(name)) {
    throw new TypeError(`Invalid move name: ${String(name)}`)
  }
  const { axis, layers } = MOVE_SPECS[name]
  return state.filter((c) => layers.includes(c.pos[axis])).map((c) => c.id)
}

/**
 * Classifies a cubelet by the number of non-zero home coordinates.
 * @param {Cubelet} cubelet
 * @returns {'center'|'edge'|'corner'}
 */
export function getCubeletKind (cubelet) {
  const nonZero = cubelet.home.filter((v) => v !== 0).length
  if (nonZero === 1) {
    return 'center'
  }
  return nonZero === 2 ? 'edge' : 'corner'
}

/**
 * True when the cubelet carries a white sticker (assumption A3: white is on U).
 * @param {Cubelet} cubelet
 * @returns {boolean}
 */
export function hasWhiteSticker (cubelet) {
  return cubelet.home[1] === 1
}