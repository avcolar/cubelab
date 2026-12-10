import { getCubeletKind, parseNotation } from '../cube/index.js'
import { invertMoves } from './algorithm.js'

/** Whole-cube rotation that puts white (home on U) on the bottom face. */
export const CROSS_ORIENTATION = Object.freeze([Object.freeze({ face: 'z', turns: 2 })])

/**
 * Moves applied instantly to a solved cube to show a case: first the rotation
 * that puts white on the bottom, then the inverse of the solution.
 * @param {string} solution the case solution, in notation
 */
export function buildInitialMoves (solution) {
  return [...CROSS_ORIENTATION.map((move) => ({ ...move })), ...invertMoves(parseNotation(solution))]
}

/**
 * True for the white centre and the four white edges, by cubelet identity (home
 * position), so it holds wherever the cubelets have moved.
 * @param {{home: number[]}} cubelet
 */
export function isCrossCubelet (cubelet) {
  const kind = getCubeletKind(cubelet)
  return kind === 'center' || (cubelet.home[1] === 1 && kind === 'edge')
}

/**
 * True for the first two layers once white is on the bottom: everything except the
 * yellow (home D) layer, by cubelet identity. Used to mute the last layer in F2L views.
 * @param {{home: number[]}} cubelet
 */
export function isF2lCubelet (cubelet) {
  return cubelet.home[1] >= 0
}

/** Learn mask modes: which cubelets keep their colours. */
export const MASK_PREDICATES = Object.freeze({ cross: isCrossCubelet, f2l: isF2lCubelet })
