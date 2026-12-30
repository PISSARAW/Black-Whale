import type { Locale } from '$lib/i18n/config'
import { readDataFile } from '$lib/server/data-files'
import { warView } from '$lib/server/warWindow'
import { visibleLanes } from '../lanes.server'
import { journalEntries, tags, type Entry } from '../../war/journal/entries'
import { codeOf, consequences, threads, legend } from './threads.server'

type Source = {
  id: string
  occurredAt?: { basis: string; hours?: number; hoursUntil?: number; day?: number; source?: string }
}

function timing(source?: Source) {
  const at = source?.occurredAt
  const minutes = at?.hours === undefined ? undefined : Math.round((at.hours + 12) * 60)
  const until = at?.hoursUntil === undefined ? undefined : Math.round((at.hoursUntil + 12) * 60)
  return {
    day: minutes === undefined ? at?.day : Math.floor(minutes / 1440) + 1,
    minutes,
    until,
    approx: at?.basis === 'derived',
    community: at?.source === 'community',
  }
}
const captions: Record<string, [string, string]> = {
  '358.1': ['La veille du départ', 'Departure eve'],
  '358.2': ['Les ordres de Balsamilco', 'Balsamilco’s orders'],
  '358.3': ['Une issue pour Woble', 'A way out for Woble'],
  '358.4': ['Le berceau', 'The cradle'],
  '359.2': ['Départ du navire', 'The ship departs'],
  '359.3': ['La mort de Woody', 'Woody’s death'],
  '359.4': ['Le banquet inaugural', 'Opening banquet'],
  '359.5': ['Quatre autres victimes', 'Four more victims'],
  '360.1': ['L’interrogatoire', 'The interrogation'],
  '360.2': ['Sayird manipulé', 'Sayird is controlled'],
  '361.1': ['Le vol de la capacité', 'Ability theft'],
  '362.1': ['Les bêtes gardiennes', 'Guardian beasts'],
  '362.2': ['Les quatorze princes', 'The fourteen princes'],
  '405.1': ['Le casino VIP', 'The VIP casino'],
  '405.2': ['Dogman et Sodom', 'Dogman and Sodom'],
  '406.1': ['La filière des déchets', 'The waste route'],
  '406.2': ['Le cortège funèbre', 'Funeral procession'],
  '406.3': ['Les trésors de Kakin', 'The Kakin regalia'],
  '407.0': ['La disparition de Borksen', 'Borksen goes missing'],
  '407.1': ['La partie commence', 'The game begins'],
  '408.1': ['Le passé de Morena', 'Morena’s past'],
  '409.1': ['La carte récupérée', 'A card recovered'],
  '410.1': ['Le choix de Borksen', 'Borksen’s choice'],
  '410.2': ['Chambre 3101', 'Room 3101'],
  '410.3': ['Le Bureau de justice', 'Justice Bureau'],
  '411.1': ['L’appel à Benjamin', 'Calling Benjamin'],
  '411.2': ['Le déguisement de Sarahell', 'Sarahell’s disguise'],
  '411.3': ['Le second cours', 'The second class'],
  '412.1': ['Le cours reporté', 'Class postponed'],
  '412.2': ['La révélation d’Oito', 'Oito’s revelation'],
  '412.3': ['Beyond et Cleapatro', 'Beyond and Cleapatro'],
}
function visual(e: Entry) {
  const id = codeOf(e)
  const frame: Record<string, string> = {
    '358.1': 'kakin-departure-stage',
    '358.2': 'benjamin-living-guards',
    '358.3': 'woble-living-phone-wall',
    '358.4': 'woble-bedroom',
    '359.5': 'woble-threshold',
    '362.1': 'tserriednich-clock-panelling',
    '412.3': 'jail-cell',
  }
  if (frame[id]) return '/photos/timeline/' + frame[id] + '.webp'
  if (id === '359.2') return '/voyage/la-traversee-affiche.webp'
  if (id === '410.2') return '/photos/timeline/room-3101.webp'
  if (e.story === 'morena-borksen') return '/photos/timeline/heilly-table.webp'
  if (e.photo) return e.photo
  if (e.where.includes('1014')) return '/photos/timeline/woble-wide.webp'
  return e.image
}
function scene(e: Entry, src: Source | undefined, fr: boolean) {
  const { id, number, issue, sequence, people, story, joint, where, places, ship, href } = e
  const code = codeOf(e)
  const name = e.journal.heading
  return {
    id,
    number,
    issue,
    sequence,
    code,
    name,
    short: captions[code]?.[fr ? 0 : 1] ?? name,
    text: e.journal.summary,
    body: e.recap,
    story,
    people,
    joint,
    where,
    places,
    ship,
    href,
    image: visual(e),
    tracks: threads(e),
    time: timing(src),
    facets: tags(e, fr).filter((t) => !t.id.startsWith('story:')),
  }
}
export async function soundtrack(chapter: number, locale: Locale) {
  return (await collectScenes(chapter, locale)).score
}
export async function collectScenes(chapter: number, locale: Locale) {
  const fr = locale === 'fr'
  const [panel, sources] = await Promise.all([
    warView('recap', { chapter, since: 340, locale, room: '', actor: '', query: '' }),
    readDataFile<Source[]>('events/events.json'),
  ])
  if (panel.view !== 'recap') throw new Error('Missing parallel sources')
  const source = new Map(sources.map((e) => [e.id, e]))
  const scenes = journalEntries(panel, fr)
    .map((e) => scene(e, source.get(e.id), fr))
    .reverse()
  const allowed = new Set(scenes.map((s) => s.id))
  const actors = new Set(scenes.flatMap((s) => s.people.map((p) => p.id)))
  const topics = legend(fr, new Set(scenes.flatMap((s) => s.tracks)), actors)
  const rows = await visibleLanes(chapter, locale, allowed)
  const links = rows.flatMap((r) =>
    r.crossings.map((c) => ({ from: c.from.id, to: c.to.id, kind: 'cross' as const, reason: '' })),
  )
  const edges = [...links, ...consequences(new Map(scenes.map((s) => [s.code, s.id])), fr)]
  const cases = panel.edition.files
    .filter((f) => !f.resolved)
    .map((f) => ({
      key: f.key,
      question: f.question,
      hypothesis: f.hypothesis,
      events: f.evidence.map((e) => e.id).filter((id) => allowed.has(id)),
    }))
    .filter((f) => f.events.length)
  return { score: { scenes, topics, rows, edges, cases }, panel }
}
