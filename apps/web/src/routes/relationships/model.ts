import type { explorer } from './explorer.server'
import { foldSearch } from '$lib/search/text'

export type Archive = Awaited<ReturnType<typeof explorer>>
export type Faction = Archive['factions'][number]
export type Person = Faction['members'][number]
export type Event = Archive['relations'][number]
export type Kind = Event['type']
export type Tie = Event & { history: Event[] }
export type Point = { x: number; y: number }
export type Item = Point & {
  id: string
  faction: Faction
  person?: Person
  focus?: boolean
  outer?: boolean
}
export type Line = { from: string; to: string; tie?: Tie; secondary?: boolean }
export type Diagram = { items: Item[]; lines: Line[] }
export type Select = (id: string, person?: string, tie?: string) => void
export const kinds = [
  'cooperation',
  'conflict',
  'alliance',
  'patronage',
  'control',
  'recruitment',
] as const
export const inks: Record<Kind, string> = {
  cooperation: '#14765c',
  conflict: '#c03937',
  alliance: '#295fc0',
  patronage: '#935d19',
  control: '#764499',
  recruitment: '#8e3b82',
}

export function connections(relations: Event[]) {
  const ties = new Map<string, Tie>()
  for (const entry of relations) {
    const key = [entry.from, entry.to].sort().join(':')
    const tie = ties.get(key)
    if (tie) tie.history.push(entry)
    else ties.set(key, { ...entry, id: key, history: [entry] })
  }
  return [...ties.values()]
}
export function other(tie: Tie, id: string) {
  return tie.from === id ? tie.to : tie.from
}
export function linked(ties: Tie[], id: string) {
  return ties.filter((t) => t.from === id || t.to === id)
}

export function results(factions: Faction[], query: string) {
  const key = foldSearch(query).replaceAll(' ', '')
  const matches = (strings: string[]) =>
    foldSearch(strings.join(' ')).replaceAll(' ', '').includes(key)
  const groups = factions.filter((f) => matches([f.name, f.id, f.description]))
  const people = key
    ? factions.flatMap((faction) =>
        faction.members
          .filter((p) => matches([p.name, p.id, ...p.aliases]))
          .map((person) => ({ person, faction })),
      )
    : []
  return { groups, people }
}

// A fixed reading order for the triangular mafia conflict keeps the three
// patrons on the outside and the Troupe's three direct ties in the middle.
const underworld: Record<string, [number, number]> = {
  'phantom-troupe': [0, -28],
  'mafia-char': [-260, -56],
  'mafia-xiyu': [260, -56],
  'mafia-heilly': [0, 192],
  'prince-luzurus': [-190, -264],
  'prince-zhanglei': [190, -264],
  'prince-tserriednich': [260, 206],
  'kakin-royal-army': [-260, 206],
}

function circle(index: number, count: number, narrow: boolean): Point {
  const theta =
    (index / count) * 2 * Math.PI - (count === 2 ? 0 : count === 3 ? -Math.PI / 2 : Math.PI / 2)
  const radius = Math.max(236, count * 32)
  return { x: Math.cos(theta) * radius * (narrow ? 0.96 : 1.18), y: Math.sin(theta) * radius }
}

// Keep related neighbours together on the ring to avoid crossing the centre.
function adjacent(ids: string[], ties: Tie[]) {
  const ordered = [...ids]
  for (const tie of ties) {
    const from = ordered.indexOf(tie.from),
      to = ordered.indexOf(tie.to)
    if (from < 0 || to < 0 || Math.abs(from - to) < 2) continue
    const [later] = ordered.splice(Math.max(from, to), 1)
    ordered.splice(Math.min(from, to) + 1, 0, later)
  }
  return ordered
}

function neighborhood(active: Faction, ties: Tie[], narrow: boolean) {
  const direct = linked(ties, active.id).map((t) => other(t, active.id))
  const nearby = new Set([active.id, ...adjacent(direct, ties)])
  const mafia = active.id === 'phantom-troupe' || active.id.startsWith('mafia-')
  const preset = mafia && direct.length >= 3
  if (preset) {
    // Retain the same spatial landmarks when switching between families.
    for (const id of direct) {
      for (const tie of linked(ties, id)) {
        const next = other(tie, id)
        if (underworld[next]) nearby.add(next)
      }
    }
  }
  const points = new Map<string, Point>()
  const order = [...nearby]
  order.forEach((id, index) => {
    const [x, y] = underworld[id] ?? [0, 0]
    const radial = !index ? { x: 0, y: 0 } : circle(index - 1, nearby.size - 1, narrow)
    points.set(id, preset ? { x: x * (narrow ? 0.875 : 1), y: y * (narrow ? 1.15 : 1) } : radial)
  })
  return { points, direct }
}

export function network(
  active: Faction,
  factions: Faction[],
  opts: { ties: Tie[]; narrow: boolean },
): Diagram {
  const { points, direct } = neighborhood(active, opts.ties, opts.narrow)
  const items = factions.flatMap((faction) => {
    const point = points.get(faction.id)
    if (!point) return []
    const focus = active.id === faction.id
    return [
      { ...point, id: faction.id, faction, focus, outer: !focus && !direct.includes(faction.id) },
    ]
  })
  const lines = opts.ties
    .filter((t) => points.has(t.from) && points.has(t.to))
    .map((tie) => ({
      from: tie.from,
      to: tie.to,
      tie,
      secondary: tie.from !== active.id && tie.to !== active.id,
    }))
  return { items, lines }
}

export function organisation(faction: Faction, narrow: boolean): Diagram {
  const root = faction.members.find((p) => p.id === faction.leader)
  const deputy = faction.members.find((p) => p.deputy)
  const members = faction.members.filter((p) => p !== root && p !== deputy)
  const columns = Math.min(members.length, narrow ? 2 : 3)
  const start = -Math.ceil(members.length / Math.max(columns, 1)) * 53
  const branch = deputy ? 124 : 0
  const items: Item[] = [
    { id: 'root', faction, person: root, focus: true, x: 0, y: start - branch },
  ]
  if (deputy) items.push({ id: deputy.id, person: deputy, faction, x: 0, y: start })
  members.forEach((person, i) => {
    const col = i % columns
    const row = Math.floor(i / columns)
    items.push({
      id: person.id,
      person,
      faction,
      x: (col - (columns - 1) / 2) * 218,
      y: start + 156 + row * 108,
    })
  })
  const lines = members.map((p) => ({ from: deputy?.id ?? 'root', to: p.id }))
  if (deputy) lines.push({ from: 'root', to: deputy.id })
  return { items, lines }
}

export function collapse(chart: Diagram, hidden: string[]): Diagram {
  if (!hidden.length) return chart
  const children = new Map<string, string[]>()
  for (const { from, to } of chart.lines) {
    const branch = children.get(from) ?? []
    branch.push(to)
    children.set(from, branch)
  }
  const removed = new Set<string>()
  const pending = [...hidden]
  while (pending.length) {
    for (const id of children.get(pending.pop()!) ?? []) {
      if (removed.has(id)) continue
      removed.add(id)
      pending.push(id)
    }
  }
  return {
    items: chart.items.filter((item) => !removed.has(item.id)),
    lines: chart.lines.filter((line) => !removed.has(line.to)),
  }
}
