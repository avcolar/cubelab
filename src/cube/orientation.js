const DIRECTIONS = Object.freeze(['up', 'down', 'left', 'right'])

/**
 * Maps an on-screen arrow to a whole-cube rotation, relative to the camera.
 * Left and right turn the cube about the vertical axis (y). Up and down turn it
 * about the horizontal screen axis, expressed as x or z, whichever is closer to it.
 *
 * Camera convention (matches useCubeRenderer): the camera sits at
 * (sin(azimuth), ., cos(azimuth)) and the screen-right axis is
 * (cos(azimuth), 0, -sin(azimuth)) in cube coordinates.
 *
 * @param {'up'|'down'|'left'|'right'} direction the side the nearest face moves toward
 * @param {number} azimuth camera azimuth in radians
 * @returns {{face: string, turns: number}}
 * @throws {TypeError} for an unknown direction or a non-finite azimuth
 */
export function resolveOrientation (direction, azimuth) {
  if (!DIRECTIONS.includes(direction)) {
    throw new TypeError(`Invalid direction: ${String(direction)}`)
  }
  if (!Number.isFinite(azimuth)) {
    throw new TypeError('Azimuth must be a finite number.')
  }
  if (direction === 'left') {
    return { face: 'y', turns: 1 }
  }
  if (direction === 'right') {
    return { face: 'y', turns: -1 }
  }
  const rightX = Math.cos(azimuth)
  const rightZ = -Math.sin(azimuth)
  const useX = Math.abs(rightX) >= Math.abs(rightZ)
  const component = useX ? rightX : rightZ
  const base = component > 0 ? 1 : -1
  return { face: useX ? 'x' : 'z', turns: direction === 'up' ? base : -base }
}