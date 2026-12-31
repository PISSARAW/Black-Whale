import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import type { Ship } from './blueprint'
import { galleryFakeCanCloseBook, galleryFakeTouch } from './galleryFake'
import { solidById, solidNow, type TourWorld } from './hatsu'
import type { CastHand } from './pageCasting'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

const AIMED_CASTS: ReadonlySet<HatsuInteractionKind | null> = new Set([
  'dowsing',
  'chain-bind',
  'chain-rule',
  'healing',
  'heart-vow',
  'ability-loan',
])

export const requiresAimedCast = (kind: HatsuInteractionKind | null) => AIMED_CASTS.has(kind)

export function aimedCastTarget(space: { id: string } | null, solid: { id: string } | null) {
  return { space: space?.id ?? null, solid: solid?.id ?? null }
}

export function routeAimedCast({
  hand,
  activeKind,
  heldKind,
  space,
  current,
  loan,
}: {
  hand: CastHand
  activeKind: HatsuInteractionKind | null
  heldKind: HatsuInteractionKind | undefined
  space: string | null
  current: { id: string } | null | undefined
  loan: TourWorld['book']['loan']
}) {
  if (heldKind === 'clone') return { kind: 'object' as const }
  if (activeKind === 'ability-loan' && loan) return { kind: 'loan' as const, page: loan }
  const second = secondHandTarget(hand, activeKind, { space, current: current?.id })
  if (second) return { kind: 'room' as const, space: second.space }
  return { kind: 'body' as const, page: heldKind === 'identity-swap' ? heldKind : undefined }
}

function secondHandTarget(
  hand: CastHand,
  kind: HatsuInteractionKind | null,
  { space, current }: { space: string | null; current: string | null | undefined },
) {
  if (hand !== 'second') return null
  if (kind === 'dowsing') return { space: space ?? current ?? null }
  if (kind === 'heart-vow' || kind === 'healing') return { space: null }
  return null
}

export function reachableGallerySolid(
  ship: Ship,
  world: TourWorld,
  target: { id: string | null; position: Vec2; spaceId: string | null },
) {
  if (!galleryFakeCanCloseBook(world.holding, world.book.bookmark)) return null
  const solid = solidById(ship, world, target.id)
  if (!solid) return null
  const hold = world.solids[solid.id]
  if (hold?.gone || hold?.pocketed || hold?.bound) return null
  return galleryFakeTouch(solidNow(solid, hold), target.position, target.spaceId) ? solid : null
}
