import { applyMoves, createSolvedState } from '../../cube/index.js'
import { CROSS_ORIENTATION, buildInitialMoves } from '../cross.js'
import { multiplyVector, nonZeroCount } from './helpers.js'

const SLOT_XZ = { FR: [1, 1], FL: [-1, 1], BL: [-1, -1], BR: [1, -1] }
const oriented = applyMoves(createSolvedState(), CROSS_ORIENTATION)

/** Current facing direction of every sticker, keyed by colour (the sticker's home direction, as a string). */
function stickers (cubelet) {
  const out = {}
  cubelet.home.forEach((v, axis) => {
    if (v !== 0) {
      const home = [0, 0, 0]
      home[axis] = v
      out[home.join()] = multiplyVector(cubelet.orient, home).join()
    }
  })
  return out
}

/**
 * Classifies the setup state of an F2L case (z2 frame: white bottom, y = -1 is the bottom
 * layer, y = +1 the top layer) for the pair that belongs in `slot`.
 * - corner in slot: corner pos y <= 0; edge in slot: edge pos y === 0; otherwise on top (y === 1).
 * - touching (both on top): the edge sits next to the corner in the top ring, i.e. their x/z
 *   positions are one step apart (squared distance 1), so they share exactly one side face.
 * - matched: on that shared side face both pieces show the same colour (the stickers whose
 *   current direction is the shared face have the same home direction), so the pair is joined
 *   and can be inserted as one unit. Touching but with different colours there is mismatched.
 */
export function classifyF2l (solution, slot) {
  const setup = applyMoves(createSolvedState(), buildInitialMoves(solution))
  const own = oriented.filter((c) => c.pos[1] <= 0 && c.pos[0] === SLOT_XZ[slot][0] && c.pos[2] === SLOT_XZ[slot][1] && nonZeroCount(c.home) > 1)
  const corner = setup.find((c) => c.id === own.find((c) => nonZeroCount(c.home) === 3).id)
  const edge = setup.find((c) => c.id === own.find((c) => nonZeroCount(c.home) === 2).id)
  const cornerIn = corner.pos[1] <= 0
  const edgeIn = edge.pos[1] === 0
  if (cornerIn && edgeIn) return 'Both Pieces in Slots'
  if (cornerIn) return 'Corner in Slot, Edge on Top'
  if (edgeIn) return 'Edge in Slot, Corner on Top'
  const dx = corner.pos[0] - edge.pos[0]
  const dz = corner.pos[2] - edge.pos[2]
  if (dx * dx + dz * dz !== 1) return 'Disconnected Pairs in the Top Layer'
  const shared = (dx === 0 ? [corner.pos[0], 0, 0] : [0, 0, corner.pos[2]]).join()
  const colourOn = (c) => Object.keys(stickers(c)).find((home) => stickers(c)[home] === shared)
  return colourOn(corner) === colourOn(edge) ? 'Ready-to-Insert / Free Pairs' : 'Connected Pairs (Top Layer)'
}
