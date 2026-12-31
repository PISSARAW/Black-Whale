import { tickFight } from '@black-whale/clash/engine'
import { FIXED_STEP } from '@black-whale/clash/fightClock'
import { seesCombatBody } from '@black-whale/clash/fightCounterplay'
import { otherSide } from '@black-whale/clash/frameData'
import { moveById } from '@black-whale/clash/movesets'
import { followUpPhysicsFor } from '@black-whale/clash/moveFollowUpPhysics'
import { privatePvpState } from '@black-whale/clash/pvp/view'
import { hiddenByTerrain } from '@black-whale/clash/terrainSight'
import {
  EMPTY_INPUT,
  type FightImpact,
  type FightSide,
  type FightState,
} from '@black-whale/clash/types'

export function incomingContact(hit: FightImpact, side: FightSide) {
  return (
    hit.attacker !== side &&
    hit.damage > 0 &&
    !hit.blocked &&
    !hit.parried &&
    !hit.invulnerable &&
    !hit.avoided &&
    !hit.concealed &&
    hit.projectileId === null
  )
}
function visibleGuard(state: FightState, side: FightSide) {
  const attack = state[otherSide(side)].attack
  if (!attack || attack.concealed || !seesCombatBody(state[side]) || hiddenByTerrain(state, side))
    return null
  const move = moveById(attack.moveId)
  if (!move || (move.category !== 'normal' && move.category !== 'command')) return null
  return followUpPhysicsFor(move.id)?.guard ?? move.guard
}

// Replay just the contact frame from the viewer's perspective, without another enemy command.
export function guardAlternative(before: FightState, side: FightSide, hit: FightImpact) {
  const guard = visibleGuard(before, side)
  if (!guard || guard === 'throw') return null
  const perceived = privatePvpState(before, side)
  const state: FightState = {
    ...perceived,
    frameAccumulator: 0,
    mode: 'versus-local',
    training: undefined,
    pvpSeat: undefined,
  }
  const next = tickFight(
    state,
    { ...EMPTY_INPUT, guard: true, down: guard === 'low' },
    {
      dt: FIXED_STEP,
      ai: false,
      opponentInput: EMPTY_INPUT,
    },
  )
  const contact = next.impact
  if (
    !contact ||
    !sameContact(contact, hit) ||
    !contact.blocked ||
    contact.parried ||
    contact.damage >= hit.damage
  )
    return null
  return { guard, damage: hit.damage, guardDamage: contact.damage }
}

function sameContact(contact: FightImpact, hit: FightImpact) {
  return (
    contact.sequence === hit.sequence &&
    contact.attacker === 'opponent' &&
    contact.kind === hit.kind &&
    contact.zone === hit.zone &&
    contact.projectileId === null
  )
}
