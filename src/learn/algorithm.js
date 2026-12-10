import { formatMoves, invertMove, parseNotation } from '../cube/index.js'

/**
 * Returns the inverse of a move sequence: reversed, with each move inverted.
 * @param {{face: string, turns: number}[]} moves
 * @returns {{face: string, turns: number}[]}
 */
export function invertMoves (moves) {
  return [...moves].reverse().map(invertMove)
}

/**
 * Inverts an algorithm written as text.
 * @param {string} text for example "R U R' U'"
 * @returns {string} for example "U R U' R'"
 * @throws {NotationError} when the text contains an unsupported token
 */
export function invertNotation (text) {
  return formatMoves(invertMoves(parseNotation(text)))
}
// [sequences (original, inverse, mirrors), open, close]
const split = list => list.map(m => m.split(' '))
const GROUPS = [
  [split(["R U R' U'", "U R U' R'", "R' U' R U", "U' R' U R",
    "L' U' L U", "U' L' U L", "L U L' U'", "U L U' L'"]), '(', ')'], // sexy move
  [split(["R' F R F'", "F R' F' R", "L F' L' F", "F' L F L'"]), '[', ']'] // sledgehammer
]

/**
 * Display text: sexy moves in (), sledgehammers in [], repeats collapsed to xN.
 * @param {string} text for example "R U R' U' R U R' U' R' F R F'"
 * @returns {string} for example "(R U R' U')x2 [R' F R F']"
 */
export function prettyAlgorithm (text) {
  const t = text.trim().split(/\s+/)
  const out = []
  const at = (m, i) => m.every((x, k) => t[i + k] === x)
  for (let i = 0; i < t.length;) {
    let hit
    for (const [ms, open, close] of GROUPS) {
      const m = ms.find(m => at(m, i))
      if (m) { hit = [m, open, close]; break }
    }
    if (!hit) { out.push(t[i++]); continue }
    const [m, open, close] = hit
    let n = 0
    while (at(m, i)) { n++; i += m.length }
    out.push(`${open}${m.join(' ')}${close}${n > 1 ? `x${n}` : ''}`)
  }
  return out.join(' ')
}
