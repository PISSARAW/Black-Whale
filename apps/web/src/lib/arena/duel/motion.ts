import type { BodyZone, CombatSide, CombatState } from '$lib/combat/types'
import { moveById } from '@black-whale/clash/movesets'
import { exchangeMotion } from '../exchangeMotion'
import { clamp, ease } from './curves'

export type Beat = {
  time: number
  pace: number
  stride: number
  slip: number
  guard: number
  wind: number
  reach: number
  lunge: number
  high: number
  heavy: number
  left: boolean
  hurt: number
  down: number
  jump: number
  power: number
  move?: string
  timing?: number
  zone?: BodyZone
  dash: number
  advancing: boolean
  height: number
  jumpVelocity: number
}
export function ready(time: number): Beat {
  return {
    time,
    pace: 0,
    stride: 0,
    slip: 0,
    guard: 0,
    wind: 0,
    reach: 0,
    lunge: 0,
    high: 0,
    heavy: 0,
    left: false,
    hurt: 0,
    down: 0,
    jump: 0,
    power: 0.25,
    dash: 0,
    advancing: true,
    height: 0,
    jumpVelocity: 0,
  }
}
export function exhibition(time: number, right: boolean) {
  const b = ready(time + (right ? 1.32 : 0))
  const phase = (time + (right ? 4 : 0)) % 8
  const pose = ease((phase - 2.2) * 1.7) * (1 - ease((phase - 4.9) * 0.95))
  b.guard = pose * 0.8
  b.wind = (1 - Math.cos(b.time * 1.95)) * 0.12
  b.power = 0.62 + 0.32 * pose
  return b
}
const heights: Record<BodyZone, number> = { head: 0.19, torso: -0.09, arms: 0.01, legs: -0.52 }
function signature(state: CombatState, side: CombatSide, b: Beat) {
  const f = state[side]
  const e = state.lastEvent
  const move = moveById(f.intent ? f.intent.moveId : e?.attacker === side ? e.moveId : undefined)
  b.move = move?.id
  b.heavy = Number(!!f.ko || ['heavy', 'special', 'ranged'].includes(move?.kind ?? ''))
  b.left = move?.kind === 'light'
}
function attack(state: CombatState, side: CombatSide, b: Beat) {
  const f = state[side]
  const e = state.lastEvent
  const elapsed = e ? state.clock - e.at : 1
  if (f.intent) {
    const t = f.intent.remaining
    b.timing = -t
    b.wind = ease(t / 0.12) * (b.heavy ? 0.99 : 0.67)
    b.high = heights[f.intent.zone]
    b.reach = ease(1 - t / 0.135)
  } else if (e?.attacker === side && elapsed < 0.34) {
    b.timing = elapsed
    b.high = heights[e.zone]
    b.reach = 1 - ease((elapsed - 0.04) / 0.28)
  }
}
function reaction(state: CombatState, side: CombatSide, b: Beat) {
  const f = state[side]
  const hit = exchangeMotion(state, side)
  b.zone = state.lastEvent?.zone
  if (hit.motion === 'down') b.down = 1
  if (hit.contact?.kind === 'recoil') b.hurt = hit.contact.strength
  if (hit.motion === 'guard' || f.guardWindow > 0 || f.ken) b.guard = 1
}
function power(state: CombatState, side: CombatSide, b: Beat) {
  const f = state[side]
  b.height = f.height
  b.jumpVelocity = f.jump?.velocity ?? 0
  if (f.feint) b.wind = 0.74
  if (f.ko) b.wind = 1
  b.jump = clamp(f.height * 2.7)
  if (f.mode === 'zetsu' || f.in) b.power = 0
  else if (f.mode === 'ren' || f.empowered > 0 || f.ko) b.power = 1
}
export function beat(state: CombatState, side: CombatSide, time: number) {
  const b = ready(time)
  signature(state, side, b)
  attack(state, side, b)
  power(state, side, b)
  reaction(state, side, b)
  const [x, z] = state.player.position
  const [u, v] = state.opponent.position
  const gap = Math.hypot(u - x, v - z)
  // Close the last half-step into contact without changing the combat hitboxes.
  if (!b.down && !b.hurt && gap < 2.6) b.lunge = b.reach * Math.min(0.47, Math.max(0, gap - 1.06))
  return b
}
