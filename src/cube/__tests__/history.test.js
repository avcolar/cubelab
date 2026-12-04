import { describe, expect, it } from 'vitest'
import { createHistory } from '../history.js'
import { parseNotation } from '../notation.js'
import { applyMove, applyMoves, createSolvedState } from '../state.js'

describe('createHistory', () => {
  it('starts empty and returns null when undoing', () => {
    const history = createHistory()
    expect(history.length).toBe(0)
    expect(history.undo()).toBeNull()
  })

  it('returns inverses in last-in, first-out order', () => {
    const history = createHistory()
    history.push({ face: 'R', turns: 1 })
    history.push({ face: 'U', turns: 2 })
    history.push({ face: 'F', turns: -1 })
    expect(history.undo()).toEqual({ face: 'F', turns: 1 })
    expect(history.undo()).toEqual({ face: 'U', turns: 2 })
    expect(history.undo()).toEqual({ face: 'R', turns: -1 })
    expect(history.undo()).toBeNull()
  })

  it('does not record the undone move again', () => {
    const history = createHistory()
    history.push({ face: 'R', turns: 1 })
    history.undo()
    expect(history.length).toBe(0)
  })

  it('clear removes all entries', () => {
    const history = createHistory()
    history.push({ face: 'R', turns: 1 })
    history.clear()
    expect(history.length).toBe(0)
    expect(history.toArray()).toEqual([])
  })

  it('stores copies, so later mutation of the caller object has no effect', () => {
    const history = createHistory()
    const move = { face: 'R', turns: 1 }
    history.push(move)
    move.face = 'L'
    expect(history.toArray()).toEqual([{ face: 'R', turns: 1 }])
  })

  it('toArray returns a copy', () => {
    const history = createHistory()
    history.push({ face: 'R', turns: 1 })
    history.toArray()[0].face = 'L'
    expect(history.toArray()).toEqual([{ face: 'R', turns: 1 }])
  })

  it('rejects invalid moves', () => {
    const history = createHistory()
    expect(() => history.push({ face: 'X', turns: 1 })).toThrow(TypeError)
    expect(() => history.push(null)).toThrow(TypeError)
    expect(history.length).toBe(0)
  })
})

describe('Undo integration', () => {
  it('undoing every recorded move restores the solved state', () => {
    const moves = parseNotation("R U2 F' D L2 B' R' U")
    const history = createHistory()
    let state = createSolvedState()
    for (const move of moves) {
      state = applyMove(state, move)
      history.push(move)
    }
    expect(state).not.toEqual(createSolvedState())

    let inverse = history.undo()
    while (inverse !== null) {
      state = applyMove(state, inverse) // applied without pushing to history
      inverse = history.undo()
    }
    expect(state).toEqual(createSolvedState())
    expect(history.length).toBe(0)
  })

  it('a single undo restores the previous state', () => {
    const history = createHistory()
    const before = applyMoves(createSolvedState(), parseNotation('R U'))
    const move = { face: 'F', turns: 1 }
    const after = applyMove(before, move)
    history.push(move)
    expect(applyMove(after, history.undo())).toEqual(before)
  })
})