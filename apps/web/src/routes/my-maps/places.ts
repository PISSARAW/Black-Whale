import { foldSearch } from '@black-whale/archive/search/text'
import { deckName, type Pin, type Deck, type Plan } from './atlas'

export type Place = Pick<Pin, 'x' | 'y' | 'deck'> & {
  space?: string
  name: string
  nameFr: string
  short?: [string, string]
}
export type Match = Pick<Pin, 'x' | 'y' | 'deck' | 'label'> & {
  index: number
  space?: string
  layer?: number
}

export function results(
  places: Place[],
  pins: Pin[],
  search: { text: string; fr: boolean; deck: Deck; allowed?: (pin: Pin) => boolean },
) {
  const words = foldSearch(search.text).split(' ').filter(Boolean)
  if (!words.length) return []
  const matches = (name: string, deck: Deck) => {
    const haystack = foldSearch(name + ' ' + deckName(deck))
    return words.every((w) => haystack.includes(w))
  }
  const own = pins.flatMap((p, index) =>
    matches(p.label, p.deck) && (search.allowed?.(p) ?? true) ? [{ ...p, index }] : [],
  )
  const found = places
    .filter((p) => matches(p.name + ' ' + p.nameFr, p.deck))
    .sort((a, b) => Number(b.deck === search.deck) - Number(a.deck === search.deck))
    .map((p) => ({ ...p, label: search.fr ? p.nameFr : p.name, index: -1 }))
  return [...own, ...found].slice(0, 8)
}

export function shortcuts(places: Place[], deck: Deck, fr: boolean) {
  const seen = new Set<string>()
  const rows: Match[] = []
  for (const place of places) {
    if (place.deck !== deck) continue
    const key = place.name.replace(/\s*(\(.*|\d+.*)$/, '').trim()
    if (seen.has(key)) continue
    seen.add(key)
    rows.push({ ...place, label: fr ? place.nameFr : place.name, index: -1 })
    if (rows.length === 3) break
  }
  return rows
}

export function withoutNotes(plan: Plan): Plan {
  return {
    ...plan,
    layers: plan.layers.map((layer) => ({
      ...layer,
      pins: layer.pins.map((p) => ({ ...p, note: '' })),
    })),
  }
}

// Each deck uses the 350 m wide blueprint frame. No scale is assigned to transfers.
export function routeStats(pins: Pin[]) {
  let metres = 0,
    transfers = 0
  pins.slice(1).forEach((p, i) => {
    const from = pins[i]
    if (p.deck !== from.deck) transfers++
    else metres += Math.hypot(p.x - from.x, p.y - from.y) * 0.35
  })
  return { metres: Math.round(metres), transfers }
}
