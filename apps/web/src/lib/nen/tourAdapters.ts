import { createNenTechniqueState, type NenTechniqueState } from '@black-whale/nen-engine'
import type { FighterState } from '$lib/combat/types'
import type { DuelistState } from '$lib/hunt/duel/state'
import type { NenState as HuntNenState } from '$lib/hunt/nen/states'
import type { AdvancedNenState } from '$lib/hunt/nen/advanced'

export type TourNenZone = 'head' | 'torso' | 'hands' | 'feet'
export type TourNenState = NenTechniqueState<TourNenZone>

const zone = (value: 'head' | 'torso' | 'arms' | 'legs'): TourNenZone =>
  value === 'arms' ? 'hands' : value === 'legs' ? 'feet' : value

/** Projects Arena's authoritative combat state into the common audiovisual state. */
export function arenaNen(fighter: FighterState): TourNenState {
  const state = createNenTechniqueState<TourNenZone>()
  state.mode = fighter.mode
  state.in = fighter.in
  state.gyo = fighter.gyo
  state.ken = fighter.ken
  state.en = fighter.en === null ? null : { radius: fighter.en }
  state.shu = fighter.shuObjectId ? [fighter.shuObjectId] : []
  state.ko = fighter.ko ? zone(fighter.ko.zone) : null
  state.ryu = arenaRyu(fighter, state.ko)
  return state
}

/** Arena's balanced starting split, which Clash would call plain Ten. */
const BALANCED_RYU = 0.5

/**
 * Arena always holds a Ryu split, but only a moved one is a technique: a body
 * that has not shifted its aura shows Ten, not the flux of a Ko or a Ryu.
 */
function arenaRyu(fighter: FighterState, ko: TourNenZone | null): TourNenState['ryu'] {
  if (ko) return { [ko]: 1 }
  const attack = Math.max(0, Math.min(1, fighter.attackShare))
  if (Math.abs(attack - BALANCED_RYU) < 0.01 && !fighter.ryuShift) return {}
  return { hands: attack, [zone(fighter.guard)]: 1 - attack }
}

/** Projects Hunt's duel without changing its costs, timers or resolution. */
export function huntDuelNen(duelist: DuelistState): TourNenState {
  const state = createNenTechniqueState<TourNenZone>()
  state.mode = duelist.zetsu || duelist.broken ? 'zetsu' : duelist.ken ? 'ren' : 'ten'
  state.in = duelist.in
  state.gyo = duelist.gyo
  state.ken = duelist.ken
  state.ko = duelist.ko ? zone(duelist.ko) : null
  const attack = Math.max(0, Math.min(1, duelist.attack))
  state.ryu = state.ko ? { [state.ko]: 1 } : { hands: attack, [zone(duelist.guard)]: 1 - attack }
  return state
}

export function explorationNen(mode: HuntNenState, advanced?: AdvancedNenState): TourNenState {
  const state = createNenTechniqueState<TourNenZone>()
  state.mode = advanced?.ren ? 'ren' : mode
  state.gyo = advanced?.gyo ?? false
  state.shu = advanced?.shuItem ? [advanced.shuItem] : []
  return state
}
