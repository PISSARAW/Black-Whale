import { canGuard } from '@black-whale/clash/fightActorState'
import { attackPhase } from '@black-whale/clash/frameData'
import { incomingTargetZone, perceivesAttack } from '@black-whale/clash/nenCombat/aiReads'
import { seesCombatBody } from '@black-whale/clash/fightCounterplay'
import { hiddenByTerrain } from '@black-whale/clash/terrainSight'
import {
  EMPTY_INPUT,
  type ArcadeFighter,
  type FightSide,
  type FightState,
} from '@black-whale/clash/types'

// Only an already requested relay can intervene. Guard consumes ordinary aura,
// can fail and cannot hold the team slot past the regular approach deadline.
export function protectiveRelay(state: FightState, side: FightSide) {
  const f = state[side]
  const relay = state.teamMatch?.seats[side].relay
  if (f.id !== 'bill' || relay?.phase !== 'approach' || relay.frames >= 120 || !canGuard(f)) return
  const rival = state[side === 'player' ? 'opponent' : 'player']
  const gap = Math.abs(f.x - rival.x)
  if (hiddenByTerrain(state, side) || !seesCombatBody(f)) return
  return respond(f, rival, gap)
}
function respond(f: ArcadeFighter, rival: ArcadeFighter, gap: number) {
  if (gap > 14) return
  const zone = incomingTargetZone(f, rival, gap)
  const holding = f.blocking && perceivesAttack(f, rival) && attackPhase(rival) === 'active'
  if (!zone && !holding) return
  return {
    ...EMPTY_INPUT,
    guard: true,
    aura: f.aura >= 30,
    down: zone ? zone === 'feet' : Boolean(f.crouching),
  }
}
