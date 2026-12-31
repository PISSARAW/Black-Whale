const presencePrecisions = ['EXACT_ROOM', 'ZONE', 'TIER', 'UNKNOWN'] as const
const presenceCertainties = ['CONFIRMED', 'PROBABLE', 'LAST_KNOWN'] as const

function isPresencePrecision(value: string): value is (typeof presencePrecisions)[number] {
  return presencePrecisions.includes(value as (typeof presencePrecisions)[number])
}

function isPresenceCertainty(value: string): value is (typeof presenceCertainties)[number] {
  return presenceCertainties.includes(value as (typeof presenceCertainties)[number])
}

function field(data: FormData, key: string) {
  return data.get(key)?.toString() ?? ''
}

function parseConsequence(data: FormData) {
  const characterId = field(data, 'characterId')
  const locationId = field(data, 'locationId')
  const precision = field(data, 'precision')
  const certainty = field(data, 'certainty')
  if (
    !characterId ||
    !locationId ||
    !isPresencePrecision(precision) ||
    !isPresenceCertainty(certainty)
  )
    return null
  return { characterId, locationId, precision, certainty }
}

function parseChronology(data: FormData) {
  return {
    isFlashback: field(data, 'temporalMode') === 'flashback',
    occursBeforeEventId: field(data, 'occursBeforeEventId') || null,
    occurredAtLabel: field(data, 'occurredAtLabel').trim() || null,
  }
}

// Sequence numbers start at one in the form and use a signed Prisma Int.
function validSequence(sequence: number) {
  return Number.isInteger(sequence) && sequence >= 1 && sequence <= 2_147_483_647
}

export function parseEventForm(data: FormData) {
  const chapterId = field(data, 'chapterId')
  const sequence = Number(field(data, 'sequence'))
  const title = field(data, 'title')
  const summary = field(data, 'summary')
  const { isFlashback, occursBeforeEventId, occurredAtLabel } = parseChronology(data)
  if (!chapterId || !title || !summary || !validSequence(sequence))
    return { error: 'Missing required event fields' } as const
  if (isFlashback && !occursBeforeEventId)
    return { error: 'A flashback must be placed before a known event.' } as const
  return {
    event: { chapterId, sequence, title, summary, isFlashback, occurredAtLabel },
    occursBeforeEventId,
    consequence: parseConsequence(data),
  }
}

export type EventForm = Extract<ReturnType<typeof parseEventForm>, { event: object }>
