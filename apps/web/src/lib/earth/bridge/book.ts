export type Book = { recent: string[]; favorites: string[]; trail: string[] }
const key = 'hunter-earth:v1'
function clean(value: unknown) {
  return Array.isArray(value)
    ? value
        .filter(
          (v): v is string =>
            typeof v === 'string' && /^(he-\d{3}|sector-[a-z0-9-]{1,60})$/.test(v),
        )
        .slice(0, 40)
    : []
}
export function readBook(): Book {
  try {
    const b = JSON.parse(localStorage.getItem(key) ?? '{}')
    return { recent: clean(b.recent), favorites: clean(b.favorites), trail: clean(b.trail) }
  } catch {
    return { recent: [], favorites: [], trail: [] }
  }
}
export function edit(b: Book, list: keyof Book, id: string): Book {
  const others = b[list].filter((v) => v !== id)
  if (list === 'recent') return { ...b, recent: [id, ...others].slice(0, 15) }
  const next = others.length < b[list].length ? others : [...others, id].slice(-40)
  return { ...b, [list]: next }
}
export function save(b: Book) {
  try {
    localStorage.setItem(key, JSON.stringify(b))
    return true
  } catch {
    return false
  }
}
export function readable(b: Book, places: Map<string, string>) {
  const visible = (ids: string[]) => ids.filter((id) => places.has(id))
  return { recent: visible(b.recent), favorites: visible(b.favorites), trail: visible(b.trail) }
}
