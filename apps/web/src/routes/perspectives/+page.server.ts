import { localizedLoad } from '$lib/server/localized-load'
import { prisma } from '$lib/server/db'
import { buildPerspective } from '$lib/server/perspectives'
import { assertionReferences, resolveAssertionSources } from '$lib/server/assertion-sources'
import { readSpoilerProfile } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'
import { comparePerspectiveFacts, filterVisible } from '@black-whale/canon-engine'
import { error } from '@sveltejs/kit'
import { PUBLIC_FEATURES } from '$lib/config/features'
import { log, describeError } from '@black-whale/archive/server/log'

async function loadPerspectives({
  event,
  leftId,
  rightId,
  maxChapter,
}: {
  event?: { id: string; chapter: number }
  leftId: string | null
  rightId: string | null
  maxChapter?: number
}) {
  const empty = { leftPerspective: null, rightPerspective: null, comparison: null }
  if (!event || !leftId) return empty

  try {
    const [left, right] = await Promise.all([
      buildPerspective(leftId, event.id, maxChapter),
      rightId ? buildPerspective(rightId, event.id, maxChapter) : null,
    ])
    const resolveSources = await resolveAssertionSources(
      [...left.knownFacts, ...(right?.knownFacts ?? [])].map(assertionReferences),
      event.chapter,
    )
    function withSources(view: typeof left) {
      return {
        ...view,
        knownFacts: view.knownFacts.map((assertion) => ({
          ...assertion,
          evidence: resolveSources(assertionReferences(assertion)),
        })),
      }
    }
    return {
      leftPerspective: withSources(left),
      rightPerspective: right ? withSources(right) : null,
      comparison: right ? comparePerspectiveFacts(left.knownFacts, right.knownFacts) : null,
    }
  } catch (e) {
    log.error('Failed to build perspective data', describeError(e))
    return empty
  }
}

export const load: PageServerLoad = localizedLoad(
  async ({ cookies, url }: Parameters<PageServerLoad>[0]) => {
    if (!PUBLIC_FEATURES.perspectives) throw error(404, 'Not found')

    const spoilerProfile = readSpoilerProfile(cookies)
    const maxChapter = spoilerProfile?.maxChapter

    // Load all characters
    let characters = await prisma.character.findMany({
      orderBy: { canonicalName: 'asc' },
      include: { firstVisibleEvent: { include: { chapter: true } } },
    })

    if (spoilerProfile) {
      characters = filterVisible(characters, spoilerProfile)
    }

    // Load all events with their chapters
    const events = await prisma.narrativeEvent.findMany({
      where: {
        occursOnBlackWhale: true,
        ...(maxChapter !== undefined ? { chapter: { number: { lte: maxChapter } } } : {}),
      },
      orderBy: [{ chapter: { number: 'asc' } }, { sequence: 'asc' }],
      include: {
        chapter: true,
      },
    })

    // Parse queries
    const eventId = url.searchParams.get('eventId')
    const leftCharacterId = url.searchParams.get('left')
    const rightCharacterId = url.searchParams.get('right')

    const event = events.find(({ id }) => id === eventId)
    const selectable = new Set(characters.map(({ id }) => id))
    const selection = await loadPerspectives({
      event: event && { id: event.id, chapter: event.chapter.number },
      leftId: leftCharacterId && selectable.has(leftCharacterId) ? leftCharacterId : null,
      rightId: rightCharacterId && selectable.has(rightCharacterId) ? rightCharacterId : null,
      maxChapter,
    })

    return {
      characters,
      events,
      eventId,
      leftCharacterId,
      rightCharacterId,
      ...selection,
    }
  },
)
