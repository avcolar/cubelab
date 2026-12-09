import { describe, expect, it } from 'vitest'
import { applyMoves, createSolvedState, getCubeletKind, parseNotation } from '../../cube/index.js'
import { invertMoves, invertNotation } from '../algorithm.js'
import { CATEGORIES, getCase, getAdjacentCases, getCategory, groupCases } from '../index.js'
import { generateShuffle } from '../../cube/index.js'
import { CROSS_ORIENTATION, buildInitialMoves, isCrossCubelet, isF2lCubelet } from '../cross.js'

describe('invertNotation', () => {
  it('reverses the order and inverts each move', () => {
    expect(invertNotation("R U R' U'")).toBe("U R U' R'")
  })

  it('leaves half turns as half turns', () => {
    expect(invertNotation('R2 U')).toBe("U' R2")
  })

  it('returns an empty string for an empty algorithm', () => {
    expect(invertNotation('')).toBe('')
  })

  it('applying an algorithm then its inverse restores the cube', () => {
    const text = "R U2 F' M E S x y' r u2"
    const moves = [...parseNotation(text), ...invertMoves(parseNotation(text))]
    expect(applyMoves(createSolvedState(), moves)).toEqual(createSolvedState())
  })
})

describe('initial moves', () => {
  it('put the white centre on the bottom face for every category', () => {
    for (const category of CATEGORIES) {
      for (const item of category.cases) {
        const state = applyMoves(createSolvedState(), buildInitialMoves(item.solution))
        const solved = applyMoves(state, parseNotation(item.solution))
        const white = solved.find((c) => c.home.join() === '0,1,0')
        expect(white.pos).toEqual([0, -1, 0])
      }
    }
  })

  it('shuffle followed by the solution restores the oriented cube', () => {
    const solution = "R U R' U'"
    const shuffled = applyMoves(createSolvedState(), buildInitialMoves(solution))
    const oriented = applyMoves(createSolvedState(), CROSS_ORIENTATION)
    expect(applyMoves(shuffled, parseNotation(solution))).toEqual(oriented)
  })
})

describe('cross mask', () => {
  const visible = createSolvedState().filter(isCrossCubelet)

  it('picks the white centre and four edges, never a corner', () => {
    expect(visible).toHaveLength(5)
    expect(visible.map(getCubeletKind).sort()).toEqual(['center', 'edge', 'edge', 'edge', 'edge'])
  })

  it('has all home y === 1 and 9 visible stickers', () => {
    expect(visible.every((c) => c.home[1] === 1)).toBe(true)
    const stickers = visible.reduce((n, c) => n + c.home.filter((v) => v !== 0).length, 0)
    expect(stickers).toBe(9)
  })

  it('follows the cubelets after moves', () => {
    const moved = applyMoves(createSolvedState(), parseNotation("R U F' D2 x"))
    expect(moved.filter(isCrossCubelet).map((c) => c.id).sort()).toEqual(visible.map((c) => c.id).sort())
  })
})

describe('cross practice scramble', () => {
  it('keeps the cross mask intact (5 cubelets, 9 stickers)', () => {
    const state = applyMoves(createSolvedState(), [...CROSS_ORIENTATION, ...generateShuffle(20, Math.random, true)])
    const visible = state.filter(isCrossCubelet)
    expect(visible).toHaveLength(5)
    expect(visible.reduce((n, c) => n + c.home.filter((v) => v !== 0).length, 0)).toBe(9)
    expect(state.find((c) => c.home.join() === '0,1,0').pos).toEqual([0, -1, 0])
  })
})

describe('f2l mask', () => {
  it('shows the first two layers and mutes the last layer once white is on the bottom', () => {
    const state = applyMoves(createSolvedState(), CROSS_ORIENTATION)
    expect(state.filter(isF2lCubelet).every((c) => c.pos[1] <= 0)).toBe(true)
    expect(state.filter((c) => !isF2lCubelet(c))).toHaveLength(9)
    expect(state.filter((c) => !isF2lCubelet(c)).every((c) => c.pos[1] === 1)).toBe(true)
  })
})

describe('categories', () => {
  it('lists CROSS, F2L, OLL and PLL in order', () => {
    expect(CATEGORIES.map((category) => category.name)).toEqual(['CROSS', 'F2L', 'OLL', 'PLL'])
  })

  it('has 21 PLL, 57 OLL and 41 F2L cases', () => {
    expect(getCategory('pll').cases).toHaveLength(21)
    expect(getCategory('oll').cases).toHaveLength(57)
    expect(getCategory('f2l').cases).toHaveLength(41)
  })

  it('finds cases and returns null for unknown ids', () => {
    expect(getCase('pll', 't').name).toBe('T')
    expect(getCase('pll', 'nope')).toBeNull()
    expect(getCase('nope', 't')).toBeNull()
    expect(getCategory('nope')).toBeNull()
  })

  it('gives every case in a category a unique id and a parseable solution', () => {
    for (const category of CATEGORIES) {
      const ids = category.cases.map((item) => item.id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const item of category.cases) {
        expect(() => parseNotation(item.solution)).not.toThrow()
      }
    }
  })
})

describe('groupCases', () => {
  it('groups by name in first-seen order', () => {
    const groups = groupCases([
      { id: 'a', group: 'One' },
      { id: 'b', group: 'Two' },
      { id: 'c', group: 'One' }
    ])
    expect(groups.map((g) => g.name)).toEqual(['One', 'Two'])
    expect(groups[0].cases.map((c) => c.id)).toEqual(['a', 'c'])
  })

  it('puts cases without a group into one unnamed group', () => {
    const groups = groupCases([{ id: 'a' }, { id: 'b' }])
    expect(groups).toHaveLength(1)
    expect(groups[0].name).toBe('')
  })
})

describe('F2L groups', () => {
  it('has the six groups in display order, covering all 41 cases in array order', () => {
    const groups = groupCases(getCategory('f2l').cases)
    expect(groups.map((g) => g.name)).toEqual([
      'Ready-to-Insert / Free Pairs',
      'Disconnected Pairs in the Top Layer',
      'Connected Pairs (Top Layer)',
      'Corner in Slot, Edge on Top',
      'Edge in Slot, Corner on Top',
      'Both Pieces in Slots'
    ])
    expect(groups.reduce((sum, g) => sum + g.cases.length, 0)).toBe(41)
    expect(groups.flatMap((g) => g.cases.map((c) => c.id))).toEqual(getCategory('f2l').cases.map((c) => c.id))
  })
})

describe('getAdjacentCases', () => {
  it('has no previous at the first case and no next at the last', () => {
    expect(getAdjacentCases('pll', 'ua')).toEqual({ previous: null, next: 'ub' })
    expect(getAdjacentCases('oll', 'oll-01').previous).toBeNull()
    const last = getAdjacentCases('oll', 'oll-27')
    expect(last.next).toBeNull()
    expect(last.previous).not.toBeNull()
  })

  it('links a middle case to both neighbours', () => {
    expect(getAdjacentCases('oll', 'oll-02')).toEqual({ previous: 'oll-01', next: 'oll-03' })
  })

  it('follows the grouped order, not the raw array order', () => {
    expect(getAdjacentCases('oll', 'oll-04').next).toBe('oll-17')
    expect(getAdjacentCases('oll', 'oll-17').previous).toBe('oll-04')
  })

  it('returns null for an unknown category or case', () => {
    expect(getAdjacentCases('nope', 'oll-01')).toBeNull()
    expect(getAdjacentCases('oll', 'nope')).toBeNull()
    expect(getAdjacentCases('cross', 'anything')).toBeNull()
  })

  it('matches the flattened groupCases order for every category', () => {
    for (const category of CATEGORIES) {
      const ids = groupCases(category.cases).flatMap((group) => group.cases.map((item) => item.id))
      ids.forEach((id, i) => {
        expect(getAdjacentCases(category.id, id)).toEqual({ previous: ids[i - 1] ?? null, next: ids[i + 1] ?? null })
      })
    }
  })
})
