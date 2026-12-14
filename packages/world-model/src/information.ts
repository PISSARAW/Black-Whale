import type { InformationTransferEvent, TransmissionType } from '@black-whale/domain'

export type InformationState =
  | 'observed'
  | 'reported'
  | 'inferred'
  | 'reader'
  | 'possible'
  | 'believed'
  | 'mistaken'
  | 'rejected'
  | 'unknown'

/**
 * One attribution, not an assertion of truth. A mistaken belief requires an
 * explicit correction source, disclosed no earlier than the correction itself.
 * A null actor belongs exclusively to the reader. A faction remains one actor.
 */
export interface InformationRecord {
  id: string
  factId: string
  actorId: string | null
  state: InformationState
  chapter: number
  sourceId: string
  revealedAtChapter?: number
  senderId?: string
  channel?: 'witness' | 'overheard' | TransmissionType
  reliability?: InformationTransferEvent['reliability']
}

export interface InformationEntry extends InformationRecord {
  /** Earliest attestation of the current run of this state. */
  sinceChapter: number
  sourceIds: string[]
  recordIds: string[]
}

export interface InformationContext {
  chapter: number
  revealedThroughChapter: number
}

type Disclosure = Pick<InformationRecord, 'chapter' | 'revealedAtChapter' | 'sourceId'>

/** Explicit recipients receive a report. Even a trusted report is not direct observation. */
export function transmissionRecords(
  transfer: InformationTransferEvent,
  disclosure: Disclosure,
): InformationRecord[] {
  return [...new Set(transfer.receiverIds)].flatMap((actorId) =>
    [...new Set(transfer.factIds)].map((factId) => ({
      chapter: disclosure.chapter,
      sourceId: disclosure.sourceId,
      revealedAtChapter: disclosure.revealedAtChapter,
      id: JSON.stringify([transfer.id, actorId, factId]),
      actorId,
      factId,
      senderId: transfer.senderId,
      state: 'reported' as const,
      channel: transfer.transmissionType,
      reliability: transfer.reliability,
    })),
  )
}

/** A candidate must have an independently sourced opportunity to see or hear. */
export function possibleExposure(
  evidence: Disclosure & Pick<InformationRecord, 'id' | 'factId'>,
  actorId: string,
  channel: 'witness' | 'overheard',
): InformationRecord {
  return {
    chapter: evidence.chapter,
    sourceId: evidence.sourceId,
    revealedAtChapter: evidence.revealedAtChapter,
    factId: evidence.factId,
    id: JSON.stringify([evidence.id, actorId, channel]),
    actorId,
    channel,
    state: 'possible',
  }
}

function validChapter(chapter: number) {
  return Number.isSafeInteger(chapter) && chapter > 0
}

function visible(row: InformationRecord, context: InformationContext) {
  const disclosure = row.revealedAtChapter ?? row.chapter
  return (
    validChapter(row.chapter) &&
    validChapter(disclosure) &&
    row.chapter <= context.chapter &&
    row.chapter <= context.revealedThroughChapter &&
    disclosure <= context.revealedThroughChapter
  )
}

function validate(row: InformationRecord) {
  if ((row.actorId === null) !== (row.state === 'reader'))
    throw new Error('Invalid reader attribution')
  if (row.actorId !== null && !row.actorId.trim()) throw new Error('Missing observer')
  if (!row.id.trim() || !row.factId.trim() || !row.sourceId.trim())
    throw new Error('Missing information source')
}

function start(row: InformationRecord): InformationEntry {
  return { ...row, sinceChapter: row.chapter, recordIds: [row.id], sourceIds: [row.sourceId] }
}

/** An opportunity alone cannot replace a sourced state or revive rejected information. */
function update(prior: InformationEntry | undefined, row: InformationRecord): InformationEntry {
  if (!prior) return start(row)
  if (row.state === 'possible' && prior.state !== 'possible') return prior
  if (prior.state !== row.state) return start(row)
  return {
    ...row,
    sinceChapter: prior.sinceChapter,
    recordIds: [...new Set([...prior.recordIds, row.id])],
    sourceIds: [...new Set([...prior.sourceIds, row.sourceId])],
  }
}

/**
 * The chapter cursor limits acquisitions. The independent reading cap limits
 * disclosures, including retrospective corrections. Within a chapter the caller
 * supplies scene order. No propagation via co-presence, affiliation or a shared fact.
 */
export function informationAt(
  rows: readonly InformationRecord[],
  context: InformationContext,
): InformationEntry[] {
  if (!validChapter(context.chapter) || !validChapter(context.revealedThroughChapter)) return []
  if (context.chapter > context.revealedThroughChapter) return []
  const active = new Map<string, InformationEntry>()
  const ordered = rows.filter((row) => visible(row, context)).sort((a, b) => a.chapter - b.chapter)
  for (const row of ordered) {
    validate(row)
    const key = JSON.stringify([row.actorId, row.factId])
    active.set(key, update(active.get(key), row))
  }
  return [...active.values()]
}
