import { blueprint, buildShip, theShip } from '$lib/tour/blueprint'
import type { Space } from '@black-whale/scene-kit/tour/types'

export function references(source: string) {
  const found = new Set<number>()
  for (const match of source.matchAll(
    /\b(?:chs?\.?|chapters?|chapitres?|chap\.?)\s*(\d{3})\b((?:\s*(?:to|and|et|à|[,&–—-])\s*\d{3}\b)*)/gi,
  )) {
    let n = +match[1]
    found.add(n)
    for (const next of match[2].matchAll(/(to|and|et|à|[,&–—-])\s*(\d{3})/gi)) {
      const end = +next[2]
      if (/to|[–—-]/i.test(next[1]) && end - n < 50) for (let i = n + 1; i < end; i++) found.add(i)
      found.add(end)
      n = end
    }
  }
  return [...found].sort((a, b) => a - b)
}

// A record describes the entire reconstruction, including the last panel it cites.
function readable(entity: { source: string; sourceFr: string }, limit: number) {
  const chapters = references(entity.source + ' / ' + entity.sourceFr)
  return chapters.length > 0 && chapters.every((n) => n <= limit)
}

export function visibleShip(limit: number | null) {
  if (limit === null) return theShip()
  const parents = new Map(blueprint.tiers.map((t) => [t.id, t.parentSpaceId]))
  const candidates = new Map(
    blueprint.spaces.filter((s) => readable(s, limit)).map((s) => [s.id, s]),
  )
  function permitted(room: Space): boolean {
    const parent = parents.get(room.tierId)
    if (!parent) return true
    const outer = candidates.get(parent)
    return !!outer && permitted(outer)
  }
  const spaces = [...candidates.values()].filter(permitted)
  const ids = new Set(spaces.map((s) => s.id))
  const levels = new Set(spaces.map((s) => s.tierId))
  const joined = ({ a, b }: { a: string; b: string }) => ids.has(a) && ids.has(b)
  return buildShip({
    ...blueprint,
    spaces,
    tiers: blueprint.tiers.filter((t) => levels.has(t.id)),
    structures: blueprint.structures.filter((s) => ids.has(s.spaceId) && readable(s, limit)),
    links: blueprint.links.filter((l) => ids.has(l.from) && ids.has(l.to) && readable(l, limit)),
    doors: blueprint.doors.filter(joined),
    seals: blueprint.seals.filter(joined),
  })
}
