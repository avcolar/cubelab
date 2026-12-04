import { FACE_NAMES, FACES, MOVE_SPECS, SLICE_NAMES } from './constants.js'

const MIN_AXIS_LENGTH = 1e-6

const FACE_BY_AXIS_AND_SIGN = {}
for (const face of FACE_NAMES) {
  const { axis, sign } = FACES[face]
  FACE_BY_AXIS_AND_SIGN[`${axis}:${sign}`] = face
}

/** Sign of e_i x e_j for distinct axis indices i and j (x, y, z cyclic). */
function crossSign (i, j) {
  return (j - i + 3) % 3 === 1 ? 1 : -1
}

function readNormal (normal) {
  const valid = Array.isArray(normal) &&
    normal.length === 3 &&
    normal.every(Number.isInteger) &&
    normal.filter((v) => v !== 0).length === 1 &&
    normal.every((v) => Math.abs(v) <= 1)
  if (!valid) {
    throw new TypeError(`Invalid face normal: ${JSON.stringify(normal)}`)
  }
  const axis = normal.findIndex((v) => v !== 0)
  return { axis, sign: normal[axis] }
}

function assertPosition (position) {
  const valid = Array.isArray(position) &&
    position.length === 3 &&
    position.every((v) => v === -1 || v === 0 || v === 1)
  if (!valid) {
    throw new TypeError(`Invalid cubelet position: ${JSON.stringify(position)}`)
  }
}

/**
 * Converts a swipe on a cubelet face into a face or slice turn.
 *
 * @param {Object} input
 * @param {number[]} input.normal    outward face normal touched, one non-zero component of +/-1
 * @param {number[]} input.position  logical position of the touched cubelet, entries in {-1, 0, 1}
 * @param {number[]} input.swipe     [dx, dy] in screen pixels (y grows downward)
 * @param {number[][]} input.axisScreen screen-space vectors [dx, dy] for a one-unit step along
 *   +x, +y and +z, measured at the touched face, in the same pixel space as swipe
 * @returns {{face: string, turns: number}|null} null when the swipe is zero or the
 *   projection is degenerate. A swipe on a middle row or column returns a slice move.
 * @throws {TypeError} when normal or position is malformed
 */
export function resolveSwipe ({ normal, position, swipe, axisScreen }) {
  const { axis: normalAxis, sign: normalSign } = readNormal(normal)
  assertPosition(position)

  let tangentAxis = -1
  let bestProjection = 0
  for (let axis = 0; axis < 3; axis += 1) {
    if (axis === normalAxis) {
      continue
    }
    const [sx, sy] = axisScreen[axis]
    const length = Math.hypot(sx, sy)
    if (length < MIN_AXIS_LENGTH) {
      continue
    }
    const projection = (swipe[0] * sx + swipe[1] * sy) / length
    if (Math.abs(projection) > Math.abs(bestProjection)) {
      bestProjection = projection
      tangentAxis = axis
    }
  }
  if (tangentAxis === -1) {
    return null
  }

  const tangentSign = bestProjection > 0 ? 1 : -1
  const rotationAxis = 3 - normalAxis - tangentAxis
  const layerSign = position[rotationAxis]

  // A positive rotation about +rotationAxis moves a surface point with normal n in
  // the direction (+rotationAxis x n). Choose the rotation sense that follows the swipe.
  const rotationSign = normalSign * crossSign(rotationAxis, normalAxis) * tangentSign
  const moveName = layerSign === 0
    ? SLICE_NAMES[rotationAxis]
    : FACE_BY_AXIS_AND_SIGN[`${rotationAxis}:${layerSign}`]
  // Logic module convention (B7): angle about +axis = -sign * turns * 90 degrees.
  const turns = -MOVE_SPECS[moveName].sign * rotationSign
  return { face: moveName, turns }
}