import { nameOf, observer, type Evidence, type Witness } from './types'
export type SetName =
  'suite' | 'training' | 'office' | 'game' | 'service' | 'court' | 'casino' | 'study' | 'station'
export type Setting = { scene: SetName; name: string; picture: string }
export type Part = { id: string; name: string; person: Witness; entry?: Evidence }
export type Prop = 'cradle' | 'seed' | 'letters' | 'papers' | 'cards' | 'empty'
export type Stage = { location: Setting; cast: Part[]; prop: Prop }
const rooms: Record<SetName, [string, string, string]> = {
  suite: ['Chambre 1014', 'Room 1014', 'woble-living-phone-wall'],
  training: ['Chambre 1004', 'Room 1004', 'tserriednich-salon-seating'],
  office: ['Chambre 1001', 'Room 1001', 'benjamin-living-mural'],
  game: ['La table de Morena', 'Morena’s table', 'heilly-table'],
  service: ['Les ponts inférieurs', 'Lower tiers', 'cha-r-cctv-monitor-room'],
  court: ['Le tribunal', 'The courtroom', 'court-bench'],
  casino: ['Le casino', 'The casino', 'casino-gaming-floor'],
  station: ['Commissariat du pont 3', 'Tier 3 police station', 'police-atrium-double-page'],
  study: ['Avant la traversée', 'Before the voyage', 'kakin-departure-stage'],
}
const venues: Partial<Record<number, SetName>> = {
  380: 'station',
  385: 'training',
  387: 'training',
  404: 'court',
  416: 'training',
  418: 'training',
  420: 'casino',
}
function setFor(e: Evidence): SetName {
  if (e.chapter < 358) return 'study'
  if (e.story === 'morena-borksen') return 'game'
  const venue = venues[e.chapter]
  if (venue) return venue
  if (e.story === 'mafia-war') return 'service'
  if ([363, 411, 413].includes(e.chapter) && e.story === 'succession') return 'office'
  if (e.eventId.includes('benjamin-hears')) return 'office'
  return 'suite'
}
function propFor(e: Evidence, scene: SetName): Prop {
  if (e.chapter === 412 || e.eventId.endsWith('-cradle')) return 'cradle'
  if (e.chapter === 415) return 'letters'
  if (e.chapter === 388) return 'seed'
  if (scene === 'game') return 'cards'
  if (['casino', 'court', 'station', 'service', 'training'].includes(scene)) return 'empty'
  return 'papers'
}
function witnesses(scene: Evidence[]) {
  const cast = new Map<string, Part>()
  function add(w: Witness | null | undefined, entry?: Evidence) {
    if (!w || w.collective) return
    const prior = cast.get(w.id)
    if (!prior?.entry) cast.set(w.id, { id: w.id, name: nameOf(w), person: w, entry })
  }
  for (const e of scene) {
    add(e.actor, e)
    add(e.informant)
  }
  return [...cast.values()].sort((a, b) => a.id.localeCompare(b.id))
}
export function stage(e: Evidence, records: Evidence[], fr: boolean): Stage {
  const scene = setFor(e)
  const [f, en, picture] = rooms[scene]
  // Independent deductions and remote reports never put two people in the same room.
  const related = records.filter((r) => r.eventId === e.eventId && r.topic === e.topic)
  const occupants =
    e.eventId === 'ch-348-benjamin-challenges-tserriednich'
      ? related
          .filter((r) => observer(r) === observer(e))
          .map((r) => ({ ...r, informant: undefined }))
      : related
  return {
    location: { scene, name: fr ? f : en, picture },
    prop: propFor(e, scene),
    cast: witnesses(occupants),
  }
}
