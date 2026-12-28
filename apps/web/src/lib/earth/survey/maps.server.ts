import raw from '../../../../../../data/geography/maps.tsv?raw'
import catalogue from '../views/catalogue.json'
export const maps = raw
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => {
    const [number, page, context, source] = line.split('\t')
    const chapter = Number(number)
    if (!Number.isSafeInteger(chapter) || chapter < 1 || !source) throw Error('Invalid map lead')
    return { chapter, page: page === '?' ? null : page, context, source }
  })
// Same chapter is a review candidate, never proof that two maps coincide.
export function crosscheck() {
  const index = new Map<number, Set<string>>()
  for (const [id, item] of Object.entries(catalogue)) {
    for (const f of item.frames) {
      if (f.media !== 'Manga' || !['map', 'plan'].includes(f.kind)) continue
      const n = Number(/^Ch\. (\d+)$/.exec(f.number)?.[1])
      if (!Number.isSafeInteger(n)) continue
      if (!index.has(n)) index.set(n, new Set())
      index.get(n)!.add(id)
    }
  }
  return maps.map((m) => ({ ...m, candidates: [...(index.get(m.chapter) ?? [])] }))
}
