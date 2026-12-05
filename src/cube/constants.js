/** Outer face names in a fixed order. */
export const FACE_NAMES = Object.freeze(['U', 'D', 'L', 'R', 'F', 'B'])

/** Middle-layer slices, indexed by their rotation axis (0 = x, 1 = y, 2 = z). */
export const SLICE_NAMES = Object.freeze(['M', 'E', 'S'])

/** Whole-cube rotations, indexed by their rotation axis. */
export const ROTATION_NAMES = Object.freeze(['x', 'y', 'z'])

/** Wide moves: an outer face together with the adjacent middle layer. */
export const WIDE_NAMES = Object.freeze(['u', 'd', 'l', 'r', 'f', 'b'])

/** Every move name accepted by the logic module. */
export const MOVE_NAMES = Object.freeze([
  ...FACE_NAMES,
  ...SLICE_NAMES,
  ...ROTATION_NAMES,
  ...WIDE_NAMES
])

/** Move names Shuffle may choose from (no rotations and no wide moves). */
export const SHUFFLE_MOVE_NAMES = Object.freeze([...FACE_NAMES, ...SLICE_NAMES])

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

const ALL_LAYERS = [-1, 0, 1]

function createMoveSpec (axis, layers, sign) {
  return Object.freeze({ axis, layers: Object.freeze([...layers]), sign })
}

/**
 * For each move: the rotation axis, the layer coordinates along that axis that
 * move, and the reference sign. A clockwise move (turns = 1) is a rotation of
 * -sign * 90 degrees about the +axis (convention B7).
 * M follows L, E follows D, S follows F; x follows R, y follows U, z follows F.
 * A wide move turns the same way as its face: r = R M', l = L M, u = U E',
 * d = D E, f = F S, b = B S'.
 */
export const MOVE_SPECS = Object.freeze({
  U: createMoveSpec(1, [1], 1),
  D: createMoveSpec(1, [-1], -1),
  L: createMoveSpec(0, [-1], -1),
  R: createMoveSpec(0, [1], 1),
  F: createMoveSpec(2, [1], 1),
  B: createMoveSpec(2, [-1], -1),
  M: createMoveSpec(0, [0], -1),
  E: createMoveSpec(1, [0], -1),
  S: createMoveSpec(2, [0], 1),
  x: createMoveSpec(0, ALL_LAYERS, 1),
  y: createMoveSpec(1, ALL_LAYERS, 1),
  z: createMoveSpec(2, ALL_LAYERS, 1),
  u: createMoveSpec(1, [1, 0], 1),
  d: createMoveSpec(1, [-1, 0], -1),
  l: createMoveSpec(0, [-1, 0], -1),
  r: createMoveSpec(0, [1, 0], 1),
  f: createMoveSpec(2, [1, 0], 1),
  b: createMoveSpec(2, [-1, 0], -1)
})