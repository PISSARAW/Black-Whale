import { visibleEvents } from './events.server'
import type { Guide } from '../journey/guide.server'
import { code } from '../journey/region'
export type Moment = {
  id: string
  chapter: number
  title: string
  site: string
  label: string
  actor?: string
  event?: string
  basis?: 'stated' | 'derived' | 'bracketed'
  community?: boolean
  hours?: number
  until?: number | null
  archive: boolean
}
function locate(ch: number, sequence: number, sea: boolean) {
  if (ch === 383 && [1, 2].includes(sequence)) return 'lifeboat'
  if (ch === 396 || ch === 397) return code(60)
  if (ch >= 351 && ch <= 357) return code(44)
  if (ch === 379 && sequence === 1) return 'Tier 5'
  if (sea) return 'black-whale-1'
  return 'unknown'
}
function subject(ch: number, sequence: number) {
  if (ch === 379 && sequence === 1) return 'luini'
  if (ch === 383 && sequence === 3) return 'prince-fugetsu'
  if (ch >= 351 && ch <= 357) return 'hisoka'
  if (ch === 396 || ch === 397) return 'chrollo-lucilfer'
  return undefined
}
// Local gates are editorial checkpoints, never inferred dates of arrival.
export function chronicle(places: Guide, cap: number, fr: boolean): Moment[] {
  const stops = places.flatMap((a) => a.nodes)
  const names = new Map(stops.map((n) => [n.id, n.label]))
  names.set('black-whale-1', 'Black Whale 1')
  names.set('Tier 5', fr ? 'Pont 5' : 'Tier 5')
  names.set('lifeboat', fr ? 'Canot de sauvetage' : 'Lifeboat')
  const early: Moment[] = stops
    .filter((n) => n.ch > 0 && n.ch < 340)
    .map((n) => ({
      id: 'atlas-' + n.id,
      chapter: n.ch,
      site: n.id,
      label: n.label,
      title: n.label,
      archive: false,
    }))
  const archive = visibleEvents(cap).map((e) => {
    const site = locate(e.chapter, e.sequence, !!e.time)
    return {
      id: e.id,
      chapter: e.chapter,
      site,
      title: e.title,
      event: e.id,
      actor: subject(e.chapter, e.sequence),
      basis: e.time?.basis,
      community: e.time?.source === 'community',
      hours: e.time?.earliest,
      until: e.time?.latest,
      label: names.get(site) ?? (fr ? 'Lieu incertain' : 'Unlocated'),
      archive: true,
    }
  })
  return [...early, ...archive].sort((a, b) => a.chapter - b.chapter)
}
