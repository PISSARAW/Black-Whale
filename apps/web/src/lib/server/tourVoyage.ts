import { curatedChronology, hasVoyageTime } from '@black-whale/domain'
import catalogue from '../../../../../data/events/events.json'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { shipHourOf, type StampedTime } from '$lib/tour/hour'
import type { CastPayload, TourVestige } from '$lib/tour/cast/types'
import type { VoyageLog } from '$lib/tour/voyageLog'

interface Scene extends StampedTime {
  id: string
  sourceId?: string | null
  title: string
  sequence: number
  chapter: { number: number }
  ordinal?: number | null
  isFlashback?: boolean
}

interface Entry {
  id: string
  title: string
  chapter: number
  sequence: number
  occursAfterTitle?: string
  occursOnBlackWhale?: boolean
  isFlashback?: boolean
  occurredAt?: { basis: string; hours?: number }
  occurredAtLabel?: string
  events?: {
    type: string
    payload?: { locationId?: string; vestigeType?: string; metadata?: TourVestige['metadata'] }
  }[]
}
const voyage = curatedChronology(catalogue as Entry[]).filter(
  (e) => hasVoyageTime(e) && e.occursOnBlackWhale !== false,
)
const ranks = new Map(voyage.map((e, i) => [e.id, i]))

function rank(e: Scene) {
  return e.ordinal ?? ranks.get(e.sourceId ?? e.id) ?? Infinity
}

/** Database rows are already limited to events aboard the ship. Never send a future title or slug. */
export function voyageLog(
  events: readonly Scene[],
  selected: Scene,
  cap: number | null,
): VoyageLog | undefined {
  const visible = events.filter(
    (e) =>
      hasVoyageTime({ chapter: e.chapter.number, isFlashback: e.isFlashback }) &&
      (cap === null || e.chapter.number <= cap) &&
      readableEvent(e.sourceId ?? e.id, cap ?? undefined),
  )
  visible.sort(
    (a, b) => rank(a) - rank(b) || a.chapter.number - b.chapter.number || a.sequence - b.sequence,
  )
  const index = visible.findIndex((e) => e.id === selected.id)
  if (index < 0) return undefined
  return {
    index,
    stops: visible.map((e) => ({
      id: e.sourceId ?? e.id,
      title: e.title,
      chapter: e.chapter.number,
    })),
    time: selected.occurredAtLabel ?? null,
    catalogueOnly: false,
  }
}

function applyChanges(found: CastPayload['vestiges'], entry: Entry) {
  for (const domain of entry.events ?? []) {
    const payload = domain.payload
    if (domain.type !== 'ENVIRONMENT_ALTERED' || !payload?.locationId || !payload.vestigeType)
      continue
    const changes = (found[payload.locationId] ??= [])
    changes.push({ type: payload.vestigeType, metadata: payload.metadata })
  }
}

function afterScene(entry: Entry, selected: Scene) {
  return (
    entry.chapter > selected.chapter.number ||
    (entry.chapter === selected.chapter.number && entry.sequence > selected.sequence)
  )
}

export function voyageChanges(selected: Scene, cap: number | null) {
  const found: CastPayload['vestiges'] = {}
  const target = ranks.get(selected.sourceId ?? selected.id)
  for (const [index, entry] of voyage.entries()) {
    if (target !== undefined && index > target) break
    if (target === undefined && afterScene(entry, selected)) continue
    if (cap !== null && (entry.chapter > cap || !readableEvent(entry.id, cap))) continue
    applyChanges(found, entry)
  }
  return found
}

/** Recover the known ship and clock when the server cannot reconstruct bodies. */
export function catalogueVoyage(url: URL, empty: CastPayload) {
  const cap = empty.spoilerLimit
  const events = voyage.filter(
    (e) => cap === null || (e.chapter <= cap && readableEvent(e.id, cap)),
  )
  const selected = events.find((e) => e.id === url.searchParams.get('eventId')) ?? events.at(-1)
  if (!selected) return
  const scene = { ...selected, chapter: { number: selected.chapter } }
  const hour = shipHourOf({
    occurredAtBasis: selected.occurredAt?.basis,
    occurredAtHours: selected.occurredAt?.hours,
    occurredAtLabel: selected.occurredAtLabel,
  })
  const log: VoyageLog = {
    index: events.indexOf(selected),
    stops: events.map(({ id, title, chapter }) => ({ id, title, chapter })),
    time: hour.label,
    catalogueOnly: true,
  }
  return {
    cast: {
      ...empty,
      eventId: selected.id,
      chapterNumber: selected.chapter,
      voyage: log,
      vestiges: voyageChanges(scene, cap),
    },
    hour,
  }
}
