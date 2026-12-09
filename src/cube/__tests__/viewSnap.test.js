import { Quaternion, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { CUBE_ROTATIONS, candidateViews, nearestView } from '../viewSnap.js'

const BASE = new Quaternion()
  .setFromAxisAngle(new Vector3(1, 0, 0), 0.5)
  .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -0.7))
const candidates = candidateViews(BASE)
const same = (a, b) => Math.abs(a.dot(b)) > 0.9999
const turn = (axis, angle) => new Quaternion().setFromAxisAngle(axis, angle)

describe('nearestView', () => {
  it('has 24 distinct candidates', () => {
    expect(CUBE_ROTATIONS).toHaveLength(24)
    for (let i = 0; i < 24; i++) {
      for (let j = i + 1; j < 24; j++) {
        expect(same(candidates[i], candidates[j])).toBe(false)
      }
    }
  })

  it('returns each candidate and its negation unchanged, on the short path', () => {
    for (const c of candidates) {
      for (const sign of [1, -1]) {
        const q = new Quaternion(c.x * sign, c.y * sign, c.z * sign, c.w * sign)
        const target = nearestView(q, BASE)
        expect(same(target, c)).toBe(true)
        expect(q.dot(target)).toBeGreaterThan(0)
      }
    }
  })

  it('snaps a small perturbation back to the same candidate', () => {
    const tilt = turn(new Vector3(1, 2, 3).normalize(), 0.3)
    candidates.forEach((c) => {
      expect(same(nearestView(tilt.clone().multiply(c), BASE), c)).toBe(true)
    })
  })

  it('snaps a roughly 90 degree turn to a different candidate', () => {
    const q = turn(new Vector3(0, 1, 0), Math.PI / 2 - 0.1).multiply(candidates[0])
    expect(same(nearestView(q, BASE), candidates[0])).toBe(false)
  })
})
