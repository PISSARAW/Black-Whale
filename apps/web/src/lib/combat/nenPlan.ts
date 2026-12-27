import { lineOfSightClear } from './resolve'
import { distance } from './fighter'
import { requiresScene } from '../arena/sceneRequirements'
import { ARENA_CONTRACTS } from '../arena/hatsu/contracts.gen'
import { planHatsuCast } from '../nen/cast'
import { arenaHatsuEffect } from '../arena/hatsu'
import { hatsuById } from '../nen/hatsuRegistry'
import { otherSide, type CombatState } from './types'
import { HATSU_COST } from './fighter'
import type { HatsuCast } from './hatsuCast'

// A physical attachment cannot start on the other side of a solid wall.
const needsClearPath = new Set([
  'steal-chain',
  'chain-jail',
  'illumi-needle-people',
  'snake-arm',
  'body-and-soul',
  'secret-window',
])
const ranges: Record<string, number> = {
  'cross-game': 8,
  'dance-of-the-serpents-bite': 8,
  'steal-chain': 3.2,
  'chain-jail': 5,
  'illumi-needle-people': 3,
  'snake-arm': 5,
  'body-and-soul': 2.8,
  'melody-enchanting-music': 9,
  'bloody-mary': 10,
  'secret-window': 2.8,
}

function respectsWarning(state: CombatState, cast: HatsuCast) {
  const sequence = state[cast.side].hatsuSequence
  if (cast.hatsuId !== 'cross-game' || sequence?.id !== 'cross-game') return false
  const rival = state[otherSide(cast.side)]
  const warning = sequence.warning
  return !rival.intent && (!warning || distance(warning.origin, rival.position) >= warning.gap)
}

function canSteal(state: CombatState, side: HatsuCast['side']) {
  const stolen = state.lastHatsuBySide[otherSide(side)]
  if (!stolen || !hatsuById(stolen)) return false
  return !state.nenEffects.some(
    (e) => e.owner === side && e.sourceHatsuId === 'steal-chain' && e.kind === 'CAPTURED_ABILITY',
  )
}

const contracts = new Map(ARENA_CONTRACTS.map((contract) => [contract.id, contract]))

/** Costs for authored moves come from the moveset. Direct HATSU commands
 * (including replays) cannot set a price or substitute a different effect. */
export function arenaCastPlan(state: CombatState, cast: HatsuCast, source: 'move' | 'direct') {
  const fighter = state[cast.side]
  const id = cast.hatsuId
  if (state.legacyHatsu) return legacyPlan(state, cast)
  const { cost, effect, valid } = castTerms(cast, source)
  if (!valid) return { cost, effect, allowed: false }
  if (!id) return { cost, effect, allowed: fighter.mode !== 'zetsu' && fighter.aura >= cost }
  return {
    cost,
    effect,
    allowed: admitsTarget(state, cast, id) && meetsConditions(state, cast, { id, cost }),
  }
}

function legacyPlan(state: CombatState, cast: HatsuCast) {
  const id = cast.hatsuId
  const fighter = state[cast.side]
  const sequence = id === 'ripper-cyclotron' || id === 'battle-cantabile-jupiter'
  const cost = cast.cost ?? (sequence ? 6 : HATSU_COST)
  return { cost, effect: cast.effect, allowed: fighter.aura >= cost }
}
function castTerms(cast: HatsuCast, source: 'move' | 'direct') {
  const id = cast.hatsuId
  const contract = id && contracts.get(id)
  const price = source === 'move' ? cast.cost : undefined
  const cost = price ?? (contract ? contract.cost : HATSU_COST)
  const directEffect = id && source === 'direct' ? arenaHatsuEffect(hatsuById(id)) : null
  const effect = directEffect ?? cast.effect
  return { cost, effect, valid: !id || source !== 'direct' || !!directEffect }
}
function admitsTarget(state: CombatState, cast: HatsuCast, id: string) {
  const fighter = state[cast.side]
  if (requiresScene(id)) return false
  const rival = otherSide(cast.side)
  if (id === 'chain-jail' && !state.roster?.[rival]) return false

  if (
    needsClearPath.has(id) &&
    !lineOfSightClear(state.terrain.walls, fighter.position, state[rival].position)
  )
    return false
  return true
}
function meetsConditions(
  state: CombatState,
  cast: HatsuCast,
  { id, cost }: { id: string; cost: number },
) {
  const fighter = state[cast.side]
  const gap = distance(fighter.position, state[otherSide(cast.side)].position)
  const plan = planHatsuCast(id, {
    mode: fighter.mode,
    sealed: !!fighter.forcedZetsu,
    conscious: fighter.condition === 'ready',
    aura: fighter.aura,
    cost,
    conditions: [
      {
        id: 'pain',
        met: id !== 'pain-packer' || !!fighter.receivedDamage || !!fighter.packedDamage,
      },
      { id: 'warning', met: !respectsWarning(state, cast) },
      { id: 'range', met: gap <= (ranges[id] ?? Infinity) },
      { id: 'thumb', met: id !== 'steal-chain' || canSteal(state, cast.side) },
      { id: 'wound', met: id !== 'holy-chain' || !!fighter.openWounds || !!fighter.receivedDamage },
    ],
  })
  return plan.allowed
}
