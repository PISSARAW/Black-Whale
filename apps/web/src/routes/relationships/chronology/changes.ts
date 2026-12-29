import { structure } from '../hierarchy'
import type { Faction, Person } from '../model'
function assignments(group?: Faction) {
  const { parents } = group ? structure(group) : { parents: new Map<string, Person[]>() }
  return new Map(
    (group?.members ?? []).map((m) => {
      const heads = (parents.get(m.id) ?? []).map((p) => p.name)
      return [m.id, { member: m, managers: heads.join(' · ') }]
    }),
  )
}
export function changes(group: Faction, earlier?: Faction) {
  const now = assignments(group),
    then = assignments(earlier)
  const ids = new Set([...now.keys(), ...then.keys()])
  return [...ids].flatMap((id) => {
    const current = now.get(id),
      previous = then.get(id)
    if (
      current &&
      previous &&
      current.managers === previous.managers &&
      current.member.deputy === previous.member.deputy &&
      current.member.assigned === previous.member.assigned &&
      current.member.origin === previous.member.origin
    )
      return []
    return [{ id, name: (current ?? previous)!.member.name, current, previous }]
  })
}
