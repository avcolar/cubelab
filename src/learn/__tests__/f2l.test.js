import { describe, expect, it } from 'vitest'
import { applyMoves, createSolvedState, parseNotation } from '../../cube/index.js'
import { CROSS_ORIENTATION, buildInitialMoves } from '../cross.js'
import { F2L_CASES } from '../f2l.js'
import { classifyF2l } from './f2lGroup.js'
import { nonZeroCount, signature, turnsOfU } from './helpers.js'

// Slot corner positions in the z2 frame (white on the bottom), as [x, z].
const SLOTS = { FR: [1, 1], FL: [-1, 1], BL: [-1, -1], BR: [1, -1] }

const oriented = applyMoves(createSolvedState(), CROSS_ORIENTATION)
const isPair = (c, slot) => c.pos[1] <= 0 && c.pos[0] === SLOTS[slot][0] && c.pos[2] === SLOTS[slot][1] && nonZeroCount(c.home) > 1
const pairIds = (slot) => oriented.filter((c) => isPair(c, slot)).map((c) => c.id)
const isSolved = (state, id) => {
  const a = state.find((c) => c.id === id)
  const b = oriented.find((c) => c.id === id)
  return signature([a]) === signature([b])
}
const firstTwoLayerIds = oriented.filter((c) => c.pos[1] <= 0 && nonZeroCount(c.home) > 1).map((c) => c.id)

describe('F2L data', () => {
  it('has unique ids, valid slots and solutions that parse', () => {
    const ids = F2L_CASES.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const item of F2L_CASES) {
      expect(Object.keys(SLOTS)).toContain(item.slot)
      expect(() => parseNotation(item.solution)).not.toThrow()
    }
  })

  it('labels every case with the group computed from its setup state', () => {
    for (const item of F2L_CASES) {
      expect(item.group, item.id).toBe(classifyF2l(item.solution, item.slot))
    }
  })

  it('has no two cases that are the same case up to U turns before the solution', () => {
    const keys = F2L_CASES.map((item) => {
      const setup = applyMoves(createSolvedState(), buildInitialMoves(item.solution))
      const forms = [0, 1, 2, 3].map((turns) => {
        const state = applyMoves(setup, turnsOfU(turns))
        return signature(pairIds(item.slot).map((id) => state.find((c) => c.id === id)))
      })
      return `${item.slot}:${forms.sort()[0]}`
    })
    expect(new Set(keys).size).toBe(keys.length)
  })
})

for (const item of F2L_CASES) {
  describe(`F2L ${item.name}`, () => {
    const setup = applyMoves(createSolvedState(), buildInitialMoves(item.solution))
    const solved = applyMoves(setup, parseNotation(item.solution))

    it('starts with the cross and the other pairs solved, and its own pair unsolved', () => {
      const own = pairIds(item.slot)
      expect(own.some((id) => !isSolved(setup, id))).toBe(true)
      for (const id of firstTwoLayerIds.filter((id) => !own.includes(id))) {
        expect(isSolved(setup, id), `cubelet ${id}`).toBe(true)
      }
    })

    it('ends with the cross and all four pairs solved', () => {
      for (const id of firstTwoLayerIds) {
        expect(isSolved(solved, id), `cubelet ${id}`).toBe(true)
      }
    })
  })
}
