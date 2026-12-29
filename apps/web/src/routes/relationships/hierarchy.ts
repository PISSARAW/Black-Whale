import type { Faction, Person, Diagram, Item, Line } from './model'
export function structure(f: Faction) {
  const head = f.members.find((p) => p.id === f.leader)
  const deputy = f.members.find((p) => p.deputy)
  const byId = new Map(f.members.map((p) => [p.id, p]))
  const parents = new Map<string, Person[]>()
  for (const member of f.members) {
    if (member === head) continue
    const explicit = member.parents
      .map((id) => byId.get(id))
      .filter((p): p is Person => !!p && p !== member)
    const fallback = member === deputy ? head : (deputy ?? head)
    if (member.assigned && !explicit.length) {
      parents.set(member.id, [])
      continue
    }
    parents.set(member.id, explicit.length ? explicit : fallback ? [fallback] : [])
  }
  return { head, deputy, parents }
}
function descendants(f: Faction, first: Person[], parents: Map<string, Person[]>) {
  const seen = new Set(first)
  for (const p of seen) for (const m of f.members) if (parents.get(m.id)?.includes(p)) seen.add(m)
  return [...seen].filter((m) => !first.includes(m))
}
export function reporting(f: Faction, person?: Person) {
  const { head, deputy, parents } = structure(f)
  const managers = parents.get(person?.id ?? '') ?? []
  const direct = person ? f.members.filter((m) => parents.get(m.id)?.includes(person)) : []
  const peers = f.members.filter(
    (m) => m !== person && m !== head && parents.get(m.id)?.[0] === managers[0],
  )
  return {
    head,
    deputy,
    manager: managers[0],
    managers,
    direct,
    indirect: descendants(f, direct, parents),
    peers: managers.length ? peers : [],
  }
}
function layers(faction: Faction) {
  const { head, parents } = structure(faction)
  const levels: Person[][] = []
  const seen = new Set<Person>()
  if (head) seen.add(head)
  while (seen.size < faction.members.length) {
    const unplaced = faction.members.filter((m) => !seen.has(m))
    const next = unplaced.filter((m) => {
      const parent = parents.get(m.id)?.[0]
      return !parent || seen.has(parent)
    })
    // A bad cycle in imported records must not hide a member or hang the chart.
    if (!next.length) {
      next.push(unplaced[0])
      parents.set(unplaced[0].id, [])
    }
    levels.push(next)
    for (const node of next) seen.add(node)
  }
  return { levels, head, parents }
}
export function organisation(faction: Faction, narrow: boolean): Diagram {
  const { levels, head, parents } = layers(faction)
  const items: Item[] = [{ id: 'root', faction, person: head, focus: true, x: 0, y: 0 }]
  const lines: Line[] = []
  const leads = new Set([...parents.values()].map((p) => p[0]))
  let top = 0
  for (const level of levels) {
    const cols = Math.min(level.length, narrow ? 2 : 3)
    // Keep an outgoing branch below the last row of its own level.
    if (level.length > cols) level.sort((a, b) => Number(leads.has(a)) - Number(leads.has(b)))
    top += level.length === 1 ? 138 : 156
    level.forEach((person, i) => {
      const x = ((i % cols) - (cols - 1) / 2) * 218
      const y = top + Math.floor(i / cols) * 110
      items.push({ id: person.id, person, faction, x, y })
      const manager = parents.get(person.id)?.[0]
      lines.push({
        from: manager && manager !== head ? manager.id : 'root',
        to: person.id,
        ...(person.assigned ? { secondary: true } : {}),
      })
    })
    top += Math.floor((level.length - 1) / cols) * 110
  }
  for (const i of items) i.y -= top / 2
  return { items, lines }
}
