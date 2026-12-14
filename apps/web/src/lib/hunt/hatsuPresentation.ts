import { EMPTY_WORLD, type TourWorld } from '$lib/tour/hatsu'
import { floorOf, type TierPlan } from '$lib/tour/blueprint'
import type { Apparition, TourFlash } from '$lib/tour/apparitions'
import type { HuntState } from './state'
import { liveOf } from './nen/placed'
import { dowsingTrace } from './traces'

export const PARALLEL_FUTURE_TINT = 0x6f63ff

export interface HuntHatsuPresentation {
  world: TourWorld
  tint: number | null
}

/** Projects Hunt's real ability state into TourScene's existing 3D Hatsu language. */
export function presentHatsu(state: HuntState): HuntHatsuPresentation {
  const dowsing = state.hatsu.id === 'dowsing-chain' && state.hatsu.probableBearing !== null
  const clue = dowsing
    ? (state.hatsu.dowsingSpaceId ??
      dowsingTrace(state.traces, { terrain: state.terrain, now: state.clock })?.spaceId)
    : null
  return {
    world: {
      ...EMPTY_WORLD,
      // The Hunt player can always read their own aura placements.
      laidOpen: true,
      holding: dowsing ? 'dowsing' : null,
      dowsing: state.hunter.royal ? null : (clue ?? null),
    },
    tint:
      state.hatsu.id === 'parallel-future' && state.hatsu.window > 0 ? PARALLEL_FUTURE_TINT : null,
  }
}

export function huntEntraves(state: HuntState, plan: TierPlan): Apparition[] {
  return liveOf(state.ledger.placements).flatMap((placement) => {
    const space = plan.spaces.find(({ id }) => id === placement.spaceId)
    if (!space || placement.terrain !== state.terrain) return []
    return [
      {
        id: 'hunt:' + placement.id,
        kind: 'gum',
        spaceId: space.id,
        tierId: plan.tier.id,
        at: placement.position,
        y: floorOf(space, plan.tier) + 0.35,
        size: 1.2,
        colour: 0xff5d9c,
        hidden: false,
        stage: 0,
      },
    ]
  })
}

/** Parallel Future is an event as well as a held tint: replay TourScene's rewind once per use. */
export function hatsuFlash(before: HuntState, after: HuntState): TourFlash | null {
  if (after.hatsu.id !== 'parallel-future' || after.hatsu.uses <= before.hatsu.uses) return null
  return {
    kind: 'rewind',
    // Rewind is screen-space and intentionally not tied to one deck in TourScene.
    tierId: '',
    at: after.player.position,
    y: 0,
    colour: PARALLEL_FUTURE_TINT,
  }
}
