import { F2L_CASES } from './f2l.js'
import { OLL_CASES } from './oll.js'
import { PLL_CASES } from './pll.js'

export const CATEGORIES = Object.freeze([
  Object.freeze({
    id: 'cross',
    name: 'CROSS',
    description: 'Solve the four edges around the first face.',
    cases: []
  }),
  Object.freeze({
    id: 'f2l',
    name: 'F2L',
    description: 'Pair corners with edges and insert them.',
    cases: F2L_CASES
  }),
  Object.freeze({
    id: 'oll',
    name: 'OLL',
    description: 'Make the last layer one colour.',
    cases: OLL_CASES
  }),
  Object.freeze({
    id: 'pll',
    name: 'PLL',
    description: 'Permute the last layer to finish.',
    cases: PLL_CASES
  })
])

/** @returns {typeof CATEGORIES[number]|null} */
export function getCategory (id) {
  return CATEGORIES.find((category) => category.id === id) ?? null
}

/** @returns {object|null} the case, or null when the category or case is unknown */
export function getCase (categoryId, caseId) {
  const category = getCategory(categoryId)
  if (category === null) {
    return null
  }
  return category.cases.find((item) => item.id === caseId) ?? null
}

/**
 * Groups cases by their `group` field, keeping first-seen order. Cases without
 * a group share one group with an empty name.
 * @param {{group?: string}[]} cases
 * @returns {{name: string, cases: object[]}[]}
 */
export function groupCases (cases) {
  const groups = []
  for (const item of cases) {
    const name = item.group ?? ''
    let group = groups.find((entry) => entry.name === name)
    if (group === undefined) {
      group = { name, cases: [] }
      groups.push(group)
    }
    group.cases.push(item)
  }
  return groups
}
/**
 * Neighbouring case ids in the order shown on the category page (grouped order).
 * @returns {{previous: string|null, next: string|null}|null} null for an unknown category or case
 */
export function getAdjacentCases (categoryId, caseId) {
  const category = getCategory(categoryId)
  if (category === null) {
    return null
  }
  const ids = groupCases(category.cases).flatMap((group) => group.cases.map((item) => item.id))
  const index = ids.indexOf(caseId)
  if (index === -1) {
    return null
  }
  return { previous: ids[index - 1] ?? null, next: ids[index + 1] ?? null }
}
