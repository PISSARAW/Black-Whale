import type { Place } from './entities.js'
import { member, placeId, type PlaceId } from './model.js'
const predicates = [
  'inside',
  'near',
  'northOf',
  'southOf',
  'westOf',
  'eastOf',
  'startsAt',
  'reachableFrom',
  'border',
] as const
export function constraints(all: Place[]) {
  const ids = new Set(all.map((p) => p.id))
  if (ids.size !== all.length) throw Error('Duplicate place')
  const parents = new Map<PlaceId, PlaceId>()
  const edges = all.flatMap((p) => {
    if (p.relation === '-' && p.target === '-') return []
    const target = placeId(p.target)
    if (!ids.has(target) || target === p.id) throw Error('Invalid target ' + p.id)
    const predicate = member(p.relation, predicates)
    if (predicate === 'inside') parents.set(p.id, target)
    return [{ subject: p.id, predicate, target, source: p.source }]
  })
  for (const id of parents.keys()) checkChain(id, parents)
  return edges
}
function checkChain(start: PlaceId, parents: Map<PlaceId, PlaceId>) {
  const seen = new Set()
  let id: PlaceId | undefined = start
  while (id) {
    if (seen.has(id)) throw Error('Containment cycle ' + id)
    seen.add(id)
    id = parents.get(id)
  }
}
