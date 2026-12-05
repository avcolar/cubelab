import { describe, expect, it } from 'vitest'
import { applyMoves, createSolvedState, parseNotation } from '../../cube/index.js'
import { invertNotation } from '../algorithm.js'
import { PLL_CASES } from '../pll.js'

function findCase (id) {
  return PLL_CASES.find((item) => item.id === id)
}

function multiplyVector (m, v) {
  return [0, 1, 2].map((row) => m[row * 3] * v[0] + m[row * 3 + 1] * v[1] + m[row * 3 + 2] * v[2] + 0)
}

function multiplyMatrices (a, b) {
  const out = []
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      out.push(a[row * 3] * b[col] + a[row * 3 + 1] * b[3 + col] + a[row * 3 + 2] * b[6 + col] + 0)
    }
  }
  return out
}

function transpose (m) {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
}

function nonZeroCount (home) {
  return home.filter((v) => v !== 0).length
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

    it('moves the stated number of last-layer corners and edges', () => {
      let corners = 0
      let edges = 0
      for (const cubelet of result) {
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
      expect({ corners, edges }).toEqual({ corners: item.corners, edges: item.edges })
    })
  })
}