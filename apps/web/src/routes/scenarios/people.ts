import { troupe, type Actor } from '$lib/scenarios/model'
import { actorName } from './decisions'

export type Person = { id: string; name: string; camp: string; minor: boolean; role: string }
const leaders: Record<string, [string, string]> = {
  [troupe]: ['chrollo-lucilfer', 'Chrollo Lucilfer'],
  'mafia-char': ['brocco-li', 'Brocco Li'],
  'mafia-xiyu': ['onior-longbao', 'Onior Longbao'],
  'mafia-heilly': ['morena-prudo', 'Morena Prudo'],
}
const ranks: Record<string, number> = {
  'prince-benjamin': 1,
  'prince-tserriednich': 4,
  'prince-tubeppa': 5,
  'prince-luzurus': 7,
  'prince-kacho': 10,
  'prince-fugetsu': 11,
  'prince-woble': 14,
}
const members: [string, string, string, number][] = [
  ['keni-wang', 'Ken’i Wang', 'mafia-char', 384],
  ['hinrigh-biganduffno', 'Hinrigh Biganduffno', 'mafia-xiyu', 399],
  ['nobunaga-hazama', 'Nobunaga Hazama', troupe, 384],
  ['phinks-magcub', 'Phinks Magcub', troupe, 384],
  ['dogman', 'Dogman', 'mafia-heilly', 410],
  ['yokotani', 'Yokotani', 'mafia-heilly', 399],
]
function role(id: string, fr: boolean) {
  const rank = ranks[id]
  if (!rank) return fr ? 'Justice de Kakin' : 'Kakin judiciary'
  return fr ? rank + (rank === 1 ? 'er' : 'e') + ' prince' : 'Prince no. ' + rank
}
export function leader(actor: Actor, fr: boolean): Person {
  const [id, caption] = leaders[actor.id] ?? [actor.id, role(actor.id, fr)]
  return { id, camp: actor.id, name: actorName(actor), minor: false, role: caption }
}
export function portraits(actors: Actor[], chapter: number, fr: boolean): Person[] {
  const group = actors.map((a) => leader(a, fr))
  for (const [id, name, camp, since] of members) {
    if (chapter >= since && actors.some((a) => a.id === camp))
      group.push({ id, camp, name, minor: true, role: name })
  }
  return group
}
