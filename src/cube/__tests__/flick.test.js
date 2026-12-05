import { describe, expect, it } from 'vitest'
import { classifyFlick } from '../flick.js'

describe('classifyFlick', () => {
  it('recognises fast swipes in each direction', () => {
    expect(classifyFlick({ dx: 100, dy: 5, durationMs: 150 })).toBe('right')
    expect(classifyFlick({ dx: -100, dy: 5, durationMs: 150 })).toBe('left')
    expect(classifyFlick({ dx: 5, dy: 100, durationMs: 150 })).toBe('down')
    expect(classifyFlick({ dx: 5, dy: -100, durationMs: 150 })).toBe('up')
  })

  it('picks the larger component on a diagonal', () => {
    expect(classifyFlick({ dx: 80, dy: 60, durationMs: 150 })).toBe('right')
    expect(classifyFlick({ dx: 60, dy: -80, durationMs: 150 })).toBe('up')
  })

  it('rejects slow gestures', () => {
    expect(classifyFlick({ dx: 100, dy: 0, durationMs: 500 })).toBeNull()
  })

  it('rejects short gestures', () => {
    expect(classifyFlick({ dx: 20, dy: 0, durationMs: 40 })).toBeNull()
  })

  it('rejects gestures under the speed limit', () => {
    expect(classifyFlick({ dx: 60, dy: 0, durationMs: 290 })).toBeNull()
  })

  it('rejects a zero or negative duration', () => {
    expect(classifyFlick({ dx: 100, dy: 0, durationMs: 0 })).toBeNull()
    expect(classifyFlick({ dx: 100, dy: 0, durationMs: -5 })).toBeNull()
  })

  it('accepts custom limits', () => {
    const limits = { maxDurationMs: 1000, minDistancePx: 10, minSpeedPxPerMs: 0.01 }
    expect(classifyFlick({ dx: 20, dy: 0, durationMs: 800 }, limits)).toBe('right')
  })

  it('throws TypeError for non-finite input', () => {
    expect(() => classifyFlick({ dx: Number.NaN, dy: 0, durationMs: 100 })).toThrow(TypeError)
    expect(() => classifyFlick({ dx: 1, dy: Infinity, durationMs: 100 })).toThrow(TypeError)
    expect(() => classifyFlick({ dx: 1, dy: 0, durationMs: undefined })).toThrow(TypeError)
  })
})