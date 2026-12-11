import { applyMoves, createSolvedState } from '../cube/index.js'
import { THEME, toCssColor } from '../theme.js'
import { CROSS_ORIENTATION, buildInitialMoves } from './cross.js'

const FACE_BY_HOME = { '1,0,0': 'R', '-1,0,0': 'L', '0,1,0': 'U', '0,-1,0': 'D', '0,0,1': 'F', '0,0,-1': 'B' }
const YELLOW = toCssColor(THEME.stickers.D)
const GREY = toCssColor(THEME.patternMuted)

/** orient is a row-major 3x3 matrix, as in applyMove. */
function multiply (m, v) {
  return [0, 1, 2].map((row) => m[row * 3] * v[0] + m[row * 3 + 1] * v[1] + m[row * 3 + 2] * v[2] + 0)
}

/**
 * Every sticker of the cube: its world position, current facing direction and colour (the
 * colour of the face whose home normal it is).
 * @returns {{id: number, pos: number[], dir: number[], color: string}[]}
 */
export function stickersOf (state) {
  const out = []
  for (const cubelet of state) {
    cubelet.home.forEach((v, axis) => {
      if (v !== 0) {
        const home = [0, 0, 0]
        home[axis] = v
        out.push({
          id: cubelet.id,
          pos: cubelet.pos,
          dir: multiply(cubelet.orient, home),
          color: toCssColor(THEME.stickers[FACE_BY_HOME[home.join()]])
        })
      }
    })
  }
  return out
}

/**
 * Last-layer view from above (z2 frame: yellow layer on top, front at the bottom, right = +x).
 * `top` is 9 colours row by row; each side is 3 colours (front/back left to right, left/right
 * back to front). Null entries are not occupied (only for a malformed state).
 */
export function lastLayerStickers (state) {
  const out = { top: Array(9).fill(null), front: Array(3).fill(null), back: Array(3).fill(null), left: Array(3).fill(null), right: Array(3).fill(null) }
  for (const s of stickersOf(state)) {
    if (s.pos[1] !== 1) continue
    const [dx, dy, dz] = s.dir
    const col = s.pos[0] + 1
    const row = s.pos[2] + 1
    if (dy === 1) out.top[row * 3 + col] = s.color
    else if (dz === 1) out.front[col] = s.color
    else if (dz === -1) out.back[col] = s.color
    else if (dx === 1) out.right[row] = s.color
    else if (dx === -1) out.left[row] = s.color
  }
  return out
}

const CELL = 14
const GAP = 2
const STRIP = 4

/** Rects for the 3x3 top plus 12 side strips, in a 58 x 58 box. */
function lastLayerRects (ll, colorOf) {
  const o = STRIP + GAP
  const span = 3 * CELL + 2 * GAP
  const far = o + span + GAP
  const rects = []
  ll.top.forEach((c, i) => rects.push({ x: o + (i % 3) * (CELL + GAP), y: o + Math.floor(i / 3) * (CELL + GAP), w: CELL, h: CELL, c: colorOf(c) }))
  for (let i = 0; i < 3; i += 1) {
    const at = o + i * (CELL + GAP)
    rects.push({ x: at, y: 0, w: CELL, h: STRIP, c: colorOf(ll.back[i]) })
    rects.push({ x: at, y: far, w: CELL, h: STRIP, c: colorOf(ll.front[i]) })
    rects.push({ x: 0, y: at, w: STRIP, h: CELL, c: colorOf(ll.left[i]) })
    rects.push({ x: far, y: at, w: STRIP, h: CELL, c: colorOf(ll.right[i]) })
  }
  return { w: far + STRIP, h: far + STRIP, rects }
}

const oriented = applyMoves(createSolvedState(), CROSS_ORIENTATION)
// The FR pair (corner and edge) the case is about; its stickers stay in real colours wherever it is.
const PAIR_IDS = oriented
  .filter((c) => c.pos[1] <= 0 && c.pos[0] === 1 && c.pos[2] === 1 && c.home.filter((v) => v !== 0).length > 1)
  .map((c) => c.id)
// Last-layer cubelets (top layer in the z2 frame), centre included; greyed in the F2L picture.
const LAST_LAYER_IDS = oriented.filter((c) => c.pos[1] === 1).map((c) => c.id)

// Isometric view from the front-right-top corner: front (+z) to the left, right (+x) to the right.
const ISO_COS = Math.cos(Math.PI / 6)
const SCALE = 10
const BOX = { w: Math.round(6 * ISO_COS * SCALE) + 2, h: 6 * SCALE + 2 }
const project = ([x, y, z]) => [
  ((x - z) * ISO_COS + 3 * ISO_COS) * SCALE + 1,
  (((x + z) * 0.5 - y) + 3) * SCALE + 1
]
const polygon = (points) => points.map((p) => project(p).map((v) => v.toFixed(1)).join(',')).join(' ')

/** Corners of a sticker square lying on the cube face at `center`, facing along axis `axis`. */
function facelet (center, axis, half) {
  const [a, b] = [0, 1, 2].filter((k) => k !== axis)
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
    const point = [...center]
    point[a] += u * half
    point[b] += v * half
    return point
  })
}

/**
 * The cube seen in 3D (isometric: top, front and right faces) for an F2L case. Everything is in
 * real colours except the last-layer pieces (other than the FR pair), which are grey.
 * Limit: stickers on the bottom, back and left faces are hidden, so a pair that has moved to
 * the back or left slots is only partly visible.
 * @returns {{points: string, c: string}[]} polygons back to front (order does not matter)
 */
export function f2lCube (state) {
  const polys = []
  const faces = [
    [[-1.5, 1.5, -1.5], [1.5, 1.5, -1.5], [1.5, 1.5, 1.5], [-1.5, 1.5, 1.5]],
    [[-1.5, 1.5, 1.5], [1.5, 1.5, 1.5], [1.5, -1.5, 1.5], [-1.5, -1.5, 1.5]],
    [[1.5, 1.5, 1.5], [1.5, 1.5, -1.5], [1.5, -1.5, -1.5], [1.5, -1.5, 1.5]]
  ]
  for (const face of faces) polys.push({ points: polygon(face), c: toCssColor(THEME.crossMuted) })
  for (const sticker of stickersOf(state)) {
    const axis = sticker.dir.findIndex((v) => v === 1)
    if (axis === -1) continue // facing down, back or left: hidden
    const center = [...sticker.pos]
    center[axis] += 0.5
    const lastLayer = LAST_LAYER_IDS.includes(sticker.id) && !PAIR_IDS.includes(sticker.id)
    polys.push({ points: polygon(facelet(center, axis, 0.44)), c: lastLayer ? GREY : sticker.color })
  }
  return polys
}

const SHORTEN = 4
const HEAD_LEN = 3.5
const HEAD_HALF = 2

const centre = ([x, , z]) => [6 + (x + 1) * 16 + 7, 6 + (z + 1) * 16 + 7]

/** Triangle with its tip at (x, y), pointing along unit vector (ux, uy). */
function head (x, y, ux, uy) {
  const bx = x - ux * HEAD_LEN
  const by = y - uy * HEAD_LEN
  return [[x, y], [bx - uy * HEAD_HALF, by + ux * HEAD_HALF], [bx + uy * HEAD_HALF, by - ux * HEAD_HALF]]
    .map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')
}

/**
 * Arrows for a PLL case between the last-layer slots whose piece is not where it belongs
 * (orientation ignored). A 2-cycle is one double-headed arrow, longer cycles one arrow per piece.
 * @returns {{line: number[], heads: string[]}[]}
 */
export function pllArrows (state) {
  const target = new Map(oriented.map((c) => [c.id, c.pos.join()]))
  const slots = new Map(oriented.map((c) => [c.pos.join(), c.pos]))
  const next = new Map() // current slot -> slot the piece there belongs in
  for (const c of state) {
    if (LAST_LAYER_IDS.includes(c.id) && c.pos.join() !== target.get(c.id)) next.set(c.pos.join(), target.get(c.id))
  }
  const arrows = []
  for (const [from, to] of next) {
    const double = next.get(to) === from
    if (double && from > to) continue
    const [x1, y1] = centre(slots.get(from))
    const [x2, y2] = centre(slots.get(to))
    const d = Math.hypot(x2 - x1, y2 - y1)
    const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d]
    const [sx, sy, ex, ey] = [x1 + ux * SHORTEN, y1 + uy * SHORTEN, x2 - ux * SHORTEN, y2 - uy * SHORTEN]
    const heads = [head(ex, ey, ux, uy)]
    if (double) heads.push(head(sx, sy, -ux, -uy))
    arrows.push({ line: [sx, sy, ex, ey], heads })
  }
  return arrows
}

const cache = new Map()

/**
 * Pattern picture of a case as plain rects: `{w, h, rects: {x, y, w, h, c}[]}` (c is a CSS colour).
 * Memoised per category/case id. Returns null for categories without pictures.
 */
export function getPattern (categoryId, item) {
  const key = `${categoryId}/${item.id}`
  if (!cache.has(key)) {
    const state = applyMoves(createSolvedState(), buildInitialMoves(item.solution))
    let pattern = null
    if (categoryId === 'oll') {
      pattern = lastLayerRects(lastLayerStickers(state), (c) => (c === YELLOW ? YELLOW : GREY))
    } else if (categoryId === 'pll') {
      pattern = { ...lastLayerRects(lastLayerStickers(state), (c) => c ?? GREY), arrows: pllArrows(state) }
    } else if (categoryId === 'f2l') {
      pattern = { w: BOX.w, h: BOX.h, rects: [], polys: f2lCube(state) }
    }
    cache.set(key, pattern)
  }
  return cache.get(key)
}
