import { describe, expect, it } from 'vitest'
import { ALLOWED_TURNS, FACE_NAMES, FACES } from '../constants.js'
import { invertMove, parseNotation } from '../notation.js'
import {
  applyMove,
  applyMoves,
  createSolvedState,
  getCubeletKind,
  getLayerIds,
  hasWhiteSticker
} from '../state.js'

const SCRAMBLE = parseNotation("R U F' D2 L B' U2 R' F L2 D'")

function findByHome (state, home) {
  const found = state.find((c) => c.home.every((v, i) => v === home[i]))
  if (found === undefined) {
    throw new Error(`No cubelet with home ${home.join(',')}`)
  }
  return found
}

function isRotationMatrix (m) {
  const entriesValid = m.every((v) => v === -1 || v === 0 || v === 1)
  let rowsAndColumnsValid = true
  for (let i = 0; i < 3; i += 1) {
    const rowSum = Math.abs(m[i * 3]) + Math.abs(m[i * 3 + 1]) + Math.abs(m[i * 3 + 2])
    const colSum = Math.abs(m[i]) + Math.abs(m[i + 3]) + Math.abs(m[i + 6])
    if (rowSum !== 1 || colSum !== 1) {
      rowsAndColumnsValid = false
    }
  }
  const det = m[0] * (m[4] * m[8] - m[5] * m[7]) -
    m[1] * (m[3] * m[8] - m[5] * m[6]) +
    m[2] * (m[3] * m[7] - m[4] * m[6])
  return entriesValid && rowsAndColumnsValid && det === 1
}

describe('createSolvedState', () => {
  const state = createSolvedState()

  it('creates 26 cubelets with unique ids 0..25', () => {
    expect(state).toHaveLength(26)
    expect(state.map((c) => c.id)).toEqual(Array.from({ length: 26 }, (_, i) => i))
  })

  it('omits the core position', () => {
    expect(state.some((c) => c.pos.every((v) => v === 0))).toBe(false)
  })

  it('starts with pos equal to home and identity orientation', () => {
    for (const cubelet of state) {
      expect(cubelet.pos).toEqual(cubelet.home)
      expect(cubelet.orient).toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1])
    }
  })

  it('does not share arrays between pos and home', () => {
    expect(state[0].pos).not.toBe(state[0].home)
  })

  it('contains 6 centers, 12 edges and 8 corners', () => {
    const counts = { center: 0, edge: 0, corner: 0 }
    for (const cubelet of state) {
      counts[getCubeletKind(cubelet)] += 1
    }
    expect(counts).toEqual({ center: 6, edge: 12, corner: 8 })
  })

  it('marks the 9 cubelets of the U layer as carrying a white sticker', () => {
    expect(state.filter(hasWhiteSticker)).toHaveLength(9)
  })
})

describe('getLayerIds', () => {
  for (const face of FACE_NAMES) {
    it(`returns 9 cubelets for ${face}`, () => {
      const state = createSolvedState()
      const ids = getLayerIds(state, face)
      const { axis, sign } = FACES[face]
      expect(ids).toHaveLength(9)
      for (const id of ids) {
        expect(state[id].pos[axis]).toBe(sign)
      }
    })
  }

  it('rejects an unknown face', () => {
    expect(() => getLayerIds(createSolvedState(), 'X')).toThrow(TypeError)
  })
})

describe('applyMove: face turns', () => {
  // Clockwise seen from outside the face. For each move, one named edge cubelet
  // must travel from `from` to `to`.
  const cases = [
    { face: 'U', from: [0, 1, 1], to: [-1, 1, 0] },
    { face: 'D', from: [0, -1, 1], to: [1, -1, 0] },
    { face: 'R', from: [1, 0, 1], to: [1, 1, 0] },
    { face: 'L', from: [-1, 0, 1], to: [-1, -1, 0] },
    { face: 'F', from: [0, 1, 1], to: [1, 0, 1] },
    { face: 'B', from: [0, 1, -1], to: [-1, 0, -1] }
  ]

  for (const { face, from, to } of cases) {
    it(`${face} moves the cubelet at ${from.join(',')} to ${to.join(',')}`, () => {
      const result = applyMove(createSolvedState(), { face, turns: 1 })
      expect(findByHome(result, from).pos).toEqual(to)
    })
  }

  for (const face of FACE_NAMES) {
    for (const turns of ALLOWED_TURNS) {
      it(`${face} (turns ${turns}) moves only its own layer`, () => {
        const before = createSolvedState()
        const layer = new Set(getLayerIds(before, face))
        const after = applyMove(before, { face, turns })
        const { axis, sign } = FACES[face]
        for (const cubelet of after) {
          expect(isRotationMatrix(cubelet.orient)).toBe(true)
          if (layer.has(cubelet.id)) {
            expect(cubelet.pos[axis]).toBe(sign)
          } else {
            expect(cubelet).toEqual(before[cubelet.id])
          }
        }
      })
    }
  }

  it('rotates a face centre in place and updates its orientation', () => {
    const result = applyMove(createSolvedState(), { face: 'U', turns: 1 })
    const centre = findByHome(result, [0, 1, 0])
    expect(centre.pos).toEqual([0, 1, 0])
    expect(centre.orient).toEqual([0, 0, -1, 0, 1, 0, 1, 0, 0])
  })

  it('does not mutate the input state', () => {
    const state = createSolvedState()
    const snapshot = JSON.parse(JSON.stringify(state))
    applyMoves(state, SCRAMBLE)
    expect(state).toEqual(snapshot)
  })

  it('rejects invalid moves', () => {
    const state = createSolvedState()
    expect(() => applyMove(state, { face: 'X', turns: 1 })).toThrow(TypeError)
    expect(() => applyMove(state, { face: 'R', turns: 0 })).toThrow(TypeError)
    expect(() => applyMove(state, null)).toThrow(TypeError)
  })

  it('keeps every position occupied exactly once after a scramble', () => {
    const solved = createSolvedState()
    const scrambled = applyMoves(solved, SCRAMBLE)
    const key = (v) => v.join(',')
    expect(scrambled.map((c) => key(c.pos)).sort())
      .toEqual(solved.map((c) => key(c.home)).sort())
    for (const cubelet of scrambled) {
      expect(isRotationMatrix(cubelet.orient)).toBe(true)
    }
  })

  it('changes the state for any single quarter turn', () => {
    for (const face of FACE_NAMES) {
      expect(applyMove(createSolvedState(), { face, turns: 1 }))
        .not.toEqual(createSolvedState())
    }
  })
})

describe('applyMove: composition and inverses', () => {
  const scrambled = applyMoves(createSolvedState(), SCRAMBLE)

  for (const face of FACE_NAMES) {
    it(`${face}2 equals two quarter turns`, () => {
      const half = applyMove(scrambled, { face, turns: 2 })
      const twice = applyMoves(scrambled, [{ face, turns: 1 }, { face, turns: 1 }])
      expect(half).toEqual(twice)
    })

    it(`${face}' equals three clockwise quarter turns`, () => {
      const prime = applyMove(scrambled, { face, turns: -1 })
      const thrice = applyMoves(scrambled, Array(3).fill({ face, turns: 1 }))
      expect(prime).toEqual(thrice)
    })

    for (const turns of ALLOWED_TURNS) {
      it(`${face} (turns ${turns}) followed by its inverse restores the state`, () => {
        const move = { face, turns }
        const restored = applyMoves(scrambled, [move, invertMove(move)])
        expect(restored).toEqual(scrambled)
      })
    }
  }
})

describe('4x-repeat identity', () => {
  for (const face of FACE_NAMES) {
    it(`${face} applied 4 times restores the solved state`, () => {
      const result = applyMoves(createSolvedState(), Array(4).fill({ face, turns: 1 }))
      expect(result).toEqual(createSolvedState())
    })

    it(`${face}' applied 4 times restores the solved state`, () => {
      const result = applyMoves(createSolvedState(), Array(4).fill({ face, turns: -1 }))
      expect(result).toEqual(createSolvedState())
    })

    it(`${face}2 applied twice restores the solved state`, () => {
      const result = applyMoves(createSolvedState(), Array(2).fill({ face, turns: 2 }))
      expect(result).toEqual(createSolvedState())
    })

    it(`${face} applied 4 times restores an arbitrary scrambled state`, () => {
      const scrambled = applyMoves(createSolvedState(), SCRAMBLE)
      const result = applyMoves(scrambled, Array(4).fill({ face, turns: 1 }))
      expect(result).toEqual(scrambled)
    })
  }

  it("(R U R' U') applied 6 times restores the solved state", () => {
    const sexyMove = parseNotation("R U R' U'")
    let state = createSolvedState()
    state = applyMoves(state, sexyMove)
    expect(state).not.toEqual(createSolvedState())
    for (let i = 1; i < 6; i += 1) {
      state = applyMoves(state, sexyMove)
    }
    expect(state).toEqual(createSolvedState())
  })
})