import { lineOfSightClear } from './resolve'
import { distance } from './fighter'
import { requiresScene } from '../arena/sceneRequirements'
import { ARENA_CONTRACTS } from '../arena/hatsu/contracts.gen'
import { troupeMember } from '../fighting/troupeMembership'
import { canBindSpider, planHatsuCast } from '../nen/cast'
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
  const contract = id && contracts.get(id)
  const price = source === 'move' ? cast.cost : undefined
  const cost = price ?? (contract ? contract.cost : HATSU_COST)
  const directEffect = id && source === 'direct' ? arenaHatsuEffect(hatsuById(id)) : null
  const effect = directEffect ?? cast.effect
  if (id && source === 'direct' && !directEffect) return { cost, effect, allowed: false }
  if (!id) return { cost, effect, allowed: fighter.mode !== 'zetsu' && fighter.aura >= cost }
  if (requiresScene(id)) return { cost, effect, allowed: false }
  const rival = otherSide(cast.side)
  if (id === 'chain-jail' && !state.fighters?.[rival]) return { cost, effect, allowed: false }
  const gap = distance(fighter.position, state[rival].position)
  if (
    needsClearPath.has(id) &&
    !lineOfSightClear(state.terrain.walls, fighter.position, state[rival].position)
  )
    return { cost, effect, allowed: false }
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
  return { cost, effect, allowed: plan.allowed }
}

export function breaksJailVow(state: CombatState, cast: HatsuCast) {
  if (cast.hatsuId !== 'chain-jail') return false
  const rival = state.fighters?.[otherSide(cast.side)]
  return rival !== undefined && !canBindSpider(troupeMember(rival))
}
