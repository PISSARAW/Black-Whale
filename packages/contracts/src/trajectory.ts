import { z } from 'zod'
import { chapterRef, slug } from './primitives.js'

/** A sighting covers one event. Only an explicitly bounded statement can attest continuity. */
export const trajectoryLegSchema = z
  .object({
    location: slug,
    presenceKind: z.enum(['SIGHTING', 'CONTINUOUS', 'UNSPECIFIED']).optional(),
    fromChapterId: chapterRef,
    untilChapterId: chapterRef.nullable().optional(),
    certainty: z.enum(['CONFIRMED', 'PROBABLE', 'LAST_KNOWN']).optional(),
    /** The manga places this leg immediately outside this location or precise blueprint space. */
    outsideDoorOf: slug.optional(),
    note: z.string().optional(),
  })
  .passthrough()
  .refine(validBounds, 'SIGHTING requires an event reference and CONTINUOUS a known end')

function validBounds(leg: {
  presenceKind?: string
  fromChapterId: string
  untilChapterId?: string | null
}) {
  if (leg.presenceKind === 'SIGHTING')
    return /^ch-[1-9]\d*\.(?:0|[1-9]\d{0,2})$/.test(leg.fromChapterId)
  if (leg.presenceKind !== 'CONTINUOUS') return true
  return (
    leg.fromChapterId !== 'ch-unknown' &&
    !!leg.untilChapterId &&
    leg.untilChapterId !== 'ch-unknown'
  )
}

/**
 * Point evidence lives in the catalogue, never in the map's projected intervals.
 * Keep every index, even when two observations refer to one event. The inclusive
 * end is always known, including at the last event in the published log.
 */
export function trajectoryEvidence(legs: readonly z.infer<typeof trajectoryLegSchema>[]) {
  return legs.flatMap((leg, index) => {
    const { presenceKind, untilChapterId, ...source } = leg
    if (presenceKind !== 'SIGHTING' && presenceKind !== 'CONTINUOUS') return []
    trajectoryLegSchema.parse(leg)
    const throughChapterId = presenceKind === 'SIGHTING' ? leg.fromChapterId : untilChapterId
    if (!throughChapterId) throw new Error('Missing end for continuous presence')
    return [{ ...source, index, presenceKind, throughChapterId }]
  })
}
