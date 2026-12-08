import { describe, expect, it } from 'vitest'
import { FACE_NAMES, SHUFFLE_MOVE_NAMES } from '../constants.js'
import { isValidMove } from '../notation.js'
import { generateShuffle } from '../shuffle.js'

function createSeededRandom (seed) {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}

describe('generateShuffle', () => {
  it('emits only face moves when facesOnly is set', () => {
    const moves = generateShuffle(200, Math.random, true)
    expect(moves.every((m) => FACE_NAMES.includes(m.face))).toBe(true)
  })

  it('returns the requested number of valid moves', () => {
    const moves = generateShuffle(20)
    expect(moves).toHaveLength(20)
    expect(moves.every(isValidMove)).toBe(true)
  })

  it('defaults to 20 moves', () => {
    expect(generateShuffle()).toHaveLength(20)
  })

  it('returns an empty list for zero', () => {
    expect(generateShuffle(0)).toEqual([])
  })

  it('never repeats a move name on consecutive moves', () => {
    const random = createSeededRandom(12345)
    for (let run = 0; run < 200; run += 1) {
      const moves = generateShuffle(30, random)
      for (let i = 1; i < moves.length; i += 1) {
        expect(moves[i].face).not.toBe(moves[i - 1].face)
      }
    }
  })

  it('uses only faces and middle slices, and includes a slice over a long run', () => {
    const names = new Set(generateShuffle(500, createSeededRandom(99)).map((m) => m.face))
    for (const name of names) {
      expect(SHUFFLE_MOVE_NAMES).toContain(name)
    }
    expect(names.has('M') || names.has('E') || names.has('S')).toBe(true)
  })

  it('is deterministic for an identical random source', () => {
    expect(generateShuffle(25, createSeededRandom(7)))
      .toEqual(generateShuffle(25, createSeededRandom(7)))
  })

  it('produces valid moves at the extremes of the random range', () => {
    expect(generateShuffle(10, () => 0).every(isValidMove)).toBe(true)
    expect(generateShuffle(10, () => 0.999999).every(isValidMove)).toBe(true)
  })

  it('rejects invalid counts', () => {
    expect(() => generateShuffle(-1)).toThrow(TypeError)
    expect(() => generateShuffle(1.5)).toThrow(TypeError)
    expect(() => generateShuffle('3')).toThrow(TypeError)
  })
})