import { describe, expect, it } from 'vitest'
import { applyMoves, createSolvedState, parseNotation } from '../../cube/index.js'
import { buildInitialMoves } from '../cross.js'
import { groupCases } from '../index.js'
import { OLL_CASES } from '../oll.js'
import { multiplyVector, nonZeroCount, turnsOfU } from './helpers.js'

// After the z2 orientation the last layer is the home y === -1 layer, now on top.
const isLastLayerPiece = (c) => c.home[1] === -1 && nonZeroCount(c.home) > 1

/** Last-layer piece positions with the direction their top-colour sticker faces. */
function pattern (state) {
  return state
    .filter(isLastLayerPiece)
    .map((c) => `${c.pos.join()}>${[-c.orient[1], -c.orient[4], -c.orient[7]].join()}`)
    .sort()
    .join(';')
}

const isOriented = (state) => state.filter(isLastLayerPiece).every((c) => c.orient[4] === -1)

describe('OLL data', () => {
  it('has the 14 shape groups in display order, contiguous in the array', () => {
    const groups = groupCases(OLL_CASES)
    expect(groups.map((g) => [g.name, g.cases.length])).toEqual([
      ['All Edges Oriented (Cross)', 7],
      ['T-Shapes', 2],
      ['Squares', 2],
      ['C-Shapes', 2],
      ['W-Shapes', 2],
      ['Corners Oriented', 2],
      ['P-Shapes', 4],
      ['I-Shapes', 4],
      ['Fish Shapes', 4],
      ['Knight Move Shapes', 4],
      ['Awkward Shapes', 4],
      ['Small L-Shapes', 6],
      ['Lightning Bolts', 6],
      ['Dot Cases', 8]
    ])
    expect(groups.flatMap((g) => g.cases.map((c) => c.id))).toEqual(OLL_CASES.map((c) => c.id))
  })

  it('has edge counts that fit each group', () => {
    const edgesUp = (item) => {
      const state = applyMoves(createSolvedState(), buildInitialMoves(item.solution))
      return state.filter((c) => isLastLayerPiece(c) && nonZeroCount(c.home) === 2 && c.orient[4] === -1).length
    }
    const expected = { 'All Edges Oriented (Cross)': 4, 'Dot Cases': 0 }
    for (const item of OLL_CASES) {
      expect(edgesUp(item), item.name).toBe(expected[item.group] ?? 2)
    }
  })

  it('has unique ids and solutions that parse', () => {
    const ids = OLL_CASES.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const item of OLL_CASES) {
      expect(() => parseNotation(item.solution)).not.toThrow()
    }
  })

  it('has no two cases with the same orientation pattern up to U turns', () => {
    const patterns = OLL_CASES.map((item) => {
      return applyMoves(createSolvedState(), buildInitialMoves(item.solution))
    })
    for (let i = 0; i < OLL_CASES.length; i += 1) {
      for (let j = i + 1; j < OLL_CASES.length; j += 1) {
        for (let turns = 0; turns < 4; turns += 1) {
          expect(pattern(applyMoves(patterns[i], turnsOfU(turns))), `${OLL_CASES[i].name} and ${OLL_CASES[j].name}`)
            .not.toBe(pattern(patterns[j]))
        }
      }
    }
  })
})

for (const item of OLL_CASES) {
  describe(`OLL ${item.name}`, () => {
    const setup = applyMoves(createSolvedState(), buildInitialMoves(item.solution))
    const solved = applyMoves(setup, parseNotation(item.solution))

    it('leaves the first two layers intact, up to a whole-cube rotation', () => {
      const result = applyMoves(createSolvedState(), parseNotation(item.solution))
      const frame = result.find((c) => c.home.join() === '1,-1,1').orient
      for (const cubelet of result) {
        if (cubelet.home[1] > 0 || nonZeroCount(cubelet.home) === 1) {
          continue
        }
        expect(cubelet.pos).toEqual(multiplyVector(frame, cubelet.home))
        expect(cubelet.orient).toEqual(frame)
      }
    })

    it('starts with an unoriented last layer', () => {
      expect(isOriented(setup)).toBe(false)
    })

    it('ends with the first two layers solved and the last layer oriented', () => {
      expect(isOriented(solved)).toBe(true)
      for (const cubelet of solved) {
        if (cubelet.home[1] >= 0 && nonZeroCount(cubelet.home) > 1) {
          expect(cubelet.pos[1]).toBe(-cubelet.home[1] + 0)
          expect(cubelet.orient[4]).toBe(-1)
        }
      }
    })
  })
}
