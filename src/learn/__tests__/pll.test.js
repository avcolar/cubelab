import { describe, expect, it } from 'vitest'
import { applyMoves, createSolvedState, parseNotation } from '../../cube/index.js'
import { invertNotation } from '../algorithm.js'
import { PLL_CASES } from '../pll.js'
import { multiplyMatrices, multiplyVector, nonZeroCount, signature, transpose, turnsOfU } from './helpers.js'

function findCase (id) {
  return PLL_CASES.find((item) => item.id === id)
}

/** Counts last-layer corners and edges that are not at their home positions, given the frame. */
function countMoved (state, frame) {
  let corners = 0
  let edges = 0
  for (const cubelet of state) {
    const count = nonZeroCount(cubelet.home)
    if (cubelet.home[1] !== 1 || count === 1) {
      continue
    }
    const expected = multiplyVector(frame, cubelet.home)
    const moved = cubelet.pos.some((value, index) => value !== expected[index])
    if (moved && count === 3) {
      corners += 1
    } else if (moved) {
      edges += 1
    }
  }
  return { corners, edges }
}

describe('PLL data', () => {
  it('has 21 cases with unique ids', () => {
    const ids = PLL_CASES.map((item) => item.id)
    expect(ids).toHaveLength(21)
    expect(new Set(ids).size).toBe(21)
  })

  it('Ub is the inverse of Ua', () => {
    expect(invertNotation(findCase('ua').solution)).toBe(findCase('ub').solution)
  })

  it('Ab is the inverse of Aa', () => {
    expect(invertNotation(findCase('aa').solution)).toBe(findCase('ab').solution)
  })

  it('has no two cases that are the same case up to U turns before and after', () => {
    const moves = PLL_CASES.map((item) => parseNotation(item.solution))
    const results = moves.map((list) => signature(applyMoves(createSolvedState(), list)))
    for (let i = 0; i < PLL_CASES.length; i += 1) {
      for (let j = i + 1; j < PLL_CASES.length; j += 1) {
        for (let before = 0; before < 4; before += 1) {
          for (let after = 0; after < 4; after += 1) {
            const state = applyMoves(
              createSolvedState(),
              [...turnsOfU(before), ...moves[i], ...turnsOfU(after)]
            )
            expect(signature(state), `${PLL_CASES[i].name} and ${PLL_CASES[j].name}`)
              .not.toBe(results[j])
          }
        }
      }
    }
  })
})

for (const item of PLL_CASES) {
  describe(`PLL ${item.name}`, () => {
    const result = applyMoves(createSolvedState(), parseNotation(item.solution))
    // The front-right-bottom corner belongs to the first two layers, so its
    // orientation is the whole-cube rotation the algorithm may have left behind.
    const anchor = result.find((c) => c.home.join(',') === '1,-1,1')
    const frame = anchor.orient
    const inverseFrame = transpose(frame)

    it('leaves the first two layers intact, up to a whole-cube rotation', () => {
      for (const cubelet of result) {
        if (cubelet.home[1] > 0 || nonZeroCount(cubelet.home) === 1) {
          continue
        }
        expect(cubelet.pos).toEqual(multiplyVector(frame, cubelet.home))
        expect(cubelet.orient).toEqual(frame)
      }
    })

    it('keeps last-layer pieces in the last layer with the top colour facing up', () => {
      for (const cubelet of result) {
        if (cubelet.home[1] !== 1 || nonZeroCount(cubelet.home) === 1) {
          continue
        }
        expect(multiplyVector(inverseFrame, cubelet.pos)[1]).toBe(1)
        expect(multiplyMatrices(inverseFrame, cubelet.orient)[4]).toBe(1)
      }
    })

    // A PLL case is defined up to a final U turn (AUF), and many algorithms
    // leave the last layer turned. U keeps its axis under the y rotations some
    // algorithms leave behind, so U^k is valid in the algorithm's frame.
    it('moves the stated number of last-layer corners and edges, up to a final U turn', () => {
      const matches = [0, 1, 2, 3].some((turns) => {
        const adjusted = applyMoves(result, Array(turns).fill({ face: 'U', turns: 1 }))
        const counts = countMoved(adjusted, frame)
        return counts.corners === item.corners && counts.edges === item.edges
      })
      expect(matches).toBe(true)
    })
  })
}