import type { Prisma } from '@black-whale/database'
import type { EventForm } from './eventForm'

type EventWithChapter = Prisma.NarrativeEventGetPayload<{ include: { chapter: true } }>

/** The error message for the first dangling reference, or null when all resolve. */
export async function missingReference(
  prisma: Prisma.TransactionClient,
  refs: EventForm,
): Promise<string | null> {
  if (
    !(await prisma.chapter.findUnique({
      where: { id: refs.event.chapterId },
      select: { id: true },
    }))
  ) {
    return 'Unknown chapter.'
  }
  if (
    refs.occursBeforeEventId &&
    !(await prisma.narrativeEvent.findUnique({
      where: { id: refs.occursBeforeEventId },
      select: { id: true },
    }))
  ) {
    return 'The occurrence anchor event does not exist.'
  }
  if (!refs.consequence) return null
  if (
    !(await prisma.character.findUnique({
      where: { id: refs.consequence.characterId },
      select: { id: true },
    }))
  ) {
    return 'Unknown character for the consequence.'
  }
  if (
    !(await prisma.location.findUnique({
      where: { id: refs.consequence.locationId },
      select: { id: true },
    }))
  ) {
    return 'Unknown location for the consequence.'
  }
  return null
}

async function insertChronologically(
  tx: Prisma.TransactionClient,
  event: EventWithChapter,
  occursBeforeEventId: string | null,
) {
  // Rebuild the occurrence order. Chapter/sequence remain the reading order;
  // ordinal is the actual chronology aboard the ship.
  const chronologicalEvents = await tx.narrativeEvent.findMany({
    where: { id: { not: event.id } },
    include: { chapter: true },
  })
  chronologicalEvents.sort(
    (left, right) =>
      (left.ordinal ?? Number.MAX_SAFE_INTEGER) - (right.ordinal ?? Number.MAX_SAFE_INTEGER) ||
      left.chapter.number - right.chapter.number ||
      left.sequence - right.sequence,
  )
  const insertionIndex = occursBeforeEventId
    ? chronologicalEvents.findIndex((candidate) => candidate.id === occursBeforeEventId)
    : chronologicalEvents.length
  if (occursBeforeEventId && insertionIndex < 0) throw new Error('Occurrence anchor not found')

  chronologicalEvents.splice(insertionIndex, 0, event)
  await tx.narrativeEvent.updateMany({ data: { ordinal: null } })
  for (const [ordinal, chronologicalEvent] of chronologicalEvents.entries()) {
    await tx.narrativeEvent.update({
      where: { id: chronologicalEvent.id },
      data: { ordinal },
    })
  }

  return insertionIndex
}

async function recordPresence(
  tx: Prisma.TransactionClient,
  { eventId, eventOrdinal }: { eventId: string; eventOrdinal: number },
  consequence: NonNullable<EventForm['consequence']>,
) {
  const { characterId, locationId, precision, certainty } = consequence
  const originalBody = await tx.body.findFirst({
    where: { originalCharacterId: characterId, bodyType: 'ORIGINAL' },
  })

  if (!originalBody) return
  const presences = await tx.presence.findMany({
    where: { entityId: originalBody.id },
    include: { fromEvent: true, untilEvent: true },
  })
  presences.sort(
    (left, right) =>
      (left.fromEvent.ordinal ?? Number.MAX_SAFE_INTEGER) -
      (right.fromEvent.ordinal ?? Number.MAX_SAFE_INTEGER),
  )

  const previousPresence = presences.findLast(
    (presence) =>
      (presence.fromEvent.ordinal ?? Number.MAX_SAFE_INTEGER) < eventOrdinal &&
      (!presence.untilEvent ||
        (presence.untilEvent.ordinal ?? Number.MAX_SAFE_INTEGER) > eventOrdinal),
  )
  const nextPresence = presences.find(
    (presence) => (presence.fromEvent.ordinal ?? Number.MAX_SAFE_INTEGER) > eventOrdinal,
  )

  if (previousPresence) {
    await tx.presence.update({
      where: { id: previousPresence.id },
      data: { untilEventId: eventId },
    })
  }

  await tx.presence.create({
    data: {
      entityType: 'BODY',
      entityId: originalBody.id,
      locationId,
      fromEventId: eventId,
      untilEventId: nextPresence?.fromEventId || null,
      precision,
      certainty,
    },
  })
}

export async function createEvent(tx: Prisma.TransactionClient, form: EventForm) {
  const event = await tx.narrativeEvent.create({ data: form.event, include: { chapter: true } })
  const eventOrdinal = await insertChronologically(tx, event, form.occursBeforeEventId)
  if (form.consequence)
    await recordPresence(tx, { eventId: event.id, eventOrdinal }, form.consequence)
}
