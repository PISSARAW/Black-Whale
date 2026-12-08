import { IdentityEngine } from '@black-whale/canon-engine'
import { KnowledgeEngine } from '@black-whale/canon-engine'
import { PerspectiveEngine } from '@black-whale/canon-engine'
import { prisma } from './db'

export const perspectiveEngine = new PerspectiveEngine(
  prisma,
  new IdentityEngine(prisma),
  new KnowledgeEngine(prisma),
)

export type PerspectiveTargetStatus = 'ok' | 'observer-not-found' | 'event-not-found'

export async function perspectiveTargetStatus(
  observerCharacterId: string,
  eventId: string,
  spoilerLimit?: number,
): Promise<PerspectiveTargetStatus> {
  const chapterLimit =
    spoilerLimit === undefined ? {} : { chapter: { number: { lte: spoilerLimit } } }
  const [observer, event] = await Promise.all([
    prisma.character.findFirst({
      where: { id: observerCharacterId, firstVisibleEvent: chapterLimit },
      select: { id: true },
    }),
    prisma.narrativeEvent.findFirst({
      where: { id: eventId, occursOnBlackWhale: true, ...chapterLimit },
      select: { id: true },
    }),
  ])
  if (!observer) return 'observer-not-found'
  if (!event) return 'event-not-found'
  return 'ok'
}

/**
 * Build a character's view at an event using evidence through that chapter.
 * The reader's cap also limits which event can be selected.
 */
export async function buildPerspective(
  observerCharacterId: string,
  eventId: string,
  spoilerLimit?: number,
) {
  const perspective = await perspectiveEngine.buildPerspective({
    observerCharacterId,
    eventId,
    spoilerLimit: spoilerLimit ?? Number.POSITIVE_INFINITY,
  })

  return { observerId: observerCharacterId, eventId, mode: 'character' as const, ...perspective }
}
