import type { BodyZone, CombatEvent, CombatSide, CombatState } from '../combat/types'
import type { HumanContact } from '@black-whale/scene-kit/tour/humanContact'
import { reactionFor, reactionTime, type ArenaCombatMotion } from './presentation'

interface Sample {
  motion: ArenaCombatMotion
  contact?: HumanContact
}

const idle: Sample = { motion: 'idle' }
const heights = { head: 0.22, torso: -0.12, arms: -0.04, legs: -0.62 }
function ease(value: number) {
  const x = Math.max(0, Math.min(1, value))
  return x * x * (3 - 2 * x)
}

function strike(zone: BodyZone, extension: number): Sample {
  return { motion: 'attack', contact: { kind: 'strike', extension, height: heights[zone] } }
}

/** Mask the tell before both the facial expression and the limbs read it. */
export function visibleExchange(view: CombatState, hideIntent: boolean): CombatState {
  if (!hideIntent) return view
  return { ...view, opponent: { ...view.opponent, intent: null, ko: null } }
}

/** Only pass the viewer's filtered state. Combat time stands still in hitstop and pause. */
export function exchangeMotion(view: CombatState, side: CombatSide): Sample {
  const fighter = view[side]
  if (fighter.condition === 'down' || fighter.condition === 'ko') return { motion: 'down' }
  if (fighter.intent) {
    return strike(fighter.intent.zone, ease(1 - fighter.intent.remaining / 0.14))
  }
  const event = view.lastEvent
  if (!event) return idle
  const age = Math.max(0, view.clock - event.at)
  if (event.attacker === side) {
    const duration = side === 'player' ? 0.28 : 0.32
    if (age >= duration) return idle
    return strike(event.zone, 1 - ease((age - 0.045) / (duration - 0.045)))
  }
  return defend(event, age)
}

function defend(event: CombatEvent, age: number): Sample {
  const motion = reactionFor(event.impact)
  const progress = (age * 1000) / reactionTime(event.impact)
  if (progress >= 1 || motion === 'idle') return idle
  if (motion === 'down') return { motion }
  const power = event.parried ? 0.35 : event.impact === 'critical' ? 1.3 : 0.8
  const strength = power * (1 - ease(progress))
  const kind = motion === 'guard' ? 'brace' : 'recoil'
  return { motion, contact: { kind, strength, zone: event.zone } }
}
