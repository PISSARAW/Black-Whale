import { needsZetsu, planCast, type NenTechniqueState } from '@black-whale/nen-engine'
import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { manifestOfKind } from '$lib/nen/targeting'

export function tourHatsuRequiresZetsu(kind: HatsuInteractionKind | null) {
  const manifest = manifestOfKind(kind)
  return manifest !== null && needsZetsu(manifest)
}

export function canUseTourHatsu(state: NenTechniqueState, kind: HatsuInteractionKind | null) {
  return planCast(manifestOfKind(kind), {
    mode: state.mode,
    on: state.on,
    conscious: true,
  }).allowed
}
