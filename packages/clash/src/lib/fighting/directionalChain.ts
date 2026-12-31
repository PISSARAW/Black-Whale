import { combatPattern } from './combatPatterns'
import type { AttackFrameData } from './frameData'
import type { ArcadeFighter, FightInput, MoveAction, MoveSlot } from './types'
import { FIGHTING_ROSTER } from './roster'

export type DirectionalEnding = 'ground' | 'air' | 'close' | 'carry'
export type AirPursuit = 'pursuit' | 'pursuit-technique'
export type DirectionalChain = 'bridge' | DirectionalEnding | AirPursuit
export const DIRECTIONAL_LAUNCH_SPEED = 56

export interface DirectionalIntent {
  moveId?: string
  directionalChain?: DirectionalChain
}

const CHAIN_FIGHTERS = new Set(FIGHTING_ROSTER.map(({ id }) => id))

export function hasDirectionalChain(id: ArcadeFighter['id']): boolean {
  return CHAIN_FIGHTERS.has(id)
}

const FINISHES: Record<DirectionalEnding, MoveSlot> = {
  ground: 'lowHeavy',
  air: 'standingHeavy',
  close: 'backHeavy',
  carry: 'forwardHeavy',
}

export function directionalInput(
  fighter: ArcadeFighter,
  action: MoveAction,
  input: FightInput,
): DirectionalEnding | 'bridge' | undefined {
  if (!directionalChainAvailable(fighter, action, input)) return
  const attack = fighter.attack!
  const style = combatPattern(fighter.id)
  if (action === 'heavy') return heavyRepeat(fighter, input)
  if (attack.directionalChain === 'bridge') {
    return isNeutral(input) ? style?.light : endingFor(input, fighter.facing)
  }
  if (attack.moveId === `${fighter.id}:standingLight` && isNeutral(input)) return 'bridge'
}

function heavyRepeat(fighter: ArcadeFighter, input: FightInput) {
  if (isNeutral(input) && standingHeavyOpener(fighter)) return combatPattern(fighter.id)?.heavy
}

function standingHeavyOpener(fighter: ArcadeFighter) {
  const attack = fighter.attack
  return attack?.moveId === `${fighter.id}:standingHeavy` && !attack.directionalChain
}

function directionalChainAvailable(fighter: ArcadeFighter, action: MoveAction, input: FightInput) {
  if (action !== 'light' && action !== 'heavy') return false
  if (input.aura || fighter.y > 0) return false
  if (!hasDirectionalChain(fighter.id)) return false
  const attack = fighter.attack
  return Boolean(attack && (!attack.impacted || attack.confirmedHit))
}

function endingFor(input: FightInput, facing: 1 | -1): DirectionalEnding {
  if (input.down) return 'ground'
  if (input.jump) return 'air'
  const forward = facing === 1 ? input.right : input.left
  return forward ? 'carry' : 'close'
}

export function isNeutral(input: FightInput): boolean {
  return !input.down && !input.jump && !input.left && !input.right
}

export function launchesWithDirectionalEnding(fighter: ArcadeFighter, antiAir: boolean): boolean {
  return antiAir || fighter.attack?.directionalChain === 'air'
}

export function directionalSlot(chain: DirectionalEnding): MoveSlot {
  return FINISHES[chain]
}

export function directionalSourceMatches(fighter: ArcadeFighter, chain: DirectionalChain): boolean {
  const attack = fighter.attack
  if (!attack || !hasDirectionalChain(fighter.id)) return false
  if (isAirPursuit(chain)) return attack.directionalChain === 'air'
  if (chain === 'bridge')
    return !attack.repeatLocked && attack.moveId === `${fighter.id}:standingLight`
  if (standingHeavyOpener(fighter))
    return !attack.repeatLocked && chain === combatPattern(fighter.id)?.heavy
  return attack.directionalChain === 'bridge'
}

// Remember the contact itself, even if the body lands before the next
// button press. Buffered and late inputs must obey the same restriction.
export function repeatContact(attacker: ArcadeFighter, defender: ArcadeFighter) {
  const opening = attacker.attack?.moveId === `${attacker.id}:standingLight`
  if (!opening && !standingHeavyOpener(attacker)) return
  if (defender.comboHits >= 2 || (opening && defender.airRecovery))
    return { repeatLocked: true as const }
}

export function isAirPursuit(chain?: DirectionalChain): chain is AirPursuit {
  return chain === 'pursuit' || chain === 'pursuit-technique'
}

export function pursuitWindow(frame: number, data: AttackFrameData, buffer = 0): boolean {
  const activeEnd = data.startup + data.active
  return frame >= activeEnd + 2 - buffer && frame < activeEnd + Math.min(14, data.recovery)
}

export function directionalFrameData(
  data: AttackFrameData,
  chain?: DirectionalChain,
  id?: ArcadeFighter['id'],
): AttackFrameData {
  if (!chain) return data
  if (chain === 'pursuit-technique') return data
  if (chain === 'pursuit') return { ...data, lunge: 0, damage: Math.round(data.damage * 0.85) }
  if (chain === 'bridge') return bridgeTiming(data, id)
  const startup = Math.min(data.startup, chain === 'carry' ? 16 : 9)
  const base = { ...data, startup, cancelEnd: data.cancelEnd - (data.startup - startup) }
  if (chain === 'air') return launcherTiming(base, id)
  if (chain === 'close')
    return { ...base, lunge: Math.max(0.55, base.lunge), knockback: 2, recovery: 14, hitstun: 18 }
  if (chain === 'carry') return { ...base, knockback: Math.max(6.5, data.knockback) }
  return base
}

// Natural launchers commit their weight through the uppercut. A deliberate
// forward pursuit can interrupt it before the opponent can recover.
function launcherTiming(data: AttackFrameData, id?: ArcadeFighter['id']) {
  // A repeated neutral jab must leave time for a guarded fast descent.
  // The explicit forward pursuit still uses its own earlier cancel window.
  const recovery = id && combatPattern(id)?.light === 'air' ? 32 : 14
  return { ...data, knockback: 2.5, recovery, hitstun: 28 }
}

function bridgeTiming(data: AttackFrameData, id?: ArcadeFighter['id']) {
  const style = id && combatPattern(id)
  const startup = style?.beat ?? data.startup
  // Step underneath a launcher. Other follow-ups keep the front foot closer.
  const approach = style?.light === 'air' ? 1.95 : 1.2
  return {
    ...data,
    startup,
    cancelEnd: data.cancelEnd + startup - data.startup,
    lunge: Math.max(data.lunge, approach),
    knockback: Math.min(data.knockback, 1.2),
    hitstun: Math.max(data.hitstun, 33),
  }
}
