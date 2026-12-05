import { describe, expect, it } from 'vitest'
import { resolveOrientation } from '../orientation.js'
import { applyMove, createSolvedState } from '../state.js'

const clean = (value) => Math.round(value) + 0 // "+ 0" converts -0 to 0

describe('resolveOrientation: names', () => {
  const right = [1, 0, 0]
  const up = [0, 1, 0]

  it('maps the arrows when the screen axes match the cube axes', () => {
    expect(resolveOrientation('up', right, up)).toEqual({ face: 'x', turns: 1 })
    expect(resolveOrientation('down', right, up)).toEqual({ face: 'x', turns: -1 })
    expect(resolveOrientation('left', right, up)).toEqual({ face: 'y', turns: 1 })
    expect(resolveOrientation('right', right, up)).toEqual({ face: 'y', turns: -1 })
  })

  it('switches axis and sign as the cube is turned about the vertical', () => {
    expect(resolveOrientation('up', [0, 0, -1], up)).toEqual({ face: 'z', turns: -1 })
    expect(resolveOrientation('up', [-1, 0, 0], up)).toEqual({ face: 'x', turns: -1 })
    expect(resolveOrientation('up', [0, 0, 1], up)).toEqual({ face: 'z', turns: 1 })
  })

  it('reverses left and right when the cube is upside down', () => {
    expect(resolveOrientation('left', right, [0, -1, 0])).toEqual({ face: 'y', turns: -1 })
  })

  it('uses the nearest cube axis for the default view', () => {
    const defaultRight = [0.765, 0, -0.644]
    const defaultUp = [-0.309, 0.878, -0.367]
    expect(resolveOrientation('up', defaultRight, defaultUp)).toEqual({ face: 'x', turns: 1 })
    expect(resolveOrientation('left', defaultRight, defaultUp)).toEqual({ face: 'y', turns: 1 })
  })

  it('rejects invalid input', () => {
    expect(() => resolveOrientation('forward', right, up)).toThrow(TypeError)
    expect(() => resolveOrientation('up', [1, 0], up)).toThrow(TypeError)
    expect(() => resolveOrientation('up', right, [0, 0, 0])).toThrow(TypeError)
    expect(() => resolveOrientation('up', [Number.NaN, 0, 0], up)).toThrow(TypeError)
    expect(() => resolveOrientation('up', right, null)).toThrow(TypeError)
  })
})

describe('resolveOrientation: effect on the cube', () => {
  // With the camera at azimuth a, the centre cubelet facing the camera must move
  // toward the side named by the direction.
  for (const azimuth of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const facing = [clean(Math.sin(azimuth)), 0, clean(Math.cos(azimuth))]
    const right = [clean(Math.cos(azimuth)), 0, clean(-Math.sin(azimuth))]
    const left = right.map((v) => clean(-v))
    const up = [0, 1, 0]

    const moved = (direction) => {
      const state = createSolvedState()
      const touched = state.find((c) => c.pos.every((v, i) => v === facing[i]))
      return applyMove(state, resolveOrientation(direction, right, up))[touched.id].pos
    }

    it(`up and down move the facing centre vertically (azimuth ${azimuth.toFixed(2)})`, () => {
      expect(moved('up')[1]).toBe(1)
      expect(moved('down')[1]).toBe(-1)
    })

    it(`left and right move the facing centre sideways (azimuth ${azimuth.toFixed(2)})`, () => {
      expect(moved('left')).toEqual(left)
      expect(moved('right')).toEqual(right)
    })
  }
})