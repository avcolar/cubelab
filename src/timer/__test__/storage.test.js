import { describe, expect, it } from 'vitest'
import { loadTimes, saveTimes } from '../storage.js'

function stubStorage (initial) {
  const data = new Map(initial === undefined ? [] : [['cubelab.timer.times', initial]])
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  }
}

describe('timer storage', () => {
  it('round-trips times', () => {
    const storage = stubStorage()
    const times = [{ id: 2, ms: 1234 }, { id: 1, ms: 999 }]
    saveTimes(times, storage)
    expect(loadTimes(storage)).toEqual(times)
  })

  it('returns [] when empty, corrupt or malformed', () => {
    expect(loadTimes(stubStorage())).toEqual([])
    expect(loadTimes(stubStorage('{not json'))).toEqual([])
    expect(loadTimes(stubStorage('{"id":1}'))).toEqual([])
    expect(loadTimes(stubStorage('[{"id":1,"ms":"x"}]'))).toEqual([])
  })
})
