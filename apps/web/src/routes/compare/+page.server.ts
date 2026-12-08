import { buildCanonicalPositions, comparePerspectiveFacts } from '@black-whale/canon-engine'
import { error } from '@sveltejs/kit'
import { PUBLIC_FEATURES } from '$lib/config/features'
import { resolveAssertionSources } from '$lib/server/assertion-sources'
import { publicCharacterWhere } from '$lib/server/character-visibility'
import { resolveComparisonSelection } from '$lib/server/compare-selection'
import { prisma } from '$lib/server/db'
import { localizedLoad } from '$lib/server/localized-load'
import { log, describeError } from '$lib/server/log'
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

export const load = localizedLoad(async ({ cookies, url }: Parameters<PageServerLoad>[0]) => {
  if (!PUBLIC_FEATURES.compare) throw error(404, 'Not found')

  const maxChapter = readSpoilerLimit(cookies)
  const [characters, events] = await Promise.all([
    comparisonCharacters(maxChapter),
    comparisonEvents(maxChapter),
  ])
  const selection = resolveComparisonSelection(url.searchParams, { characters, events })
  const event = events.find(({ id }) => id === selection.selectedEventId)
  const characterIds = new Set(characters.map(({ id }) => id))
  const left = characterIds.has(selection.selectedLeft) ? selection.selectedLeft : ''
  const right = characterIds.has(selection.selectedRight) ? selection.selectedRight : ''
  const moment = event
    ? { event, revealedThroughChapter: maxChapter ?? event.chapter.number }
    : null

  const [world, facts] = await Promise.all([
    moment ? loadComparisonWorld(moment, characterIds) : null,
    moment && selection.compareCanonical ? loadComparisonFacts(moment) : [],
  ])
  const worldState = world?.worldState ?? null
  const subjectVisible = world
    ? visibleComparisonSubject(world, characterIds, new Set(events.map(({ id }) => id)))
    : () => false
  const perspectives = await loadComparisonPerspectives({ left, right }, moment, subjectVisible)
  const positions =
    worldState && selection.compareCanonical ? buildCanonicalPositions(worldState) : {}

  return {
    characters,
    events: events.map(({ id, title, chapter }) => ({ id, title, chapter })),
    selectedEventId: event?.id ?? '',
    selectedLeft: left,
    selectedRight: right,
    ...perspectives,
    compareCanonical: selection.compareCanonical,
    canonicalTruth: {
      facts: facts.filter(subjectVisible),
      positions,
      chapter: event?.chapter.number ?? events.at(-1)?.chapter.number ?? null,
      restrictedBySpoiler: maxChapter ?? null,
    },
    worldState,
    sync: {
      ...selection.sync,
      zone: worldState?.locations.some(({ slug }) => slug === selection.sync.zone)
        ? selection.sync.zone
        : '',
      subject: worldState?.bodies.some(
        ({ id, originalCharacterId }) =>
          id === selection.sync.subject || originalCharacterId === selection.sync.subject,
      )
        ? selection.sync.subject
        : '',
    },
    spoilerLimit: maxChapter ?? null,
  }
}) satisfies PageServerLoad
