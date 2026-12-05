import { describe, expect, it } from 'vitest'
import { applyMoves, createSolvedState, parseNotation } from '../../cube/index.js'
import { shuffleFor } from './helpers.js'
import { CROSS_CASES } from '../cross.js'

const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1]
const OTHER_CROSS_EDGES = [[-1, -1, 0], [1, -1, 0], [0, -1, -1]]
const FRONT_BOTTOM_EDGE = [0, -1, 1]

function findByHome (state, home) {
  return state.find((c) => c.home.every((v, i) => v === home[i]))
}

function applyToVector (matrix, vector) {
  return [0, 1, 2].map((row) =>
    matrix[row * 3] * vector[0] + matrix[row * 3 + 1] * vector[1] + matrix[row * 3 + 2] * vector[2] + 0
  )
}

describe('CROSS cases', () => {
  it('has unique ids', () => {
    const ids = CROSS_CASES.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const item of CROSS_CASES) {
    const solved = createSolvedState()
    const shuffled = applyMoves(solved, parseNotation(shuffleFor(item.solution)))

    it(`${item.id}: the shuffle changes the cube`, () => {
      expect(shuffled).not.toEqual(solved)
    })

    it(`${item.id}: the other three cross edges stay solved`, () => {
      for (const home of OTHER_CROSS_EDGES) {
        const cubelet = findByHome(shuffled, home)
        expect(cubelet.pos).toEqual(cubelet.home)
        expect(cubelet.orient).toEqual(IDENTITY)
      }
    })

    it(`${item.id}: the front-bottom edge sits where described`, () => {
      const edge = findByHome(shuffled, FRONT_BOTTOM_EDGE)
      expect(edge.pos).toEqual(item.edge.position)
      expect(applyToVector(edge.orient, [0, -1, 0])).toEqual(item.edge.crossFacing)
    })

    it(`${item.id}: the solution restores the solved cube`, () => {
      expect(applyMoves(shuffled, parseNotation(item.solution))).toEqual(solved)
    })
  }
})