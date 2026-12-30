import { combatPattern, type Footwork } from './combatPatterns'
import type { ArcadeFighter } from './types'
import type { AttackFrameData } from './frameData'

// Signed travel from contact to the first free frame. A spring gives back
// half the space, a check steps inside before breaking off, a plant absorbs
// the recoil on the rear foot and returns to the point of contact.
const STEP: Record<Footwork, readonly [number, number, number]> = {
  press: [0.23, 0.84, 1],
  plant: [-0.74, -1, 0],
  slip: [-0.65, -0.97, -1],
  spring: [-0.93, -1, -0.48],
  check: [0.55, 0.18, -0.68],
}

export function stepPosition(step: Footwork, progress: number) {
  const [a, b, c] = STEP[step]
  const t = Math.max(0, Math.min(1, progress)) * 3
  if (t <= 1) return a * t
  if (t <= 2) return a + (b - a) * (t - 1)
  return b + (c - b) * (t - 2)
}

function ordinaryContact(fighter: ArcadeFighter) {
  const attack = fighter.attack
  if (!attack?.confirmedHit || attack.confirmedBlock || fighter.y !== 0) return false
  if (attack.kind !== 'light' && attack.kind !== 'heavy') return false
  if (attack.directionalChain) return ['ground', 'carry', 'close'].includes(attack.directionalChain)
  return (
    attack.moveId === `${fighter.id}:standingLight` ||
    attack.moveId === `${fighter.id}:standingHeavy`
  )
}

// Only the recovery that was actually played moves the body. Cancelling into
// a new move discards the rest of the step, including during buffered links.
export function contactStep(fighter: ArcadeFighter, frames: AttackFrameData): ArcadeFighter {
  if (!ordinaryContact(fighter)) return fighter
  const style = combatPattern(fighter.id)
  const attack = fighter.attack!
  const tick = attack.frame - frames.startup - frames.active
  if (!style || tick < 0 || tick >= frames.recovery) return fighter
  const stride = style.distance * (attack.kind === 'light' ? 0.54 : 1)
  const at = (i: number) => {
    const t = i / frames.recovery
    const step = stepPosition(style.footwork, t) * stride
    // Carry follows the displaced body, while a close finish checks the
    // step early enough to stay within reach of the next exchange.
    if (attack.directionalChain === 'carry')
      return step * 0.45 + frames.knockback * 0.62 * stepPosition('press', t)
    return attack.directionalChain === 'close' ? step * 0.4 : step
  }
  const x = fighter.x + fighter.facing * (at(tick + 1) - at(tick))
  return { ...fighter, x: Math.max(7, Math.min(93, x)) }
}
