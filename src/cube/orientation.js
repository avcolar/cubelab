import { ROTATION_NAMES } from './constants.js'

const DIRECTIONS = Object.freeze(['up', 'down', 'left', 'right'])

function isVector3 (value) {
  return Array.isArray(value) &&
    value.length === 3 &&
    value.every(Number.isFinite) &&
    value.some((v) => v !== 0)
}

/** The cube axis (x, y or z) closest to a vector, and the vector's sign along it. */
function dominantAxis (vector) {
  let index = 0
  for (let i = 1; i < 3; i += 1) {
    if (Math.abs(vector[i]) > Math.abs(vector[index])) {
      index = i
    }
  }
  return { name: ROTATION_NAMES[index], sign: vector[index] > 0 ? 1 : -1 }
}

/**
 * Maps a screen direction to a whole-cube rotation step.
 *
 * screenRight and screenUp are the screen's horizontal and vertical axes
 * expressed in cube coordinates. Left and right turn the cube about the vertical
 * screen axis; up and down about the horizontal one. Each uses the nearest cube
 * axis (x, y or z). A step of -90 degrees about a +axis is turns = +1 (convention B7).
 *
 * @param {'up'|'down'|'left'|'right'} direction the side the nearest face moves toward
 * @param {number[]} screenRight screen-right in cube coordinates
 * @param {number[]} screenUp screen-up in cube coordinates
 * @returns {{face: string, turns: number}}
 * @throws {TypeError} for an unknown direction or a malformed vector
 */
export function resolveOrientation (direction, screenRight, screenUp) {
  if (!DIRECTIONS.includes(direction)) {
    throw new TypeError(`Invalid direction: ${String(direction)}`)
  }
  if (!isVector3(screenRight) || !isVector3(screenUp)) {
    throw new TypeError('Screen axes must be non-zero finite 3-vectors.')
  }
  if (direction === 'left' || direction === 'right') {
    const { name, sign } = dominantAxis(screenUp)
    return { face: name, turns: direction === 'left' ? sign : -sign }
  }
  const { name, sign } = dominantAxis(screenRight)
  return { face: name, turns: direction === 'up' ? sign : -sign }
}