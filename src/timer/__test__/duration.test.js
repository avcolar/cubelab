import { describe, expect, it } from 'vitest'
import { MIN_STOP_MS, formatDuration, isValidStop } from '../duration'

describe('formatDuration', () => {
  it('formats times under a minute as seconds and centiseconds', () => {
    expect(formatDuration(0)).toBe('0.00')
    expect(formatDuration(9)).toBe('0.00')
    expect(formatDuration(10)).toBe('0.01')
    expect(formatDuration(1234)).toBe('1.23')
    expect(formatDuration(59999)).toBe('59.99')
  })

  it('formats times of a minute or more with minutes', () => {
    expect(formatDuration(60000)).toBe('1:00.00')
    expect(formatDuration(65430)).toBe('1:05.43')
    expect(formatDuration(3600000)).toBe('60:00.00')
  })

  it('rejects invalid input', () => {
    expect(() => formatDuration(-1)).toThrow(TypeError)
    expect(() => formatDuration(Number.NaN)).toThrow(TypeError)
    expect(() => formatDuration(Infinity)).toThrow(TypeError)
    expect(() => formatDuration('5')).toThrow(TypeError)
  })
})
describe('isValidStop', () => {
  it('rejects stops under the minimum', () => {
    expect(isValidStop(0)).toBe(false)
    expect(isValidStop(MIN_STOP_MS - 1)).toBe(false)
    expect(isValidStop(MIN_STOP_MS)).toBe(true)
  })
})
