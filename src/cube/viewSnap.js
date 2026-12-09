import { Quaternion, Vector3 } from 'three'

const AXIS_X = new Vector3(1, 0, 0)
const AXIS_Y = new Vector3(0, 1, 0)

/** The 24 proper rotations of the cube: closure of 90-degree turns about X and Y, deduped. */
export const CUBE_ROTATIONS = (() => {
  const list = [new Quaternion()]
  const turns = [
    new Quaternion().setFromAxisAngle(AXIS_X, Math.PI / 2),
    new Quaternion().setFromAxisAngle(AXIS_Y, Math.PI / 2)
  ]
  for (let i = 0; i < list.length; i++) {
    for (const turn of turns) {
      const next = list[i].clone().multiply(turn)
      if (!list.some((q) => Math.abs(q.dot(next)) > 0.999)) {
        list.push(next)
      }
    }
  }
  return list
})()

/**
 * Candidate views: the base (default) view composed with each cube rotation.
 * @param {Quaternion} base
 */
export function candidateViews (base) {
  return CUBE_ROTATIONS.map((s) => base.clone().multiply(s))
}

/**
 * The candidate view nearest to q, signed so slerp from q takes the short path.
 * @param {Quaternion} q current cube-group rotation
 * @param {Quaternion} base default view rotation
 * @returns {Quaternion}
 */
export function nearestView (q, base) {
  let best = null
  let bestDot = -1
  for (const c of candidateViews(base)) {
    const d = q.dot(c)
    if (Math.abs(d) > Math.abs(bestDot) || best === null) {
      best = c
      bestDot = d
    }
  }
  return bestDot < 0 ? best.set(-best.x, -best.y, -best.z, -best.w) : best
}
