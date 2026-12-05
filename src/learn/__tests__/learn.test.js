import { describe, expect, it } from 'vitest'
import { FACES, applyMoves, createSolvedState, parseNotation } from '../../cube/index.js'
import { invertMoves, invertNotation } from '../algorithm.js'
import { CATEGORIES, getCase, getCategory, groupCases } from '../index.js'
import { CROSS_COLOURS, buildInitialMoves, getCrossColour, orientationMoves } from '../orientation.js'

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

describe('orientation', () => {
  for (const colour of CROSS_COLOURS) {
    it(`puts the ${colour.id} centre on the bottom face`, () => {
      const state = applyMoves(createSolvedState(), orientationMoves(colour.id))
      const home = [0, 0, 0]
      home[FACES[colour.face].axis] = FACES[colour.face].sign
      const centre = state.find((c) => c.home.every((v, i) => v === home[i]))
      expect(centre.pos).toEqual([0, -1, 0])
    })

    it(`${colour.id}: the shuffle followed by the solution restores the oriented cube`, () => {
      const solution = "R U R' U'"
      const shuffled = applyMoves(createSolvedState(), buildInitialMoves(colour.id, solution))
      const solved = applyMoves(shuffled, parseNotation(solution))
      expect(solved).toEqual(applyMoves(createSolvedState(), orientationMoves(colour.id)))
    })
  }

  it('rejects an unknown colour', () => {
    expect(() => getCrossColour('pink')).toThrow(TypeError)
  })
})

describe('categories', () => {
  it('lists CROSS, F2L, OLL and PLL in order', () => {
    expect(CATEGORIES.map((category) => category.name)).toEqual(['CROSS', 'F2L', 'OLL', 'PLL'])
  })

  it('has 21 PLL cases and no OLL or F2L cases yet', () => {
    expect(getCategory('pll').cases).toHaveLength(21)
    expect(getCategory('oll').cases).toHaveLength(0)
    expect(getCategory('f2l').cases).toHaveLength(0)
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