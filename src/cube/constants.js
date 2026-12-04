/** Face names in a fixed order. */
export const FACE_NAMES = Object.freeze(['U', 'D', 'L', 'R', 'F', 'B'])

/** Permitted values of Move.turns: clockwise, half turn, counter-clockwise. */
export const ALLOWED_TURNS = Object.freeze([1, 2, -1])

/**
 * Outward normal of each face as an axis index (0 = x, 1 = y, 2 = z) and a sign.
 * Coordinates are right-handed: +x right, +y up, +z toward the viewer.
 */
export const FACES = Object.freeze({
  U: Object.freeze({ axis: 1, sign: 1 }),
  D: Object.freeze({ axis: 1, sign: -1 }),
  L: Object.freeze({ axis: 0, sign: -1 }),
  R: Object.freeze({ axis: 0, sign: 1 }),
  F: Object.freeze({ axis: 2, sign: 1 }),
  B: Object.freeze({ axis: 2, sign: -1 })
})

/** Row-major 3x3 identity matrix. */
export const IDENTITY = Object.freeze([1, 0, 0, 0, 1, 0, 0, 0, 1])

/**
 * Row-major matrices for a +90 degree rotation about the +x, +y and +z axes,
 * indexed by axis. These are exact integer matrices; no trigonometry is used.
 */
export const QUARTER_TURN_BASE = Object.freeze([
  Object.freeze([1, 0, 0, 0, 0, -1, 0, 1, 0]),
  Object.freeze([0, 0, 1, 0, 1, 0, -1, 0, 0]),
  Object.freeze([0, -1, 0, 1, 0, 0, 0, 0, 1])
])