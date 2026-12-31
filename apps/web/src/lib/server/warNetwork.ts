import { parallelLanes } from '$lib/reading/storylines'
import type { Actor, Edge, Kind } from '$lib/war/network/model'
import type { Locale } from '$lib/i18n/config'
import { readDataFile } from './data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { justiceName, visiblePeople, type WindowFilters } from './warPeople'
import { relations } from './warRelations'
import { networkOrigins } from './networkOrigins'
import { networkEvents } from './networkEvents'

type Copy = Record<Locale, string>
type Story = {
  chapters: { event: string; recap: Copy; relation?: { from: string; to: string; label: Copy } }[]
}
type RecordData = Pick<Edge, 'a' | 'b' | 'event' | 'label' | 'evidence' | 'type' | 'ended'>
const mafia = 'ch-384-the-mafia-bosses-set-the-spiders-against-heil-ly'
const councilSources: Record<string, string> = {
  'benjamin-tserriednich-rivalry': 'ch-348-benjamin-challenges-tserriednich',
  'kacho-fugetsu-escape': 'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale',
  'justice-fugetsu-protection': 'ch-380-fugetsu-emerges-alone-on-tier-3',
  'mafia-spiders-proxy-war': mafia,
  'xiyu-spiders-hunt': 'ch-399-hinrigh-and-nobunaga-enter-the-heil-ly-hideout',
  'spiders-heilly-war': mafia,
  'char-heilly-war': mafia,
  'xiyu-heilly-war': mafia,
  'tubeppa-woble-pact': 'ch-401-longhi-offers-kurapika-a-binding-alliance',
  'benjamin-luzurus-martial-law': 'ch-414-kanjidol-attacks-luzurus-s-guards-before-martial-law',
}
function councilEdges(locale: Locale): RecordData[] {
  return relations(locale).map((e) => ({
    a: e.from,
    b: e.to,
    type: e.type === 'patronage' ? 'protection' : e.type,
    event: councilSources[e.id],
    label: e.label,
    evidence: e.evidence,
    ended: false,
  }))
}
const readingTypes: Record<string, Kind> = {
  'ch-376': 'conflict',
  'ch-390': 'conflict',
  'ch-401': 'alliance',
  'ch-407': 'control',
  'ch-410': 'control',
}
async function storyEdges(locale: Locale): Promise<RecordData[]> {
  const stories = await Promise.all(
    parallelLanes.map((id) => readDataFile<Story>('reading/' + id + '.json')),
  )
  return stories.flatMap((s) =>
    s.chapters.flatMap(({ event, relation, recap }) => {
      if (!relation) return []
      return [
        {
          a: relation.from,
          b: relation.to,
          event,
          label: relation.label[locale],
          evidence: recap[locale],
          type: readingTypes[event.slice(0, 6)] ?? 'cooperation',
          ended: false,
        },
      ]
    }),
  )
}
function additionalEdges(locale: Locale): RecordData[] {
  return [...networkOrigins, ...networkEvents].map(([event, a, b, type, fr, en, ef, ee, end]) => ({
    event,
    a,
    b,
    type,
    label: locale === 'fr' ? fr : en,
    evidence: locale === 'fr' ? ef : ee,
    ended: !!end,
  }))
}
function factions(locale: Locale, chapter: number): Actor[] {
  const names: [string, number, string, string][] = [
    ['kakin-royal-family', 348, 'Famille royale de Kakin', 'Kakin royal family'],
    ['hunter-association', 340, 'Association des Hunters', 'Hunter Association'],
    ['zodiacs', 340, 'Zodiaques', 'Zodiacs'],
    ['kakin-royal-army', 358, 'Armée royale de Kakin', 'Kakin Royal Army'],
    ['phantom-troupe', 357, 'Brigade fantôme', 'Phantom Troupe'],
    ['justice-bureau', 376, justiceName('fr'), justiceName('en')],
    ['mafia-xiyu', 378, 'Xi-Yu', 'Xi-Yu'],
    ['mafia-char', 378, 'Cha-R', 'Cha-R'],
    ['mafia-heilly', 378, 'Heil-Ly', 'Heil-Ly'],
    ['woble-guard', 358, 'Garde de Woble', 'Woble’s guards'],
    ['class-envoys', 368, 'Envoyés des princes', 'Royal envoys'],
  ]
  return names
    .filter(([, first]) => first <= chapter)
    .map(([id, , fr, en]) => {
      const name = locale === 'fr' ? fr : en
      return { id, name, short: name, group: true, aliases: [fr, en] }
    })
}
async function directory(filters: WindowFilters) {
  const people = await visiblePeople(filters.chapter)
  const cast = people.map(({ id, canonicalName: name, aliases }) => ({
    id,
    name,
    short: name.replace(/ Hui Guo Rou$/, ''),
    group: false,
    aliases: aliases?.filter((a) => /^[\p{L}-]+$/u.test(a)) ?? [],
  }))
  return [...cast, ...factions(filters.locale, filters.chapter)]
}
async function datedEdges(filters: WindowFilters, actors: Actor[]) {
  const canon = await readDataFile<{ id: string; chapter: number }[]>('events/events.json')
  const dates = new Map(canon.map((e) => [e.id, e.chapter]))
  const names = new Map(actors.map((a) => [a.id, a.name]))
  const { locale } = filters
  const data = [...councilEdges(locale), ...(await storyEdges(locale)), ...additionalEdges(locale)]
  const history = new Map<string, Edge>()
  for (const e of data) {
    const date = dates.get(e.event)
    if (!date || !readableEvent(e.event, filters.chapter)) continue
    // The reader learns the outcome of Lynch's mission in the flashback in 405.
    const chapter = e.event === 'ch-393-bonolenov-kills-lynch' ? 405 : date
    if (chapter < filters.since || chapter > filters.chapter) continue
    const from = names.get(e.a),
      to = names.get(e.b)
    const id = e.event + '/' + e.a + '/' + e.b
    if (from && to && !history.has(id)) history.set(id, { ...e, from, to, id, chapter })
  }
  return [...history.values()].sort((a, b) => b.chapter - a.chapter)
}
// A nameless engraving of the royal deck. Locations on the board describe ties, not movements.
async function engraving(chapter: number) {
  if (chapter < 358) return ''
  const blueprint = await readDataFile<{ spaces: { tierId: string; footprint: number[][] }[] }>(
    'ship/blueprint.json',
  )
  return blueprint.spaces
    .filter((room) => room.tierId === 'tier-1')
    .map(
      (room) =>
        'M' + room.footprint.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join('L') + 'Z',
    )
    .join('')
}
export async function network(filters: WindowFilters) {
  const actors = await directory(filters)
  const edges = await datedEdges(filters, actors)
  const nodes = [...new Set(edges.flatMap((e) => [e.from, e.to]))].sort()
  const focus = actors.find((a) => a.id === filters.actor || a.name === filters.actor)?.id ?? ''
  return { nodes, actors, edges, focus, plan: await engraving(filters.chapter) }
}
