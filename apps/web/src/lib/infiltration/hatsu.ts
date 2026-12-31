import { castAbility } from './hatsuEffects'
import { needsWitness, currentAcquisition, targetedWitness } from './hatsuTargets'
import { planHatsuCast } from '../nen/cast'
import type { InfiltrationState, Witness } from './state'
import { createTrace } from './traces'
import { moveScout, type ScoutMove } from './hatsuSpatial'
import type { CoverRole } from './social/cover'
import type { BorrowableHatsuId } from './social/state'
import { selectedFilamentTarget } from './hatsuFilament'
import {
  INFILTRATION_HATSU,
  type ForgerySurface,
  type HatsuPlan,
  type InfiltrationHatsu,
  type InfiltrationHatsuId,
} from './hatsuCatalogue'

export { INFILTRATION_HATSU } from './hatsuCatalogue'
export type {
  ForgerySurface,
  HatsuPlan,
  HatsuRole,
  InfiltrationHatsu,
  InfiltrationHatsuId,
} from './hatsuCatalogue'
export type { BorrowableHatsuId } from './social/state'
export { hatsuIntel } from './hatsuIntel'

export function selectHatsu(state: InfiltrationState, id: InfiltrationHatsuId) {
  const ability = INFILTRATION_HATSU.find((entry) => entry.id === id)
  if (!ability || state.clock > 0) return state
  return {
    ...state,
    social: {
      ...state.social,
      borrowed: undefined,
      acquisition: undefined,
      borrowSelection: undefined,
      filament: undefined,
    },
    hatsu: {
      id,
      aura: 100,
      uses: ability.uses,
      activeUntil: 0,
      forgedOrder: false,
      scouted: false,
      scout: null,
      forgerySurface: state.hatsu.forgerySurface,
      disguiseIdentity: state.hatsu.disguiseIdentity,
      effect: null,
      targetWitnessId: null,
      targetSpaceId: null,
    },
  }
}

export function castHatsu(state: InfiltrationState): InfiltrationState {
  const equipped = INFILTRATION_HATSU.find((entry) => entry.id === state.hatsu.id)
  if (!equipped || !planHatsu(state).available) return state
  const borrowed = borrowedAbility(state, equipped)
  if (equipped.role === 'theft' && !borrowed) return acquireHatsu(state, equipped)
  const ability = borrowed
    ? INFILTRATION_HATSU.find((entry) => entry.id === borrowed.abilityId)
    : equipped
  if (!ability) return state
  const cast = castAbility(state, ability)
  if (!borrowed || cast === state) return cast
  return {
    ...cast,
    hatsu: { ...cast.hatsu, uses: state.hatsu.uses },
    social: {
      ...cast.social,
      borrowed: { ...borrowed, remainingUses: borrowed.remainingUses - 1 },
    },
  }
}

const GUARD_HATSU: readonly BorrowableHatsuId[] = [
  'secret-window',
  'surveillance-paper-dolls',
  'dowsing-chain',
]

function isNear(state: InfiltrationState, witness: Witness): boolean {
  return (
    witness.spaceId === state.player.spaceId &&
    Math.hypot(
      witness.position[0] - state.player.position[0],
      witness.position[1] - state.player.position[1],
    ) <= 3
  )
}

type BorrowableHatsu = InfiltrationHatsu & { id: BorrowableHatsuId }

function isBorrowableHatsu(ability: InfiltrationHatsu): ability is BorrowableHatsu {
  return GUARD_HATSU.some((id) => id === ability.id)
}

export function borrowableHatsu(state: InfiltrationState): BorrowableHatsu[] {
  const witness = targetedWitness(state)
  return witness?.usesEn && isNear(state, witness)
    ? INFILTRATION_HATSU.filter(isBorrowableHatsu).filter((a) => a.id === 'secret-window')
    : []
}

function acquireHatsu(state: InfiltrationState, equipped: InfiltrationHatsu): InfiltrationState {
  const witness = targetedWitness(state)
  const abilityId = state.social?.borrowSelection
  if (!witness || !abilityId || !borrowableHatsu(state).some((ability) => ability.id === abilityId))
    return state
  const { stage, started } = acquisitionProgress(state)
  const book = equipped.id === 'skill-hunter'
  if (stage < (book ? 3 : 2))
    return {
      ...state,
      social: {
        ...state.social,
        acquisition: { stage: stage + 1, started, witnessId: witness.id, abilityId },
      },
    }
  return {
    ...state,
    social: {
      ...state.social,
      acquisition: undefined,
      borrowed: {
        abilityId,
        witnessId: witness.id,
        remainingUses: book ? Number.MAX_SAFE_INTEGER : 1,
      },
    },
    hatsu: {
      ...state.hatsu,
      aura: state.hatsu.aura - equipped.cost,
      uses: state.hatsu.uses - 1,
      effect: {
        kind: equipped.id === 'skill-hunter' ? 'borrowed-page' : 'loaned-ability',
        payload: abilityId,
        expiresAt: state.clock + 15,
      },
    },
  }
}

export function configureHatsu(
  state: InfiltrationState,
  config: { forgerySurface?: ForgerySurface; disguiseIdentity?: CoverRole },
): InfiltrationState {
  if (state.clock > 0) return state
  return {
    ...state,
    hatsu: {
      ...state.hatsu,
      forgerySurface: config.forgerySurface ?? state.hatsu.forgerySurface,
      disguiseIdentity: config.disguiseIdentity ?? state.hatsu.disguiseIdentity,
    },
  }
}

export function moveLittleEye(state: InfiltrationState, move: ScoutMove): InfiltrationState {
  const { position, spaceId, visibleToGuard } = move
  if (
    (state.hatsu.id !== 'little-eye' && state.hatsu.id !== 'biohazard-hinrigh') ||
    !state.hatsu.scout?.active
  )
    return state
  const scout = moveScout(state.hatsu.scout, move)
  return {
    ...state,
    authorConfirmed: state.authorConfirmed || (scout.active && spaceId === state.objectiveSpaceId),
    hatsu: { ...state.hatsu, scout },
    traces: visibleToGuard
      ? [
          ...state.traces,
          createTrace({
            kind: 'aura',
            spaceId,
            position,
            at: state.clock,
            strength: 18,
            duration: 35,
            allegedAuthor: 'unknown-scout',
          }),
        ]
      : state.traces,
  }
}

export function recallLittleEye(state: InfiltrationState): InfiltrationState {
  if (!state.hatsu.scout) return state
  return { ...state, hatsu: { ...state.hatsu, scout: null, scouted: false } }
}

export function planHatsu(state: InfiltrationState): HatsuPlan {
  const equipped = INFILTRATION_HATSU.find((entry) => entry.id === state.hatsu.id)!
  const borrowed = borrowedAbility(state, equipped)
  const ability = INFILTRATION_HATSU.find((entry) => entry.id === borrowed?.abilityId) ?? equipped
  const conditions = baseConditions(state, ability, borrowed?.remainingUses ?? state.hatsu.uses)
  if (ability.role === 'theft')
    conditions.push({ id: 'borrowable', met: canBorrow(state, equipped) })
  if (ability.role === 'scout') conditions.push({ id: 'target', met: !!state.player.spaceId })
  if (ability.id === 'bungee-gum')
    conditions.push({
      id: 'anchor',
      met: !!selectedFilamentTarget(state) && !state.social?.filament,
    })
  const projected = projectedEffects(ability)
  const plan = planHatsuCast(ability.id, {
    mode: state.player.nen,
    conscious: state.outcome === 'playing',
    cost: ability.cost,
    aura: state.hatsu.aura,
    conditions,
  })
  return { available: plan.allowed, conditions, projected }
}

export function activeDisguise(state: InfiltrationState): boolean {
  return state.hatsu.id === 'illumi-needle-people' && state.hatsu.activeUntil > state.clock
}

function borrowedAbility(state: InfiltrationState, equipped: InfiltrationHatsu) {
  return equipped.role === 'theft' ? state.social?.borrowed : undefined
}

function acquisitionProgress(state: InfiltrationState) {
  const progress = currentAcquisition(state)
  const stage = progress?.stage ?? 0
  const started = progress?.started ?? state.clock
  return { stage, started }
}

function baseConditions(
  state: InfiltrationState,
  ability: InfiltrationHatsu,
  uses: number,
): HatsuPlan['conditions'] {
  const target = targetedWitness(state)
  const conditions: HatsuPlan['conditions'] = [
    { id: 'ten', met: state.player.nen === 'ten' },
    { id: 'conscious', met: state.outcome === 'playing' },
    { id: 'aura', met: state.hatsu.aura >= ability.cost },
    { id: 'uses', met: uses > 0 },
    { id: 'uninterrupted', met: state.challenge === null },
    {
      id: 'target',
      met:
        ability.id === 'dowsing-chain'
          ? state.player.spaceId === state.objectiveSpaceId
          : !needsWitness(ability.id) || (!!target && isNear(state, target)),
    },
  ]

  return conditions
}

function projectedEffects(ability: InfiltrationHatsu): HatsuPlan['projected'] {
  return ability.role === 'scout'
    ? ['knowledge']
    : ability.role === 'forge'
      ? ['perception-mask']
      : ['perception-mask', 'aura-trace']
}

function canBorrow(state: InfiltrationState, equipped: InfiltrationHatsu) {
  const target = targetedWitness(state)
  return (
    (equipped.id !== 'skill-hunter' || !!target?.social) &&
    borrowableHatsu(state).some((entry) => entry.id === state.social?.borrowSelection)
  )
}
