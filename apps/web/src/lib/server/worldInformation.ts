import { informationAt, type InformationRecord } from '@black-whale/world-model'
import { readingCopy } from '$lib/reading/copy'
import { parallelLanes } from '$lib/reading/storylines'
import { visibleReadingKnowledge } from './reading'
import { visiblePeople } from './warPeople'

type Edge = Awaited<ReturnType<typeof visibleReadingKnowledge>>[number]
type Observer = Edge & { actor: NonNullable<Edge['actor']> }

// These are named speakers in the sourced guide. Never infer a speaker from proximity.
const speakers = new Map([
  ['class-envoys:/events/ch-369-kurapika-lays-down-the-rules-of-the-nen-class', 'kurapika'],
  ['class-envoys:/events/ch-411-kurapika-opens-the-second-nen-class', 'kurapika'],
  ['borksen:/events/ch-407-morena-begins-her-negotiation-game-with-borksen', 'morena-prudo'],
  ['borksen:/events/ch-408-morena-reveals-her-goal-and-origins', 'morena-prudo'],
])

// The encounter is dated to 392. The chapter timeline reveals the deception in 405.
const lynchReveal = '/events/ch-392-lynch-exposes-the-false-hisoka'

function evidence(edge: Observer): InformationRecord {
  const senderId =
    edge.state === 'reported' ? speakers.get(edge.actor.id + ':' + edge.source.href) : undefined
  return {
    id: edge.id,
    factId: edge.factId ?? edge.id,
    actorId: edge.actor.id,
    state: edge.state,
    sourceId: edge.source.href,
    chapter: edge.chapter,
    revealedAtChapter: edge.source.href === lynchReveal ? 405 : edge.chapter,
    senderId,
    channel: senderId ? 'DIRECT_SPEECH' : undefined,
  }
}

async function localizedEdges(limit: number, locale: 'en' | 'fr') {
  const lanes = await Promise.all(
    parallelLanes.map((story) => visibleReadingKnowledge(story, limit, locale)),
  )
  const rows = lanes
    .flat()
    .filter((edge): edge is Observer => edge.actor !== null && edge.state !== 'reader')
  return new Map<string, Observer>(rows.map((edge) => [edge.id, edge]))
}

function describe(edge: Observer, locale: 'en' | 'fr') {
  return edge.actor.name + ' · ' + readingCopy[locale].states[edge.state] + ' — ' + edge.fact
}

/** Empty slug searches all visible observers, including named groups as distinct actors. */
export async function worldInformation(
  slug: string,
  maxChapter: number,
  allowedEvents?: ReadonlySet<string>,
) {
  if (!Number.isSafeInteger(maxChapter) || maxChapter < 1) return []
  const [en, fr, people] = await Promise.all([
    localizedEdges(maxChapter, 'en'),
    localizedEdges(maxChapter, 'fr'),
    visiblePeople(maxChapter),
  ])
  const names = new Map(people.map((person) => [person.id, person.canonicalName]))
  const visible = new Set(names.keys())
  visible.add('phantom-troupe')
  visible.add('class-envoys')
  const rows = [...en.values()]
    .filter((edge) => !allowedEvents || allowedEvents.has(edge.eventId))
    .map(evidence)
    .filter(
      (row) =>
        row.actorId && visible.has(row.actorId) && (!row.senderId || visible.has(row.senderId)),
    )
  const entries = informationAt(rows, { chapter: maxChapter, revealedThroughChapter: maxChapter })
  return entries
    .flatMap((entry) => {
      if (!entry.actorId || (slug && entry.actorId !== slug)) return []
      const english = en.get(entry.id)
      const french = fr.get(entry.id)
      if (!english || !french) return []
      return [
        {
          ...entry,
          actorId: entry.actorId,
          eventId: english.eventId,
          senderName: entry.senderId ? names.get(entry.senderId) : undefined,
          actorName: english.actor.name,
          actorNameFr: french.actor.name,
          fact: english.fact,
          factFr: french.fact,
          text: describe(english, 'en'),
          textFr: describe(french, 'fr'),
        },
      ]
    })
    .sort((a, b) => a.chapter - b.chapter)
}

export type WorldInformationRow = Awaited<ReturnType<typeof worldInformation>>[number]
