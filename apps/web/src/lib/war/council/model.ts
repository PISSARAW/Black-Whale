import type { council } from '$lib/server/warPeople'
import { foldSearch } from '@black-whale/archive/search/text'

export type Prince = Awaited<ReturnType<typeof council>>[number]
export type Queen = NonNullable<Prince['queen']>
export type Royal = Prince | Queen
export type Tie = Prince['ties'][number]
export type Layer = 'family' | 'politics'
export type View = 'plan' | 'succession' | 'queens' | 'ties'

export function shortName(person: Royal) {
  return person.name.replace(/ Hui Guo Rou$/, '')
}
export function rankTitle(person: Royal, fr: boolean) {
  const prince = 'ties' in person
  const n = person.rank
  if (fr) {
    const suffix = n === 1 ? (prince ? 'ᵉʳ' : 'ʳᵉ') : 'ᵉ'
    return n + suffix + (prince ? ' prince' : ' reine')
  }
  const suffix = ['th', 'st', 'nd', 'rd'][n] ?? 'th'
  return n + suffix + (prince ? ' prince' : ' queen')
}
export function statusText(state: string, fr: boolean) {
  if (state === 'body') return fr ? 'Mort du corps d’origine' : 'Original body deceased'
  if (state === 'rights')
    return fr
      ? 'Droits de succession maintenus après la mort du corps'
      : 'Succession rights retained after bodily death'
  return fr ? 'Décès confirmé' : 'Death confirmed'
}
export function byQueen(princes: Prince[]) {
  const groups = new Map<string, { queen: Queen; children: Prince[] }>()
  for (const prince of princes) {
    const queen = prince.queen
    if (!queen) continue
    const family = groups.get(queen.id) ?? { queen, children: [] as Prince[] }
    family.children.push(prince)
    groups.set(queen.id, family)
  }
  return [...groups.values()].sort((a, b) => a.queen.rank - b.queen.rank)
}

export function matches(person: Royal, query: string) {
  const key = foldSearch(query)
  if (/^\d+$/.test(key))
    return person.rank === Number(key) || ('room' in person && person.room?.number === Number(key))
  if (foldSearch(person.name).includes(key)) return true
  return 'queen' in person && !!person.queen && foldSearch(person.queen.name).includes(key)
}

export function politicalLinks(princes: Prince[], query: string) {
  const seen = new Set<string>()
  const people = new Map(princes.map((person) => [person.id, person]))
  return princes
    .flatMap((prince) =>
      prince.ties.flatMap((tie) => {
        if (seen.has(tie.id)) return []
        seen.add(tie.id)
        const from = people.get(tie.from)
        const to = people.get(tie.to)
        const found = [from, to].some((p) => p && matches(p, query))
        if (!found && !foldSearch(tie.other).includes(foldSearch(query))) return []
        return [{ tie, from, to }]
      }),
    )
    .sort((a, b) => a.tie.chapter - b.tie.chapter)
}

export function councilView(group: string | null, hasRooms: boolean): View {
  if (group === 'queens' || group === 'ties' || group === 'succession') return group
  return hasRooms ? 'plan' : 'succession'
}

export function connections(person: Royal, princes: Prince[], politics: boolean) {
  if (politics && 'ties' in person) {
    const ids = new Set(person.ties.flatMap(({ from, to }) => [from, to]))
    return princes.filter((p) => p.id !== person.id && ids.has(p.id))
  }
  const queen = 'queen' in person ? person.queen : person
  return princes.filter((p) => queen && p.queen?.id === queen.id && p.id !== person.id)
}
