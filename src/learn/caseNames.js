/**
 * Adds `name` to each case as "<singular> <n>" (n = 1-based index within its group, array
 * order) unless the case already has a literal name.
 * @param {{group: string, name?: string}[]} cases
 * @param {Record<string, string>} singularByGroup group name -> singular pattern name
 */
export function nameCases (cases, singularByGroup) {
  const counts = {}
  return cases.map((item) => {
    counts[item.group] = (counts[item.group] ?? 0) + 1
    return { ...item, name: item.name ?? `${singularByGroup[item.group]} ${counts[item.group]}` }
  })
}
