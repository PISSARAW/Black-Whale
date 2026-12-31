import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { type SolidCast } from './solidContext'
import { elasticSolidCasts } from './solid/elastic'
import { dowsingSolidCasts } from './solid/dowsing'

/**
 * What each technique does to a solid, one entry per kind.
 *
 * A table rather than one long switch: these eighteen share a target and
 * nothing else, so there is no order between them to read and no state carried
 * from one to the next. A kind with no entry here is inert on a solid.
 */
export const SOLID_CASTS: Partial<Record<HatsuInteractionKind, SolidCast>> = {
  ...elasticSolidCasts,
  ...dowsingSolidCasts,
}
