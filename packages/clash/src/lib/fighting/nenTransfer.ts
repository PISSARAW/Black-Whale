import { fightingStyle } from './fightStyles'
import { fighterNenTraining } from './nenMastery'
import { nenMentalFatigueRatio } from './nenCognitiveLoad'
import { hasFastMartialTransfer } from './martialSpecialists'
import { seiyakuSpeedActive } from './seiyaku'
import { GEL_VENOM_TRANSFER_PENALTY } from './zodiacAndHeirUpgrades'
import {
  HALKENBURG_GUARD_TRANSFER_FRAMES,
  JUPITER_TRANSFER_PENALTY,
} from './halkenburgBonolenovUpgrades'
import type { ArcadeFighter, FightNenZone } from './types'

type Shares = Record<FightNenZone, number>
interface Transfer {
  zone: FightNenZone
  from: Shares
  to: Shares
  age: number
  duration: number
  ko?: boolean
}
declare module './types' {
  interface ArcadeFighter {
    nenTransfer?: Transfer
    lastAuraShares?: Shares
  }
}
const ZONES: readonly FightNenZone[] = ['head', 'torso', 'hands', 'feet']

function baseTransferFrames(fighter: ArcadeFighter): number {
  // Layer 1: Hard body override (Halkenburg anonymous guard swap)
  if (fighter.hatsuEffects.possessedFrames > 0) return HALKENBURG_GUARD_TRANSFER_FRAMES
  // Layer 2: Posture / vow / owl reflex override (1f) or tactical / specialist mastery (2f)
  if (
    fighter.musseOwlActive ||
    Boolean(fighter.secretWindow) ||
    fighter.enReflexActive ||
    seiyakuSpeedActive(fighter)
  )
    return 1
  if ((fighter.nenOwner ?? fighter.id) === 'biscuit' || hasFastMartialTransfer(fighter)) return 2
  const trained = fighterNenTraining(fighter, 'enhancer').level
  return Math.max(3, Math.min(6, Math.round(7 - trained - fightingStyle(fighter.id).moveScale)))
}

/**
 * Deterministic 4-layer transfer pipeline:
 * 1. Hard body override (Halkenburg 6f)
 * 2. Posture/mastery base (En/Seiyaku/Owl 1f, Rihan/Biscuit/Specialist 2f, Style 3..6f)
 * 3. Internal cognitive fatigue multiplier (1f reflex transcends fatigue below critical 85% overload)
 * 4. Additive external debuffs (Gel neurotoxic venom +2f, Bonolenov Jupiter acoustic stun +2f)
 */
export function nenTransferFrames(fighter: ArcadeFighter): number {
  const base = baseTransferFrames(fighter)
  const fatigue = nenMentalFatigueRatio(fighter)
  const transcendsFatigue = base === 1 && fatigue < 0.85
  const slowdown = transcendsFatigue || fatigue <= 0.3 ? 1 : 1 + ((fatigue - 0.3) / 0.7) * 0.5
  const core = base === 1 ? (transcendsFatigue ? 1 : 2) : Math.max(2, Math.round(base * slowdown))
  const venom = (fighter.gelVenomFrames ?? 0) > 0 ? GEL_VENOM_TRANSFER_PENALTY : 0
  const jupiter = (fighter.jupiterAcousticFrames ?? 0) > 0 ? JUPITER_TRANSFER_PENALTY : 0
  return core + venom + jupiter
}

export function currentAuraShares(fighter: ArcadeFighter): Shares | undefined {
  if (fighter.nen.ko)
    return Object.fromEntries(ZONES.map((z) => [z, Number(z === fighter.nen.ko)])) as Shares
  if (ZONES.some((z) => Number(fighter.nen.ryu[z]) > 0))
    return Object.fromEntries(ZONES.map((z) => [z, Number(fighter.nen.ryu[z] ?? 0)])) as Shares
  return fighter.lastAuraShares
}

/** Keep the outgoing allocation through a cancel. Repeated held input cannot restart the transfer. */
export function requestNenTransfer(
  fighter: ArcadeFighter,
  request: { zone: FightNenZone; shares: Shares; ko?: boolean },
): ArcadeFighter {
  request = { ...request, shares: normaliseShares(request.shares) }
  const held = fighter.nenTransfer
  if (
    held?.zone === request.zone &&
    Boolean(held.ko) === Boolean(request.ko) &&
    sameAllocation(held.to, request.shares)
  )
    return fighter
  const from = currentAuraShares(fighter)
  const nen = { ...fighter.nen, mode: 'ren' as const, ken: false, ko: null }
  if (!from || sameAllocation(from, request.shares))
    return {
      ...fighter,
      nen: { ...nen, ryu: request.shares, ko: request.ko ? request.zone : null },
      nenTransfer: undefined,
    }
  return {
    ...fighter,
    nen: { ...nen, ryu: from },
    nenTransfer: {
      zone: request.zone,
      from,
      to: request.shares,
      age: 0,
      duration: nenTransferFrames(fighter),
      ko: request.ko,
    },
  }
}

export function advanceNenTransfer(fighter: ArcadeFighter, dt: number): ArcadeFighter {
  const transfer = fighter.nenTransfer
  if (!transfer) return fighter
  if (transferInterrupted(fighter)) return { ...fighter, nenTransfer: undefined }
  const age = Math.min(transfer.duration, transfer.age + Math.max(0, dt) * 60)
  const p = age / transfer.duration,
    weight = p * p * (3 - 2 * p)
  const shares = Object.fromEntries(
    ZONES.map((z) => [z, transfer.from[z] + (transfer.to[z] - transfer.from[z]) * weight]),
  ) as Shares
  const finishedKo = age === transfer.duration && transfer.ko
  return {
    ...fighter,
    nen: {
      ...fighter.nen,
      ryu: finishedKo ? { [transfer.zone]: 1 } : shares,
      ko: finishedKo ? transfer.zone : null,
    },
    lastAuraShares: shares,
    nenTransfer: age === transfer.duration ? undefined : { ...transfer, age },
  }
}

function transferInterrupted(fighter: ArcadeFighter): boolean {
  return (
    fighter.nen.mode === 'zetsu' ||
    fighter.nen.on ||
    fighter.hitStun > 0 ||
    fighter.knockdownFrames > 0 ||
    !ZONES.some((z) => Number(fighter.nen.ryu[z]) > 0)
  )
}

export function prepareDefensiveKo(
  before: ArcadeFighter,
  after: ArcadeFighter,
  zone: FightNenZone,
) {
  if (before.nen.ko === zone) return after
  if (!before.nen.ko && !before.nenTransfer) return after
  const shares = Object.fromEntries(ZONES.map((z) => [z, Number(z === zone)])) as Shares
  return requestNenTransfer(
    { ...after, nen: { ...after.nen, ko: before.nen.ko, ryu: before.nen.ryu } },
    { zone, shares, ko: true },
  )
}

function sameAllocation(a: Shares, b: Shares): boolean {
  return ZONES.every((zone) => Math.abs(a[zone] - b[zone]) < 0.001)
}

function normaliseShares(shares: Shares): Shares {
  const total = ZONES.reduce((sum, zone) => sum + Math.max(0, shares[zone]), 0)
  if (Math.abs(total - 1) < 0.000001) return shares
  return Object.fromEntries(
    ZONES.map((zone) => [zone, total > 0 ? Math.max(0, shares[zone]) / total : 0.25]),
  ) as Shares
}
