import { loadReadingKnowledgeGraph } from './reading-knowledge'
import { readDataFile } from './data-files'
import { visiblePeople, type WindowFilters } from './warPeople'
import { eventRevealChapter, readableEvent } from '@black-whale/archive/server/eventReveals'
import { earlyAccounts, type Scene } from './warAccounts'
import { laterAccounts } from './warLaterAccounts'
import { storylines } from '$lib/reading/storylines'
import type { Archive, Evidence, Item, Witness } from '$lib/war/knowledge/types'
import { foldSearch } from '@black-whale/archive/search/text'

const factions: Record<string, string> = {
  kurapika: 'woble',
  bill: 'woble',
  'queen-oito': 'kakin',
  'prince-benjamin': 'kakin',
  'prince-tserriednich': 'kakin',
  'mizaistom-nana': 'hunters',
  'balsamilco-might': 'benjamin',
  furykov: 'benjamin',
  theta: 'tserriednich',
  salkov: 'tserriednich',
  borksen: 'army',
  'morena-prudo': 'heil',
  'nobunaga-hazama': 'spiders',
  'phantom-troupe': 'spiders',
  'lynch-fullbokko': 'xi',
  'hinrigh-biganduffno': 'xi',
}
const stories: Record<string, { fr: string; en: string }> = {
  ...storylines,
  succession: { fr: 'Guerre de succession', en: 'Succession War' },
  expedition: { fr: 'Expédition de Beyond', en: 'Beyond’s expedition' },
}
type Graph = Awaited<ReturnType<typeof loadReadingKnowledgeGraph>>
type Reading = Graph['reader'][number]
type Context = { filters: WindowFilters; people: Map<string, Witness>; dates: Map<string, number> }
async function witnesses(graph: Graph, chapter: number) {
  const cast = await visiblePeople(chapter)
  const people = new Map<string, Witness>()
  for (const person of cast)
    people.set(person.id, {
      id: person.id,
      name: person.canonicalName,
      group: factions[person.id] ?? 'court',
    })
  for (const w of graph.actors) {
    if (['class-envoys', 'phantom-troupe'].includes(w.id))
      people.set(w.id, { ...w, collective: true, group: factions[w.id] ?? 'court' })
  }
  return people
}
const informants: Record<string, string> = {
  'class-envoys': 'kurapika',
  borksen: 'morena-prudo',
  'nobunaga-hazama': 'tajao',
}
const confidential = new Set([
  'ch-376-silent-majority-kills-myuhan',
  'ch-392-lynch-exposes-the-false-hisoka',
  'ch-406-the-spiders-find-the-waste-route-between-the-tiers',
  'ch-408-morena-reveals-her-goal-and-origins',
  'ch-409-borksen-fulfills-a-condition-of-contagion',
])
function isSecret(edge: Reading) {
  return (
    edge.state === 'reader' ||
    edge.factId === 'heil-ly-hideout-location' ||
    confidential.has(edge.eventId)
  )
}
function annotation(edge: Reading, ctx: Context): Evidence[] {
  const { people, filters } = ctx
  if (!readableEvent(edge.eventId, filters.chapter)) return []
  const actor = edge.actor ? people.get(edge.actor.id) : null
  if (actor === undefined) return []
  const shared = edge.factId === 'heil-ly-hideout-location'
  const label = shared
    ? filters.locale === 'fr'
      ? 'La planque des Heil-Ly'
      : 'The Heil-Ly hideout'
    : edge.source.label
  const informant =
    actor && edge.state === 'reported' ? people.get(informants[actor.id]) : undefined
  // A scene can disclose more to a reader than it does to a witness.
  // Keep the accounts in separate columns, aligned by their shared source.
  const topic = edge.factId ?? edge.eventId
  return [
    {
      ...edge,
      topic,
      actor,
      informant,
      label,
      revealed: eventRevealChapter(edge.eventId, edge.chapter),
      secret: isSecret(edge),
    },
  ]
}
function scene(scene: Scene, ctx: Context): Evidence[] {
  const [topic, story, secret, fr, en, records] = scene
  const { filters, people, dates } = ctx
  const local = filters.locale === 'fr'
  const label = local ? fr : en
  const storyLabel = stories[story][filters.locale]
  return records.flatMap(([id, state, sender, f, e, ref], i) => {
    const eventId = ref ?? topic
    const chapter = dates.get(eventId)
    if (!chapter || chapter > filters.chapter || !readableEvent(eventId, filters.chapter)) return []
    const actor = id === 'reader' ? null : people.get(id)
    if (actor === undefined) return []
    return [
      {
        id: topic + '-' + i,
        topic,
        label,
        story,
        storyLabel,
        secret,
        chapter,
        revealed: eventRevealChapter(eventId, chapter),
        eventId,
        actor,
        informant: people.get(sender),
        state,
        fact: local ? f : e,
        source: { kind: 'event' as const, label, href: '/events/' + eventId },
      },
    ]
  })
}
function collectFacts(list: Item[]) {
  const nodes = new Map<string, Archive['facts'][number]>()
  for (const edge of list) {
    const id = edge.topic
    const row = nodes.get(id) ?? { id, label: edge.label, edges: [] as Item[] }
    row.edges.push(edge)
    nodes.set(id, row)
  }
  return [...nodes.values()]
}
function compile(entries: Evidence[], filters: WindowFilters): Archive {
  const list = entries.filter((e): e is Item => !!e.actor)
  const actors = [...new Map(list.map((e) => [e.actor.id, e.actor])).values()]
  const actor = actors.find((a) => a.id === filters.actor)?.id ?? ''
  const unavailable = !!filters.actor && !actor
  if (unavailable) return { actors, actor, unavailable, facts: [], reader: [] }
  const q = foldSearch(filters.query)
  const within = (e: Evidence) =>
    e.revealed >= filters.since &&
    foldSearch([e.actor?.name, e.fact, e.label, e.storyLabel].join(' ')).includes(q)
  const facts = collectFacts(list.filter((e) => (!actor || e.actor.id === actor) && within(e)))
  const reader = actor ? [] : entries.filter((e) => !e.actor && within(e))
  return { actor, actors, unavailable, facts, reader }
}
export async function knowledge(filters: WindowFilters) {
  const graph = await loadReadingKnowledgeGraph(filters.chapter, filters.locale, {
    story: null,
    actor: null,
  })
  const people = await witnesses(graph, filters.chapter)
  const canon = await readDataFile<{ chapter: number; id: string }[]>('events/events.json')
  const dates = new Map(canon.map((e) => [e.id, e.chapter]))
  const ctx = { people, dates, filters }
  const readings = [...graph.facts.flatMap((f) => f.edges), ...graph.reader]
  const entries = [
    ...readings.flatMap((e) => annotation(e, ctx)),
    ...[...earlyAccounts, ...laterAccounts].flatMap((s) => scene(s, ctx)),
  ]
  return compile(
    entries.sort((a, b) => b.revealed - a.revealed),
    filters,
  )
}
