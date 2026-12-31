import type { HatsuInteractionKind } from './hatsuRegistry.js'
import {
  type HatsuInteractionContext,
  type HatsuInteractionArgs,
  type HatsuInteractionHandler,
} from './interactions/context'
import { disguiseActions } from './interactions/disguise'
import { surveillanceActions } from './interactions/surveillance'
import { teleportActions } from './interactions/teleport'
import { prophecyActions } from './interactions/prophecy'
import { shredActions } from './interactions/shred'
import { staffActions } from './interactions/staff'
import { truthPunchActions } from './interactions/truth-punch'
import { auraLevyActions } from './interactions/aura-levy'
export {
  type ScreenPoint,
  type PointDetail,
  type Point,
  type StoredItem,
  type FloatingCard,
  type BirdDispatch,
  type GuideItem,
  type HatsuInteractionContext,
  type HatsuInteractionArgs,
  type HatsuInteractionHandler,
  HATSU_KINDS_HANDLED_IN_COMPONENT,
  GALLERY_FAKE_CLASS,
  PAIN_PACKER_CLASS,
} from './interactions/context'

/**
 * One entry per technique, replacing the `else if (profile.kind === …)` chain
 * that used to carry all of them in a single function. The kind is the key, so
 * a technique is added by adding a row rather than by editing a branch.
 *
 * Every entry is written against its canon mechanics rather than against a
 * generic shape: where two techniques used to share a skeleton, the difference
 * that separates them in the manga is what the code now branches on.
 */
export const HATSU_INTERACTION_BY_KIND: Partial<
  Record<HatsuInteractionKind, HatsuInteractionHandler>
> = {
  ...disguiseActions,
  ...surveillanceActions,
  ...teleportActions,
  ...prophecyActions,
  ...shredActions,
  ...staffActions,
  ...truthPunchActions,
  ...auraLevyActions,
}

/** Runs the technique bound to `kind`, or reports that none is bound. */
export function runHatsuInteraction(
  ctx: HatsuInteractionContext,
  args: HatsuInteractionArgs,
): boolean {
  const handler = HATSU_INTERACTION_BY_KIND[ctx.profile.kind]
  if (!handler) return false
  return handler(ctx, args)
}
