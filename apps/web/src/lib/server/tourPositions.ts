import type { WorldSnapshot } from '@black-whale/canon-engine'
import type { TimelineEvent } from './mapPayload'
import { readerPositions } from './worldPositions'
import type { WorldPositionRow } from '$lib/worldPositions'
import type { RosterLocation, RosterPresence } from '$lib/tour/cast/roster'
import type { PositionMode } from '$lib/tour/cast/positionMode'
import { log, describeError } from '@black-whale/archive/server/log'

interface Request {
  selected: TimelineEvent
  maxChapter: number
  mode: PositionMode
  locations: RosterLocation[]
}

export function modelPresences(rows: WorldPositionRow[], request: Request): RosterPresence[] {
  const known = new Set(request.locations.map((l) => l.id))
  return rows.flatMap((row) => {
    if (!row.locationId || !known.has(row.locationId)) return []
    if (!row.chapters.length || row.chapters.some((n) => n > request.maxChapter)) return []
    if (!placeable(row.status, request.mode)) return []
    return [
      {
        entityId: row.bodyId,
        locationId: row.locationId,
        precision: 'ZONE',
        evidence: { status: row.status, method: row.method, chapters: row.chapters },
      },
    ]
  })
}

function placeable(
  status: WorldPositionRow['status'],
  mode: PositionMode,
): status is 'CONFIRMED' | 'PROBABLE' | 'POSSIBLE' {
  if (mode === 'timeline') return false
  if (status === 'CONFIRMED') return true
  return mode === 'model' && (status === 'PROBABLE' || status === 'POSSIBLE')
}

/** A missing reconstruction must not silently re-label timeline markers as evidence. */
export async function tourPositions(world: WorldSnapshot, request: Request) {
  if (request.mode === 'timeline') return undefined
  try {
    const rows = await readerPositions(world, request)
    return modelPresences(rows, request)
  } catch (error) {
    log.error('Tour position reconstruction unavailable', describeError(error))
    return []
  }
}
