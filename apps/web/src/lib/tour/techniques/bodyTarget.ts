import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { acceptsFamily } from '$lib/nen/targeting'
import {
  type TourBody,
  type TourCastInput,
  type TourCastResult,
  type TourWorld,
} from '../cast/types'
import { BODY_CASTS } from './bodyCasts'

export function castOnBody(
  world: TourWorld,
  kind: HatsuInteractionKind,
  input: TourCastInput,
): TourCastResult {
  const body = world.body
  const withBody = (patch: Partial<TourBody>): TourWorld => ({
    ...world,
    body: { ...body, ...patch },
  })

  const cast = acceptsFamily(kind, 'body') ? BODY_CASTS[kind] : undefined
  return cast
    ? cast({ world, ship: input.ship, body, kind, input, withBody })
    : { world, report: { kind: 'inert' } }
}
