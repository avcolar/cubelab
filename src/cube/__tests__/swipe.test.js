import { describe, expect, it } from 'vitest'
import { MOVE_SPECS } from '../constants.js'
import { applyMove, createSolvedState } from '../state.js'
import { resolveSwipe } from '../swipe.js'

// Synthetic projection: +x right, +y up (screen y grows downward), +z diagonal.
const AXIS_SCREEN = [[1, 0], [0, -1], [0.5, 0.5]]
const SWIPE_LENGTH = 20

function unitVector (axis, sign) {
  const vector = [0, 0, 0]
  vector[axis] = sign
  return vector
}

function rotateVector (matrix, vector) {
  return [0, 1, 2].map((row) =>
    matrix[row * 3] * vector[0] + matrix[row * 3 + 1] * vector[1] + matrix[row * 3 + 2] * vector[2]
  )
}

describe('resolveSwipe: known cases', () => {
  const frontViewAxes = [[1, 0], [0, -1], [0, 0]]

  it("swipe right on the top row of the front face gives U'", () => {
    expect(resolveSwipe({
      normal: [0, 0, 1],
      position: [0, 1, 1],
      swipe: [20, 0],
      axisScreen: frontViewAxes
    })).toEqual({ face: 'U', turns: -1 })
  })

  it("swipe down on the right column of the front face gives R'", () => {
    expect(resolveSwipe({
      normal: [0, 0, 1],
      position: [1, 0, 1],
      swipe: [0, 20],
      axisScreen: frontViewAxes
    })).toEqual({ face: 'R', turns: -1 })
  })

  it('swipe up on the right column of the front face gives R', () => {
    expect(resolveSwipe({
      normal: [0, 0, 1],
      position: [1, 0, 1],
      swipe: [0, -20],
      axisScreen: frontViewAxes
    })).toEqual({ face: 'R', turns: 1 })
  })

  it('swipe right on the middle row of the front face gives E', () => {
    expect(resolveSwipe({
      normal: [0, 0, 1],
      position: [1, 0, 1],
      swipe: [20, 0],
      axisScreen: AXIS_SCREEN
    })).toEqual({ face: 'E', turns: 1 })
  })

  it('swipe down on the middle column of the front face gives M', () => {
    expect(resolveSwipe({
      normal: [0, 0, 1],
      position: [0, 0, 1],
      swipe: [0, 20],
      axisScreen: frontViewAxes
    })).toEqual({ face: 'M', turns: 1 })
  })
})

describe('resolveSwipe: rejected or unresolvable input', () => {
  it('returns null for a zero swipe', () => {
    expect(resolveSwipe({
      normal: [0, 0, 1], position: [1, 1, 1], swipe: [0, 0], axisScreen: AXIS_SCREEN
    })).toBeNull()
  })

  it('returns null when every candidate axis projects to zero length', () => {
    expect(resolveSwipe({
      normal: [0, 0, 1],
      position: [1, 1, 1],
      swipe: [20, 0],
      axisScreen: [[0, 0], [0, 0], [0, 0]]
    })).toBeNull()
  })

  it('throws TypeError for a malformed normal', () => {
    for (const normal of [[1, 1, 0], [0, 0, 0], [0, 0, 2], [0, 0], null]) {
      expect(() => resolveSwipe({
        normal, position: [1, 1, 1], swipe: [20, 0], axisScreen: AXIS_SCREEN
      })).toThrow(TypeError)
    }
  })

  it('throws TypeError for a malformed position', () => {
    for (const position of [[2, 0, 0], [0, 0], null]) {
      expect(() => resolveSwipe({
        normal: [0, 0, 1], position, swipe: [20, 0], axisScreen: AXIS_SCREEN
      })).toThrow(TypeError)
    }
  })
})

describe('resolveSwipe: direction consistency with applyMove', () => {
  // After the resolved move, the touched sticker's normal must point along the
  // swipe direction, and the touched cubelet must stay in the turned layer.
  for (let normalAxis = 0; normalAxis < 3; normalAxis += 1) {
    for (const normalSign of [1, -1]) {
      for (let tangentAxis = 0; tangentAxis < 3; tangentAxis += 1) {
        if (tangentAxis === normalAxis) {
          continue
        }
        for (const tangentSign of [1, -1]) {
          const label = `normal ${normalSign > 0 ? '+' : '-'}${'xyz'[normalAxis]}, ` +
            `swipe ${tangentSign > 0 ? '+' : '-'}${'xyz'[tangentAxis]}`
          it(`turns the layer so the sticker follows the swipe (${label})`, () => {
            const rotationAxis = 3 - normalAxis - tangentAxis
            const normal = unitVector(normalAxis, normalSign)
            const swipe = [
              tangentSign * SWIPE_LENGTH * AXIS_SCREEN[tangentAxis][0],
              tangentSign * SWIPE_LENGTH * AXIS_SCREEN[tangentAxis][1]
            ]
            for (const layerCoord of [-1, 0, 1]) {
              for (const tangentCoord of [-1, 0, 1]) {
                const position = [0, 0, 0]
                position[normalAxis] = normalSign
                position[rotationAxis] = layerCoord
                position[tangentAxis] = tangentCoord

                const move = resolveSwipe({ normal, position, swipe, axisScreen: AXIS_SCREEN })
                expect(move).not.toBeNull()
                const spec = MOVE_SPECS[move.face]
                expect(spec.axis).toBe(rotationAxis)
                expect(spec.layers).toEqual([layerCoord])

                const state = createSolvedState()
                const touched = state.find((c) => c.pos.every((v, i) => v === position[i]))
                const after = applyMove(state, move)[touched.id]
                expect(after.pos[rotationAxis]).toBe(layerCoord)
                expect(rotateVector(after.orient, normal)[tangentAxis]).toBe(tangentSign)
              }
            }
          })
        }
      }
    }
  }
})