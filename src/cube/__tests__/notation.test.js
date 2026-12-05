import { describe, expect, it } from 'vitest'
import { FACE_NAMES } from '../constants.js'
import {
  NotationError,
  formatMoves,
  invertMove,
  parseNotation
} from '../notation.js'

describe('parseNotation', () => {
  for (const face of FACE_NAMES) {
    it(`parses all modifiers for ${face}`, () => {
      expect(parseNotation(`${face} ${face}2 ${face}'`)).toEqual([
        { face, turns: 1 },
        { face, turns: 2 },
        { face, turns: -1 }
      ])
    })
  }

  it('parses slice and whole-cube rotation tokens', () => {
    expect(parseNotation("M E2 S' x y2 z'")).toEqual([
      { face: 'M', turns: 1 },
      { face: 'E', turns: 2 },
      { face: 'S', turns: -1 },
      { face: 'x', turns: 1 },
      { face: 'y', turns: 2 },
      { face: 'z', turns: -1 }
    ])
  })

  it('parses wide move tokens', () => {
    expect(parseNotation("r l' u2 d f b'")).toEqual([
      { face: 'r', turns: 1 },
      { face: 'l', turns: -1 },
      { face: 'u', turns: 2 },
      { face: 'd', turns: 1 },
      { face: 'f', turns: 1 },
      { face: 'b', turns: -1 }
    ])
  })

  it('parses a typical algorithm', () => {
    expect(parseNotation("R U R' U'")).toEqual([
      { face: 'R', turns: 1 },
      { face: 'U', turns: 1 },
      { face: 'R', turns: -1 },
      { face: 'U', turns: -1 }
    ])
  })

  it('tolerates repeated whitespace and newlines', () => {
    expect(parseNotation('  R \n  U2\t F  ')).toHaveLength(3)
  })

  it('returns an empty list for empty or blank input', () => {
    expect(parseNotation('')).toEqual([])
    expect(parseNotation('   ')).toEqual([])
  })

  it('accepts the typographic apostrophe as a prime', () => {
    expect(parseNotation('R\u2019')).toEqual([{ face: 'R', turns: -1 }])
  })

  for (const bad of ['m', 'X', 'w', 'Rw', 'R3', "R2'", "R''", 'RU', "R'U", '1', 'R-']) {
    it(`rejects "${bad}"`, () => {
      expect(() => parseNotation(bad)).toThrow(NotationError)
    })
  }

  it('reports the offending token', () => {
    try {
      parseNotation('R U Q')
      expect.unreachable('parseNotation should have thrown')
    } catch (error) {
      expect(error).toBeInstanceOf(NotationError)
      expect(error.token).toBe('Q')
    }
  })

  it('throws TypeError for non-string input', () => {
    expect(() => parseNotation(null)).toThrow(TypeError)
    expect(() => parseNotation(42)).toThrow(TypeError)
  })
})

describe('formatMoves', () => {
  it('round-trips a canonical string', () => {
    const text = "R U2 F' D L2 B'"
    expect(formatMoves(parseNotation(text))).toBe(text)
  })

  it('round-trips slice, rotation and wide tokens', () => {
    const text = "M E2 S' x y2 z' r l' u2"
    expect(formatMoves(parseNotation(text))).toBe(text)
  })

  it('normalises the typographic apostrophe', () => {
    expect(formatMoves(parseNotation('R\u2019'))).toBe("R'")
  })
})

describe('invertMove', () => {
  it('negates quarter turns', () => {
    expect(invertMove({ face: 'R', turns: 1 })).toEqual({ face: 'R', turns: -1 })
    expect(invertMove({ face: 'R', turns: -1 })).toEqual({ face: 'R', turns: 1 })
  })

  it('leaves a half turn unchanged', () => {
    expect(invertMove({ face: 'U', turns: 2 })).toEqual({ face: 'U', turns: 2 })
  })

  it('does not mutate its argument', () => {
    const move = { face: 'F', turns: 1 }
    invertMove(move)
    expect(move).toEqual({ face: 'F', turns: 1 })
  })

  it('rejects invalid moves', () => {
    expect(() => invertMove({ face: 'X', turns: 1 })).toThrow(TypeError)
    expect(() => invertMove({ face: 'R', turns: 3 })).toThrow(TypeError)
    expect(() => invertMove(null)).toThrow(TypeError)
  })
})