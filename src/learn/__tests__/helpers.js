import { invertNotation } from '../algorithm.js'

/** The shuffle for a solution: its inverse, as notation. */
export function shuffleFor (solution) {
  return invertNotation(solution)
}