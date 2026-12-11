import { describe, expect, it } from 'vitest'
import { applyMoves, createSolvedState } from '../../cube/index.js'
import { THEME, toCssColor } from '../../theme.js'
import { CROSS_ORIENTATION, buildInitialMoves } from '../cross.js'
import { getCase, getCategory } from '../index.js'
import { f2lCube, getPattern, lastLayerStickers, pllArrows } from '../pattern.js'

const col = (face) => toCssColor(THEME.stickers[face])
const YELLOW = col('D')
const GREY = toCssColor(THEME.patternMuted)
const setup = (id, caseId) => applyMoves(createSolvedState(), buildInitialMoves(getCase(id, caseId).solution))
const sides = (ll) => [...ll.front, ...ll.back, ...ll.left, ...ll.right]

describe('last layer stickers', () => {
  it('solved z2 state: yellow top, three of each side colour', () => {
    const ll = lastLayerStickers(applyMoves(createSolvedState(), CROSS_ORIENTATION))
    expect(ll.top).toEqual(Array(9).fill(YELLOW))
    const counts = {}
    for (const c of sides(ll)) counts[c] = (counts[c] ?? 0) + 1
    expect(Object.values(counts)).toEqual([3, 3, 3, 3])
    expect(Object.keys(counts)).not.toContain(YELLOW)
  })

  it('OLL 21 (H) has the yellow centre and 4 oriented edges up', () => {
    const top = lastLayerStickers(setup('oll', 'oll-21')).top
    expect(top[4]).toBe(YELLOW)
    expect([1, 3, 5, 7].every((i) => top[i] === YELLOW)).toBe(true)
    expect([0, 2, 6, 8].some((i) => top[i] === YELLOW)).toBe(false)
  })

  it('a Corners Oriented OLL has 4 oriented corners and the rest of the top is not all yellow', () => {
    const top = lastLayerStickers(setup('oll', 'oll-28')).top
    expect([0, 2, 6, 8].every((i) => top[i] === YELLOW)).toBe(true)
    expect(top.filter((c) => c === YELLOW).length).toBeLessThan(9)
  })

  it('every PLL case has a uniform yellow top and 9 top-layer pieces', () => {
    for (const item of getCategory('pll').cases) {
      const state = setup('pll', item.id)
      expect(state.filter((c) => c.pos[1] === 1), item.name).toHaveLength(9)
      expect(lastLayerStickers(state).top, item.name).toEqual(Array(9).fill(YELLOW))
      expect(sides(lastLayerStickers(state)).every((c) => c !== null && c !== YELLOW), item.name).toBe(true)
    }
  })
})

describe('F2L cube', () => {
  it('solved z2 state: 27 visible stickers, 9 grey on top, the rest in real colours', () => {
    const polys = f2lCube(applyMoves(createSolvedState(), CROSS_ORIENTATION))
    const stickers = polys.slice(3) // the first three polygons are the face backdrops
    expect(stickers).toHaveLength(27)
    // grey: the 9 top stickers plus the 6 side stickers of the top layer on the front and right
    expect(stickers.filter((q) => q.c === GREY)).toHaveLength(15)
  })

  it('every F2L case draws only visible stickers and changes the picture from the solved cube', () => {
    const solved = f2lCube(applyMoves(createSolvedState(), CROSS_ORIENTATION)).map((q) => `${q.points}${q.c}`).join()
    for (const item of getCategory('f2l').cases) {
      const polys = f2lCube(setup('f2l', item.id))
      expect(polys, item.name).toHaveLength(30)
      expect(polys.map((q) => `${q.points}${q.c}`).join(), item.name).not.toBe(solved)
    }
  })
})

describe('getPattern', () => {
  it('is deterministic and memoised', () => {
    const item = getCase('oll', 'oll-21')
    expect(getPattern('oll', item)).toBe(getPattern('oll', item))
    expect(getPattern('oll', item).rects).toHaveLength(21)
  })

  it('has pictures for F2L, OLL and PLL and none for CROSS', () => {
    expect(getPattern('f2l', getCase('f2l', 'f2l-21')).polys).toHaveLength(30)
    expect(getPattern('pll', getCase('pll', 't')).rects).toHaveLength(21)
    expect(getPattern('cross', { id: 'x', solution: 'R' })).toBeNull()
  })

  it('draws OLL in yellow and grey only', () => {
    const colours = new Set(getPattern('oll', getCase('oll', 'oll-28')).rects.map((r) => r.c))
    expect([...colours].every((c) => c === YELLOW || c === GREY)).toBe(true)
  })
})

describe('PLL arrows', () => {
  it('none for a solved last layer', () => {
    expect(pllArrows(applyMoves(createSolvedState(), CROSS_ORIENTATION))).toEqual([])
  })

  it('every PLL case has arrows, one head per misplaced piece', () => {
    const oriented = applyMoves(createSolvedState(), CROSS_ORIENTATION)
    for (const item of getCategory('pll').cases) {
      const state = setup('pll', item.id)
      const slot = new Map(oriented.map((c) => [c.id, c.pos.join()]))
      const misplaced = state.filter((c) => c.pos[1] === 1 && c.pos.join() !== slot.get(c.id)).length
      const arrows = getPattern('pll', item).arrows
      expect(arrows.length).toBeGreaterThan(0)
      expect(arrows.reduce((n, a) => n + a.heads.length, 0)).toBe(misplaced)
    }
  })
})
