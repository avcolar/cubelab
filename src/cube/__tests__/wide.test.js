import { describe, expect, it } from 'vitest'
import { MOVE_SPECS, WIDE_NAMES } from '../constants.js'
import { parseNotation } from '../notation.js'
import { applyMove, applyMoves, createSolvedState, getMoveIds } from '../state.js'

const scrambled = applyMoves(createSolvedState(), parseNotation("R U F' D2 L B' U2 R' F L2 D'"))

describe('wide moves', () => {
  for (const name of WIDE_NAMES) {
    it(`${name} turns 17 cubelets: an outer face and the middle layer`, () => {
      expect(getMoveIds(createSolvedState(), name)).toHaveLength(17)
      expect(MOVE_SPECS[name].layers).toHaveLength(2)
    })
  }

  const identities = [
    { wide: 'r', parts: "R M'" },
    { wide: 'l', parts: 'L M' },
    { wide: 'u', parts: "U E'" },
    { wide: 'd', parts: 'D E' },
    { wide: 'f', parts: 'F S' },
    { wide: 'b', parts: "B S'" }
  ]

  for (const { wide, parts } of identities) {
    it(`${wide} equals ${parts}`, () => {
      expect(applyMoves(scrambled, parseNotation(parts)))
        .toEqual(applyMove(scrambled, { face: wide, turns: 1 }))
    })
  }
})