import { buildCanonicalPositions, comparePerspectiveFacts } from '@black-whale/canon-engine'
import { error } from '@sveltejs/kit'
import { PUBLIC_FEATURES } from '$lib/config/features'
import { resolveAssertionSources } from '$lib/server/assertion-sources'
import { publicCharacterWhere } from '$lib/server/character-visibility'
import { resolveComparisonSelection } from '$lib/server/compare-selection'
import { prisma } from '$lib/server/db'
import { localizedLoad } from '$lib/server/localized-load'
import { log, describeError } from '@black-whale/archive/server/log'
import { perspectiveEngine } from '$lib/server/perspectives'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'
import {
  comparisonEventFields,
  loadComparisonFacts,
  loadComparisonWorld,
  projectPerspective,
  visibleComparisonSubject,
  type ComparisonMoment,
} from './projections.server'

async function comparisonCharacters(maxChapter: number | undefined) {
  return prisma.character.findMany({
    where: await publicCharacterWhere(maxChapter),
    orderBy: { canonicalName: 'asc' },
    select: { id: true, canonicalName: true },
  })
}

async function comparisonEvents(maxChapter: number | undefined) {
  return prisma.narrativeEvent.findMany({
    where: {
      occursOnBlackWhale: true,
      ...(maxChapter !== undefined ? { chapter: { number: { lte: maxChapter } } } : {}),
    },
    orderBy: [{ chapter: { number: 'asc' } }, { sequence: 'asc' }],
    select: comparisonEventFields,
  })
}

async function loadComparisonPerspectives(
  selection: { left: string; right: string },
  moment: ComparisonMoment | null,
  subjectVisible: Parameters<typeof projectPerspective>[1],
) {
  const empty = { leftPerspective: null, rightPerspective: null, comparison: [] }
  if (!moment || !selection.left || !selection.right) return empty

  const request = {
    eventId: moment.event.id,
    spoilerLimit: moment.revealedThroughChapter,
    revealedThroughChapter: moment.revealedThroughChapter,
  }
  try {
    const [left, right] = await Promise.all([
      perspectiveEngine.buildPerspective({ ...request, observerCharacterId: selection.left }),
      perspectiveEngine.buildPerspective({ ...request, observerCharacterId: selection.right }),
    ])
    const leftView = projectPerspective(left, subjectVisible)
    const rightView = projectPerspective(right, subjectVisible)
    const resolveSources = await resolveAssertionSources(
      [...leftView.knownFacts, ...rightView.knownFacts],
      moment.revealedThroughChapter,
    )
    function withSources(view: typeof leftView) {
      return {
        ...view,
        knownFacts: view.knownFacts.map(
          ({ acquisitionEventId, evidenceEventId, sourceIds, ...assertion }) => ({
            ...assertion,
            evidence: resolveSources({ acquisitionEventId, evidenceEventId, sourceIds }),
          }),
        ),
      }
    }
    return {
      leftPerspective: withSources(leftView),
      rightPerspective: withSources(rightView),
      comparison: comparePerspectiveFacts(leftView.knownFacts, rightView.knownFacts),
    }
  } catch (cause) {
    log.error('Failed to build perspective comparison', describeError(cause))
    return empty
  }
}

type Selection = ReturnType<typeof resolveComparisonSelection>
type Events = Awaited<ReturnType<typeof comparisonEvents>>
type ComparisonWorld = Awaited<ReturnType<typeof loadComparisonWorld>>

function compareAtEvent(events: Events, selection: Selection, maxChapter: number | undefined) {
  const event = events.find(({ id }) => id === selection.selectedEventId)
  const moment = event
    ? { event, revealedThroughChapter: maxChapter ?? event.chapter.number }
    : null
  return { event, moment, chapter: event?.chapter.number ?? events.at(-1)?.chapter.number ?? null }
}

function visibleViewport(
  sync: Selection['sync'],
  worldState: ComparisonWorld['worldState'] | null,
) {
  return {
    ...sync,
    zone: worldState?.locations.some(({ slug }) => slug === sync.zone) ? sync.zone : '',
    subject: worldState?.bodies.some(
      ({ id, originalCharacterId }) => id === sync.subject || originalCharacterId === sync.subject,
    )
      ? sync.subject
      : '',
  }
}

async function comparisonContext(
  moment: ComparisonMoment | null,
  selection: Selection,
  { events, characterIds }: { events: Events; characterIds: Set<string> },
) {
  const [world, facts] = await Promise.all([
    moment ? loadComparisonWorld(moment, characterIds) : null,
    moment && selection.compareCanonical ? loadComparisonFacts(moment) : [],
  ])
  const worldState = world?.worldState ?? null
  const subjectVisible = world
    ? visibleComparisonSubject(world, characterIds, new Set(events.map(({ id }) => id)))
    : () => false
  const positions =
    worldState && selection.compareCanonical ? buildCanonicalPositions(worldState) : {}
  return { worldState, facts: facts.filter(subjectVisible), subjectVisible, positions }
}

export const load = localizedLoad(async ({ cookies, url }: Parameters<PageServerLoad>[0]) => {
  if (!PUBLIC_FEATURES.compare) throw error(404, 'Not found')

  const maxChapter = readSpoilerLimit(cookies)
  const [characters, events] = await Promise.all([
    comparisonCharacters(maxChapter),
    comparisonEvents(maxChapter),
  ])
  const selection = resolveComparisonSelection(url.searchParams, { characters, events })
  const { event, moment, chapter } = compareAtEvent(events, selection, maxChapter)
  const characterIds = new Set(characters.map(({ id }) => id))
  const left = characterIds.has(selection.selectedLeft) ? selection.selectedLeft : ''
  const right = characterIds.has(selection.selectedRight) ? selection.selectedRight : ''
  const { worldState, facts, subjectVisible, positions } = await comparisonContext(
    moment,
    selection,
    { events, characterIds },
  )
  const perspectives = await loadComparisonPerspectives({ left, right }, moment, subjectVisible)

  return {
    characters,
    events: events.map(({ id, title, chapter }) => ({ id, title, chapter })),
    selectedEventId: event?.id ?? '',
    selectedLeft: left,
    selectedRight: right,
    ...perspectives,
    compareCanonical: selection.compareCanonical,
    canonicalTruth: {
      facts,
      positions,
      chapter,
      restrictedBySpoiler: maxChapter ?? null,
    },
    worldState,
    sync: visibleViewport(selection.sync, worldState),
    spoilerLimit: maxChapter ?? null,
  }
}) satisfies PageServerLoad
