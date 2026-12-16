import { defensiveKo } from './nenCombat/guardKo'
import { requestsZetsu } from './fightInputTypes'
import { regionalDefence } from './nenCombat/protection'
import { bodyGyoZone, BODY_GYO_DRAIN, gyoStatus } from './nenCombat/bodyGyo'
import { activeEnRadius } from './en/access'
import { physicalNenBody } from './physicalNenBody'
import { illumiBodyFree } from './illumiState'
import { enforcePredatorSeal, predatorNenLocked } from './predatorSeal'
import {
  createNenTechniqueState,
  transitionNen,
  type NenTechniqueAction,
} from '@black-whale/nen-engine'
import { attackData } from './frameData'
import { restrictedChainAura, dolphinActor } from './kurapika'
import {
  applyAdvancedNen,
  selectedNenZone,
  advancedAuraDrain,
  SHU_BODY_SHARE,
  weaponUsesShu,
  conjuredWeapon,
  canRedistributeAura,
} from './nenAdvanced'
import { categoryPower, fightCategoryEfficiency, constructionFactor } from './nenCategories'
import { abilityPower } from './nenAbility'
import { advanceNenTransfer, currentAuraShares, requestNenTransfer } from './nenTransfer'
import { advanceOn, applyOnContext, ON_ATTACK_BONUS } from './onTechnique'
import type { ArcadeFighter, AttackKind, FightInput, FightNenZone } from './types'
import { bodyMemoryAttackFactor, bodyMemoryRyuDrain } from './bodyMemory'
import { nenBodyOutput } from './nenBudget'
import { chrolloRightHandOccupied } from './chrolloDeck'
import { textureSurpriseDrain } from './textureSurpriseMask'
import { BEYOND_KO_BONUS, BEYOND_REN_DRAIN, isBeyond } from './martialSpecialists'
import { musseOwlDrain } from './musseWindowUpgrades'
import { bashoKenCostFactor } from './bashoHaiku'
import { seiyakuExhaustionThreshold, seiyakuHatsuPowerFactor } from './seiyaku'
import { predatorHatsuFactor } from './predatorUpgrades'
import { applyIllumiMotorParasite, biscuitRyuFocusShare } from './illumiBiscuitUpgrades'
import { halkenburgHatsuLocked } from './halkenburgBonolenovUpgrades'

export const KO_COST = 20
export const EXHAUSTION_RELEASE_AURA = 18
export const IN_CHARGE_FRAMES = 24
export const FIGHT_NEN_ZONES = ['head', 'torso', 'hands', 'feet'] as const

export type FightNenTactic =
  'ten' | 'ren' | 'zetsu' | 'gyo' | 'ken' | 'ryu' | 'ko' | 'on' | 'en' | 'shu' | 'in'

export interface FightNenTacticalState {
  technique: FightNenTactic
  auraPerSecond: number
  focusZone: FightNenZone | null
  focusShare: number
  distribution: Record<FightNenZone, number>
  exposedZones: FightNenZone[]
  exhausted: boolean
}

export function createFightingNen() {
  return createNenTechniqueState<FightNenZone>()
}

/** One held Aura input, interpreted from the physical context. */
function forcedAuraContext(fighter: ArcadeFighter, input: FightInput): ArcadeFighter | undefined {
  if ((fighter.burstZetsuFrames ?? 0) > 0) return forceZetsu(fighter)
  if (predatorNenLocked(fighter)) return enforcePredatorSeal(fighter)
  if (fighter.moonlightZetsu || (fighter.futureIllusionActive && !input.aura))
    return forceZetsu(fighter)
}

export function applyAuraContext(fighter: ArcadeFighter, input: FightInput): ArcadeFighter {
  input = applyIllumiMotorParasite(fighter, input)
  if (!illumiBodyFree(fighter)) return fighter
  const forced = forcedAuraContext(fighter, input)
  if (forced) return forced
  const restricted = restrictedChainAura(fighter, input)
  if (restricted) return restricted
  const sworn = applyOnContext(fighter, input)
  if (sworn) return sworn
  if (fighter.auraExhausted) return withAction(fighter, { type: 'ZETSU' })
  if (input.zetsuIntent) return forceZetsu({ ...fighter, defensiveKo: undefined })

  const committed = defensiveKo(fighter, input)
  if (committed) return committed
  if (fighter.defensiveKo) fighter = { ...fighter, defensiveKo: undefined, nenTransfer: undefined }
  return applyAdvancedNen(heldAuraContext(fighter, input), input)
}

function heldAuraContext(fighter: ArcadeFighter, input: FightInput): ArcadeFighter {
  if (requestsZetsu(input)) return withAction(fighter, { type: 'ZETSU' })
  if (!input.aura) {
    const released = commitKoOnRelease(fighter)
    if (released !== fighter) return released
    if (holdsRyu(released)) return released
    return withAction(released, { type: 'TEN' })
  }

  if (input.guard) return withAction(fighter, { type: 'KEN', on: true })
  if (input.jump && !input.directControls) {
    const ten = withAction(fighter, { type: 'TEN' })
    return withAction(ten, { type: 'GYO', on: true })
  }
  return manualRen(fighter, input)
}

// Re-entering Ren clears Ryu. Keep the actual outgoing shares for the next focus.
function manualRen(fighter: ArcadeFighter, input: FightInput): ArcadeFighter {
  const next = withAction(fighter, { type: 'REN' })
  if (!selectedNenZone(input) || fighter.nen.mode !== 'ren' || fighter.nen.on) return next
  const shares = currentAuraShares(fighter)
  if (!shares || !(fighter.nen.ko || hasRyu(fighter))) return next
  return { ...next, nen: { ...next.nen, ryu: shares } }
}

function holdsRyu(fighter: ArcadeFighter): boolean {
  return (
    Boolean(fighter.nen.ko && fighter.attack) ||
    (hasRyu(fighter) && (fighter.attack !== null || fighter.ryuWindow > 0))
  )
}

function commitKoOnRelease(fighter: ArcadeFighter): ArcadeFighter {
  if (!fighter.attack?.auraCharged || fighter.attack.impacted || fighter.nen.ko) return fighter
  if (fighter.nenTransfer) return fighter
  if (fighter.aura < KO_COST) {
    return {
      ...withAction(fighter, { type: 'TEN' }),
      attack: { ...fighter.attack, auraCharged: false },
    }
  }
  const zone = attackData(fighter.attack.kind, fighter).auraZone
  if (zone === 'hands' && (chrolloRightHandOccupied(fighter) || fighter.hinrighCuffed)) {
    return {
      ...withAction(fighter, { type: 'TEN' }),
      attack: { ...fighter.attack, auraCharged: false },
    }
  }
  const focused = withAction(withAction(fighter, { type: 'TEN' }), { type: 'KO', zone })
  return {
    ...focused,
    aura: fighter.aura - KO_COST,
    attack: { ...fighter.attack, auraCharged: false },
  }
}

export function advanceNen(fighter: ArcadeFighter, dt: number): ArcadeFighter {
  fighter = advanceNenTransfer(fighter, dt)
  if (predatorNenLocked(fighter)) return enforcePredatorSeal(fighter)
  if (fighter.drainingChain) return advanceOn(fighter)
  const aura = Math.max(0, Math.min(100, fighter.aura + auraFlowRate(fighter) * dt))
  const depleted = fighter.auraExhausted || aura === 0
  const auraExhausted = depleted && aura < seiyakuExhaustionThreshold(fighter)
  const next = { ...fighter, aura, auraExhausted }
  return advanceOn(auraExhausted ? withAction(next, { type: 'ZETSU' }) : next)
}

export function auraFlowRate(fighter: ArcadeFighter): number {
  if (predatorNenLocked(fighter)) return 0
  if (fighter.nen.on) return 0
  return (
    baseAuraFlow(fighter) -
    bodyMemoryRyuDrain(fighter) -
    textureSurpriseDrain(fighter) -
    musseOwlDrain(fighter) -
    advancedAuraDrain(fighter) -
    Number(fighter.nen.gyo || Boolean(bodyGyoZone(fighter))) * BODY_GYO_DRAIN
  )
}

function zetsuAuraFlow(fighter: ArcadeFighter, surge: boolean): number {
  return fighter.auraExhausted && surge ? 20 : 10
}

function baseAuraFlow(fighter: ArcadeFighter): number {
  const surge = (fighter.erigeronSurgeFrames ?? 0) > 0
  if (fighter.nen.mode === 'zetsu') return zetsuAuraFlow(fighter, surge)
  if (fighter.nen.ken) return -8 * bashoKenCostFactor(fighter)
  if (hasRyu(fighter)) return -6
  if (fighter.nen.mode === 'ren') return isBeyond(fighter) ? BEYOND_REN_DRAIN : -4
  if (fighter.nen.gyo) return 0
  return surge ? 2.8 : 1.4
}

export function focusGuardRyu(fighter: ArcadeFighter, zone: FightNenZone): ArcadeFighter {
  if (predatorNenLocked(fighter)) return enforcePredatorSeal(fighter)
  if (!canRedistributeAura(fighter) || bodyGyoZone(fighter) || fighter.nen.ko) return fighter
  const distribution = { head: 0.08, torso: 0.08, hands: 0.08, feet: 0.08, [zone]: 0.76 }
  return {
    ...requestNenTransfer(fighter, { zone, shares: distribution }),
    ryuWindow: 9,
  }
}

export function focusAttackRyu(fighter: ArcadeFighter, kind: AttackKind): ArcadeFighter {
  if (predatorNenLocked(fighter)) return enforcePredatorSeal(fighter)
  if (!canRedistributeAura(fighter) || bodyGyoZone(fighter) || fighter.nen.ko) return fighter
  const zone = attackData(kind, fighter).auraZone
  const focus = biscuitRyuFocusShare(fighter)
  const rest = (1 - focus) / 3
  const distribution = {
    head: rest,
    torso: rest,
    hands: rest,
    feet: rest,
    [zone]: focus,
  }
  return requestNenTransfer(fighter, { zone, shares: distribution })
}

export function releaseFocusedAura(fighter: ArcadeFighter): ArcadeFighter {
  if (!fighter.nen.ko && !hasRyu(fighter)) return fighter
  return withAction(
    { ...fighter, lastAuraShares: currentAuraShares(fighter), nenTransfer: undefined },
    { type: 'TEN' },
  )
}

export function setIn(fighter: ArcadeFighter, on: boolean): ArcadeFighter {
  if (fighter.nen.mode === 'zetsu') return fighter
  return withAction(fighter, { type: 'IN', on })
}

export function forceZetsu(fighter: ArcadeFighter): ArcadeFighter {
  return withAction(fighter, { type: 'ZETSU' })
}

function occupiedHandPenalty(
  fighter: ArcadeFighter,
  kind: AttackKind,
  zone: ReturnType<typeof attackData>['auraZone'],
): number {
  return kind === 'heavy' && zone === 'hands' && chrolloRightHandOccupied(fighter) ? 0.85 : 1
}

function canReinforceStrike(fighter: ArcadeFighter): boolean {
  return !predatorNenLocked(fighter) && fighter.nen.mode !== 'zetsu'
}

export function nenAttackFactor(fighter: ArcadeFighter, kind: AttackKind): number {
  fighter = dolphinActor(fighter)
  if (!canReinforceStrike(fighter)) return 0.7
  const zone = attackData(kind, fighter).auraZone
  // Ko protects and powers only its committed region; every other strike is purely physical.
  if (fighter.nen.ko && fighter.nen.ko !== zone) return 0.7
  let factor = fighter.nen.mode === 'ren' ? 1.22 : 1
  const share = Number(fighter.nen.ryu[zone] ?? 0)
  if (share > 0) factor += share * 0.48
  if (fighter.nen.ko) factor += isBeyond(fighter) ? BEYOND_KO_BONUS : 0.82
  if (fighter.nen.on) factor += ON_ATTACK_BONUS
  const bookPenalty = occupiedHandPenalty(fighter, kind, zone)
  return (
    factor *
    bookPenalty *
    attackCategoryPower(fighter, kind) *
    weaponPower(fighter, zone) *
    bodyMemoryAttackFactor(fighter, zone)
  )
}

function attackCategoryPower(fighter: ArcadeFighter, kind: AttackKind): number {
  if (kind === 'special' && fighter.attack?.hatsuSource) {
    if (halkenburgHatsuLocked(fighter) || fighter.tserriednichBeastSealed) return 0
    return abilityPower(fighter) * seiyakuHatsuPowerFactor(fighter) * predatorHatsuFactor(fighter)
  }
  return categoryPower(fighter, 'enhancer')
}

function weaponPower(fighter: ArcadeFighter, zone: FightNenZone): number {
  if (zone !== 'hands') return 1
  const shu = weaponUsesShu(fighter) ? 1 + 0.35 * fightCategoryEfficiency(fighter, 'enhancer') : 1
  return shu * (conjuredWeapon(fighter) ? constructionFactor(fighter) : 1)
}

export function nenDamageFactor(fighter: ArcadeFighter, zone: FightNenZone): number {
  fighter = enforcePredatorSeal(physicalNenBody(fighter))
  const bodyShare = (fighter.nen.shu.length ? SHU_BODY_SHARE : 1) * nenBodyOutput(fighter)
  const spread = activeEnRadius(fighter) ? 0.45 : 1
  const eyeFocus =
    fighter.nen.gyo && (fighter.nen.ken || hasRyu(fighter) || fighter.nen.ko) ? 0.62 : 1
  const defence =
    regionalDefence(fighter, zone) *
    bodyShare *
    spread *
    eyeFocus *
    (0.55 + 0.45 * fightCategoryEfficiency(fighter, 'enhancer'))
  let factor = 1 + (0.35 - defence) * 0.7
  if (fighter.nen.mode === 'zetsu') factor *= 1.45
  if (fighter.nen.ko && fighter.nen.ko !== zone) factor *= 1.55
  return factor
}

export function isCriticalAuraStrike(fighter: ArcadeFighter): boolean {
  return Boolean(
    fighter.attack && fighter.nen.ko === attackData(fighter.attack.kind, fighter).auraZone,
  )
}

export function hasRyu(fighter: ArcadeFighter): boolean {
  return (
    !bodyGyoZone(fighter) &&
    Object.values(fighter.nen.ryu).some((share) => Number(share) > 0) &&
    !fighter.nen.ko &&
    !fighter.nen.on
  )
}

/** Presentation-ready combat information: what is reinforced and what was sacrificed. */
export function nenTacticalState(fighter: ArcadeFighter): FightNenTacticalState {
  const distribution = Object.fromEntries(
    FIGHT_NEN_ZONES.map((zone) => [zone, Number(fighter.nen.ryu[zone] ?? 0)]),
  ) as Record<FightNenZone, number>
  const [focusZone, focusShare] = FIGHT_NEN_ZONES.reduce<[FightNenZone | null, number]>(
    (strongest, zone) =>
      distribution[zone] > strongest[1] ? [zone, distribution[zone]] : strongest,
    [null, 0],
  )
  const technique: FightNenTactic = fighter.nen.on
    ? 'on'
    : fighter.nen.ko
      ? 'ko'
      : bodyGyoZone(fighter)
        ? 'gyo'
        : hasRyu(fighter)
          ? 'ryu'
          : fighter.nen.ken
            ? 'ken'
            : overlayTechnique(fighter)
  const exposesBody = technique === 'ko' || technique === 'ryu' || Boolean(bodyGyoZone(fighter))

  return {
    technique,
    auraPerSecond: auraFlowRate(fighter),
    focusZone,
    focusShare,
    distribution,
    exposedZones: exposesBody
      ? FIGHT_NEN_ZONES.filter((zone) => zone !== focusZone && distribution[zone] < 0.15)
      : [],
    exhausted: fighter.auraExhausted,
  }
}

function overlayTechnique(fighter: ArcadeFighter): FightNenTactic {
  if (activeEnRadius(fighter)) return 'en'
  if (fighter.nen.gyo) return 'gyo'
  if (fighter.nen.shu.length) return 'shu'
  if (fighter.nen.in) return 'in'
  return fighter.nen.mode
}

export function nenStatus(fighter: ArcadeFighter): string[] {
  if (fighter.auraExhausted) return ['zetsu', 'épuisé']
  if (fighter.nen.on) return ['on']
  const status: string[] = [fighter.nen.mode]
  if (fighter.nen.ken) status.push('ken')
  const gyo = gyoStatus(fighter)
  if (gyo) status.push(gyo)
  if (activeEnRadius(fighter)) status.push(`en:${activeEnRadius(fighter)}`)
  if (fighter.nen.shu.length) status.push('shu')
  if (fighter.nen.in) status.push('in')
  if (fighter.nen.ko) status.push(`ko:${fighter.nen.ko}`)
  else if (hasRyu(fighter)) status.push('ryu')
  return status
}

export function auraDistribution(fighter: ArcadeFighter): string {
  const entries = (Object.entries(fighter.nen.ryu) as Array<[FightNenZone, number]>)
    .filter(([, share]) => share > 0)
    .sort((left, right) => right[1] - left[1])
  if (entries.length === 0) return fighter.nen.mode
  return entries.map(([zone, share]) => `${zone} ${Math.round(share * 100)}%`).join(' · ')
}

function withAction(
  fighter: ArcadeFighter,
  action: NenTechniqueAction<FightNenZone>,
): ArcadeFighter {
  const result = transitionNen(fighter.nen, action)
  return result.accepted ? { ...fighter, nen: result.state } : fighter
}
