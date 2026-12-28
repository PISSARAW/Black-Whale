const key = 'hunter-earth:mastery:v1'
export const changed = 'earth-mastery'
export function load() {
  try {
    const values: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(values) || !values.every((v) => typeof v === 'string')) return
    return new Set<string>(values)
  } catch {
    return
  }
}
export function award(id: string) {
  const known = load()
  if (!known) return false
  if (known.has(id)) return true
  try {
    known.add(id)
    localStorage.setItem(key, JSON.stringify([...known]))
    window.dispatchEvent(new Event(changed))
    return true
  } catch {
    return false
  }
}
export function rank(count: number, fr: boolean) {
  const names = fr
    ? ['Novice', 'Éclaireur', 'Cartographe', 'Maître de l’atlas']
    : ['Novice', 'Scout', 'Cartographer', 'Atlas master']
  const thresholds = [5, 15, 30]
  const index = thresholds.filter((t) => count >= t).length
  return { label: names[index]!, goal: thresholds[index] }
}
export function visible(allowed: string[]) {
  const known = load()
  return [...new Set(allowed)].filter((id) => known?.has(id))
}
