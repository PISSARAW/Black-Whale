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
  .refine(validBounds, 'SIGHTING requires a single event and CONTINUOUS a known end')

function validBounds(leg: {
  presenceKind?: string
  fromChapterId: string
  untilChapterId?: string | null
}) {
  if (leg.presenceKind === 'SIGHTING')
    return leg.fromChapterId !== 'ch-unknown' && !leg.untilChapterId
  if (leg.presenceKind !== 'CONTINUOUS') return true
  return (
    leg.fromChapterId !== 'ch-unknown' &&
    !!leg.untilChapterId &&
    leg.untilChapterId !== 'ch-unknown'
  )
}
