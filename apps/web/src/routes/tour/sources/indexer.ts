import { theShip, deckOf } from '$lib/tour/blueprint'
import type { Space, Structure, Provenance, Tier } from '$lib/tour/types'
import { foldSearch, searchWords } from '$lib/search/text'

export const featured = [
  'tier-1-princes-burial-chamber-rotunda',
  'tier-1-banquet-hall',
  'tier-1-royal-residential-sector-room-1014',
  'tier-1-royal-residential-sector-room-1014-living',
  'tier-1-vip-casino',
  'tier-1-vip-jail',
]
export const proofs: Provenance[] = ['panel', 'plan', 'map', 'inferred']
export type RecordKind = 'room' | 'item'
export type Entry = {
  id: string
  room: Space
  item?: Structure
  title: string
  source: string
  refs: number[]
  proof: Provenance
  deck: Tier
  level: Tier
  terms: string
  label: string
}
export type Mode = 'room' | 'deck' | 'graph'
export type Filter = {
  query: string
  deck: string
  proof: string
  chapter: number
  kind: RecordKind | 'all'
}
export const empty: Filter = { query: '', deck: '', proof: '', chapter: 0, kind: 'all' }
export type Mark = { saved?: boolean; note?: string; highlight?: boolean }
export type Marks = Record<string, Mark>
export type Chapters = Record<number, { name: string; readable: boolean }>
export function references(source: string) {
  const found = new Set<number>()
  for (const match of source.matchAll(
    /\b(?:chs?\.?|chapters?|chap\.?)\s*(\d{3})\b((?:\s*(?:to|and|[,&–—-])\s*\d{3}\b)*)/gi,
  )) {
    let n = +match[1]
    found.add(n)
    for (const next of match[2].matchAll(/(to|and|[,&–—-])\s*(\d{3})/gi)) {
      const end = +next[2]
      if (/to|[–—-]/i.test(next[1]) && end - n < 50) for (let i = n + 1; i < end; i++) found.add(i)
      found.add(end)
      n = end
    }
  }
  return [...found].sort((a, b) => a - b)
}

export function catalogue(fr: boolean) {
  const ship = theShip()
  const name = (v: { name: string; nameFr: string }) => (fr ? v.nameFr : v.name)
  const rows: Entry[] = []
  const byRoom = new Map<string, Entry[]>()
  const byChapter = new Map<number, Entry[]>()
  const bySource = new Map<string, Entry[]>()
  const interiors = new Map(
    ship.tiers.filter((t) => t.parentSpaceId).map((t) => [t.parentSpaceId!, ship.plans.get(t.id)!]),
  )
  const byId = new Map<string, Entry>()
  function add(room: Space, item?: Structure) {
    const entity = item ?? room
    const level = ship.plans.get(room.tierId)!.tier
    const deck = deckOf(ship, level.id) ?? level
    const title = name(entity)
    const source = fr ? entity.sourceFr : entity.source
    const refs = references(entity.source)
    const label = foldSearch(title)
    const row: Entry = {
      id: entity.id,
      room,
      item,
      title,
      source,
      proof: entity.provenance,
      refs,
      level,
      deck,
      label,
      terms: foldSearch(
        [
          title,
          name(room),
          name(level),
          name(deck),
          source,
          entity.name,
          entity.nameFr,
          refs.join(' '),
        ].join(' '),
      ),
    }
    rows.push(row)
    byId.set(row.id, row)
    if (item) append(byRoom, room.id, row)
    for (const n of refs) append(byChapter, n, row)
    append(bySource, entity.source, row)
  }
  for (const room of ship.blueprint.spaces) add(room)
  for (const item of ship.structures) {
    const room = ship.spaces.get(item.spaceId)
    if (room) add(room, item)
  }
  const chapters = [...byChapter.keys()].sort((a, b) => a - b)
  const priority = (e: Entry) =>
    featured.includes(e.id) ? featured.indexOf(e.id) : featured.length
  rows.sort((a, b) => priority(a) - priority(b))
  return { rows, byId, byRoom, byChapter, chapters, bySource, ship, name, interiors }
}

function append<K>(map: Map<K, Entry[]>, key: K, row: Entry) {
  const list = map.get(key)
  if (list) list.push(row)
  else map.set(key, [row])
}

export type Library = ReturnType<typeof catalogue>
export function members(lib: Library, entry: Entry) {
  const plan = lib.interiors.get(entry.room.id)
  return plan ? plan.spaces.map((s) => lib.byId.get(s.id)!) : (lib.byRoom.get(entry.room.id) ?? [])
}
const ignored = new Set(
  'chapitres chapitre chapters chapter chap ch source sources provenance prouve vient viennent prouver quel quelle quelles pourquoi atteste attestent indiquent justifie justifient montrent provient proviennent explique expliquent represente representee lit numero justifies depicts depict shows in seen can about prove proves shown proof evidence reference references preuve preuves sait on comment apparait voit voir what does from is there where which comes shown appears evidence cite trouver montre dessine indique revelent trouve sont manga'.split(
    ' ',
  ),
)
function matchesTerm(row: Entry, word: string) {
  if (/^\d{3}$/.test(word)) return row.refs.includes(+word)
  if (/^\d+$/.test(word)) return row.terms.split(' ').includes(word)
  return row.terms.includes(word)
}

function includesKind(row: Entry, kind: Filter['kind']) {
  return kind === 'all' || !!row.item === (kind === 'item')
}
export function results(lib: Library, filter: Filter, marks?: Marks) {
  const words = searchWords(filter.query).filter((w) => !ignored.has(w))
  words.push(...(filter.query.match(/\b\d\b/g) ?? []))
  const exact = words.join(' ')
  const score = (r: Entry) =>
    words.reduce((n, w) => n + Number(r.label.includes(w)) * 3, 0) +
    Number(r.label.startsWith(exact)) * 4 +
    Number(r.label === exact) * 10 +
    Number(!r.item)
  const pool = lib.rows.filter((row) => {
    if (marks && !marks[row.id]) return false
    if (!includesKind(row, filter.kind)) return false
    if (filter.deck && row.deck.id !== filter.deck) return false
    if (filter.proof && row.proof !== filter.proof) return false
    if (filter.chapter && !row.refs.includes(filter.chapter)) return false
    return words.every((w) => matchesTerm(row, w))
  })
  return words.length ? pool.sort((a, b) => score(b) - score(a)) : pool
}

export function relatives(lib: Library, row: Entry) {
  const neighbourhood = lib.ship.adjacency.get(row.room.id) ?? []
  const same = lib.bySource.get((row.item ?? row.room).source) ?? []
  const parent = row.level.parentSpaceId
  const ids = [
    ...(row.item ? [row.room.id] : []),
    ...(parent ? [parent] : []),
    ...same.filter((e) => !e.item).map((e) => e.id),
    ...neighbourhood,
  ]
  return [...new Set(ids)]
    .filter((id) => id !== row.id && lib.byId.has(id))
    .map((id) => lib.byId.get(id)!)
}
