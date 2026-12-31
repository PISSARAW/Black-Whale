import { isAirPursuit } from '@black-whale/clash/directionalChain'
import type { CinematicDirection } from '@black-whale/clash/cinematicTypes'
import type { FightSide, FightState } from '@black-whale/clash/types'
import { fightImpactPunctuation } from '@black-whale/clash/fightImpactPunctuation'
import { FEITAN_FINAL_REVERSAL } from '@black-whale/clash/feitanSignatureImpact'

export interface CombatCameraAccent {
  push: number
  look: number
  tilt: number
  lead: number
  side: FightSide | null
}

export const REST_CAMERA_ACCENT: CombatCameraAccent = {
  push: 0,
  look: 0,
  tilt: 0,
  lead: 0,
  side: null,
}

const ENDINGS = {
  ground: { push: 0.52, look: -0.08, tilt: 0.12, lead: 0 },
  air: { push: 0.18, look: 0.15, tilt: -0.1, lead: 0.04 },
  close: { push: 0.66, look: 0.05, tilt: -0.06, lead: -0.04 },
  carry: { push: 0.38, look: 0.03, tilt: 0.02, lead: 0.12 },
}

/** One dominant accent, rather than a sum of impact, director and directional zooms. */
export function strikeCameraAccent(state: FightState, side: FightSide): CombatCameraAccent {
  const actor = state[side],
    attack = actor.attack
  if (!attack) return { ...REST_CAMERA_ACCENT, side }
  const chain = attack.directionalChain
  if (chain && chain !== 'bridge') {
    const profile = ENDINGS[isAirPursuit(chain) ? 'air' : chain]
    return {
      ...profile,
      push: profile.push * (attack.confirmedHit ? 1 : 0.55),
      lead: profile.lead * actor.facing,
      side,
    }
  }
  return groundedAccent(state, side, attack)
}

const STRIKE_PUSH = { light: 0.2, heavy: 0.46, special: 0.6, ranged: 0.6 }
const REST_CONTACT = { cameraPushLimit: 0.7, cameraPush: 0, cameraLook: 0, cameraTilt: 0 }

function groundedAccent(
  state: FightState,
  side: FightSide,
  attack: NonNullable<FightState['player']['attack']>,
): CombatCameraAccent {
  const confirmed = attack.confirmedHit ? 1 : 0.55
  const push =
    attack.moveId === FEITAN_FINAL_REVERSAL && !attack.impacted
      ? 0.67
      : STRIKE_PUSH[attack.kind] * confirmed
  const impact =
    currentContact(state, side, attack.confirmedHit ? attack.moveId : undefined) ?? REST_CONTACT
  return {
    ...REST_CAMERA_ACCENT,
    push: Math.min(impact.cameraPushLimit ?? 0.7, push + impact.cameraPush),
    look: impact.cameraLook,
    tilt: impact.cameraTilt,
    side,
  }
}

function currentContact(state: FightState, side: FightSide, moveId?: string) {
  if (!state[side].attack?.impacted || state.impact?.attacker !== side) return null
  return fightImpactPunctuation(state.impact, moveId)
}

/** Personal technique details can own the lens; ordinary aura changes never add a second push. */
export function dominantCameraAccent(
  phrase: CombatCameraAccent,
  direction?: CinematicDirection,
): CombatCameraAccent {
  if (!direction?.detail) return phrase
  const push = Math.min(0.7, Math.max(0, direction.strength) * 0.5)
  return push > phrase.push ? { ...phrase, push, side: direction.side } : phrase
}

/** Inset cues never pull the main lens off the duel. Throws own a separate confirmed shot. */
export function duelCameraAccent(
  state: FightState,
  phrase: CombatCameraAccent,
  direction?: CinematicDirection,
) {
  const side = phrase.side
  if (!side) return REST_CAMERA_ACCENT
  const attack = state[side].attack
  if (!attack?.confirmedHit || attack.variant === 'throw' || attack.confirmedBlock)
    return REST_CAMERA_ACCENT
  if (visibleFinisher(attack))
    return dominantCameraAccent(phrase, direction?.side === side ? direction : undefined)
  return { ...REST_CAMERA_ACCENT, push: Math.min(0.12, phrase.push) }
}

function visibleFinisher(attack: NonNullable<FightState['player']['attack']>) {
  return attack.moveId?.endsWith(':finisher') && !attack.concealed
}
