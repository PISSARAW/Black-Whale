import { needsWitness, currentAcquisition } from './hatsuTargets'
import { planHatsuCast } from '../nen/cast'
import type { InfiltrationState, Witness } from './state'
import { createTrace } from './traces'
import { deployScout, moveScout, type ScoutMove } from './hatsuSpatial'
import type { CoverRole } from './social/cover'
import { rememberSuspicion, type BorrowableHatsuId } from './social/state'
import { placeFilament, selectedFilamentTarget } from './hatsuFilament'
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
  const borrowed = equipped.role === 'theft' ? state.social?.borrowed : undefined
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

function castAbility(state: InfiltrationState, ability: InfiltrationHatsu): InfiltrationState {
  const hatsu = {
    ...state.hatsu,
    aura: state.hatsu.aura - ability.cost,
    uses: state.hatsu.uses - 1,
  }
  if (ability.role === 'scout') {
    if (!state.player.spaceId) return state
    return {
      ...state,
      hatsu: {
        ...hatsu,
        scouted: true,
        scout: deployScout(state.player.position, state.player.spaceId),
      },
    }
  }
  if (ability.role === 'forge') {
    const cover =
      state.hatsu.forgerySurface === 'door-sign'
        ? {
            ...state.cover,
            allowedSpaces: [...new Set([...state.cover.allowedSpaces, state.objectiveSpaceId])],
          }
        : state.hatsu.forgerySurface === 'register-copy'
          ? {
              ...state.cover,
              evidence: [...new Set([...state.cover.evidence, 'schedule' as const])],
            }
          : state.cover
    return {
      ...state,
      cover,
      hatsu: {
        ...hatsu,
        forgedOrder: true,
        effect: {
          kind: 'forged-surface',
          spaceId: state.player.spaceId ?? state.extractionSpaceId,
          payload: state.hatsu.forgerySurface,
        },
      },
      traces: [
        ...state.traces,
        createTrace({
          kind: 'forgery',
          spaceId: state.player.spaceId ?? state.extractionSpaceId,
          position: state.player.position,
          at: state.clock,
          strength: 28,
          duration: 300,
          allegedAuthor: 'maintenance',
        }),
      ],
    }
  }
  const activeSpaceId = state.player.spaceId ?? state.extractionSpaceId
  const nearest = targetedWitness(state)
  if (ability.id === 'secret-window')
    return {
      ...state,
      hatsu: {
        ...hatsu,
        effect: { kind: 'attached-owl', witnessId: nearest?.id, expiresAt: state.clock + 150 },
      },
    }
  if (ability.id === 'surveillance-paper-dolls')
    return {
      ...state,
      social: { ...state.social, surveillanceOrigin: state.player.position },
      hatsu: {
        ...hatsu,
        effect: {
          kind: 'paper-network',
          witnessId: nearest?.id,
          spaceId: nearest?.spaceId ?? activeSpaceId,
          expiresAt: state.clock + 180,
        },
      },
      traces: [
        ...state.traces,
        createTrace({
          kind: 'forgery',
          spaceId: activeSpaceId,
          position: state.player.position,
          at: state.clock,
          strength: 12,
          duration: 180,
          allegedAuthor: 'paper-spy',
        }),
      ],
    }
  if (ability.id === 'bloody-mary')
    return {
      ...state,
      hatsu: {
        ...hatsu,
        effect: { kind: 'blood-tracker', witnessId: nearest?.id, expiresAt: state.clock + 120 },
      },
      traces: [
        ...state.traces,
        createTrace({
          kind: 'aura',
          spaceId: activeSpaceId,
          position: state.player.position,
          at: state.clock,
          strength: 16,
          duration: 75,
          allegedAuthor: 'blood-user',
        }),
      ],
    }
  if (ability.id === 'body-and-soul' && nearest) return forceAnswer(state, hatsu, nearest)
  if (ability.id === 'dowsing-chain')
    return {
      ...state,
      authorConfirmed: state.player.spaceId === state.objectiveSpaceId || state.authorConfirmed,
      hatsu: {
        ...hatsu,
        effect: {
          kind: 'dowsing-result',
          spaceId: state.objectiveSpaceId,
          payload: 'coherent',
          expiresAt: state.clock + 12,
        },
      },
    }
  if (ability.id === 'blinky') {
    const removable = state.traces.filter(
      (trace) => trace.spaceId === activeSpaceId && trace.kind !== 'aura',
    )
    return {
      ...state,
      traces: state.traces.filter((trace) => !removable.includes(trace)),
      hatsu: {
        ...hatsu,
        effect: {
          kind: 'cleaned',
          spaceId: activeSpaceId,
          payload: `${removable.length}`,
          expiresAt: state.clock + 2,
        },
      },
    }
  }
  if (ability.id === 'bungee-gum')
    return selectedFilamentTarget(state) ? placeFilament({ ...state, hatsu }) : state
  return {
    ...state,
    hatsu: {
      ...hatsu,
      activeUntil: state.clock + 75,
      effect: {
        kind: 'disguise-mask',
        spaceId: activeSpaceId,
        payload: state.hatsu.disguiseIdentity,
        expiresAt: state.clock + 75,
      },
    },
    traces: [
      ...state.traces,
      createTrace({
        kind: 'aura',
        spaceId: state.player.spaceId ?? state.extractionSpaceId,
        position: state.player.position,
        at: state.clock,
        strength: 38,
        duration: 90,
      }),
    ],
  }
}

function forceAnswer(
  state: InfiltrationState,
  hatsu: InfiltrationState['hatsu'],
  witness: Witness,
): InfiltrationState {
  const exposure = { alert: 28, integrityLoss: 35, until: state.clock + 30 }
  return {
    ...state,
    authorConfirmed: witness.spaceId === state.objectiveSpaceId || state.authorConfirmed,
    coverIntegrity: Math.max(0, state.coverIntegrity - exposure.integrityLoss),
    alert: Math.min(100, state.alert + exposure.alert),
    social: {
      ...state.social,
      exposure,
      observations: rememberSuspicion(state, witness.id, 'forced-interrogation'),
    },
    witnesses: state.witnesses.map((candidate) =>
      candidate.id === witness.id
        ? {
            ...candidate,
            belief: {
              ...candidate.belief,
              identity: 'intruder',
              certainty: Math.max(
                50,
                candidate.belief.identity === 'intruder' ? candidate.belief.certainty : 0,
              ),
              lastSpaceId: witness.spaceId,
            },
          }
        : candidate,
    ),
    journal: [
      ...state.journal,
      {
        id: `exposure:${witness.id}:${state.clock.toFixed(3)}`,
        at: state.clock,
        type: 'HATSU_EXPOSURE',
        actor: witness.id,
        payload: 'body-and-soul',
        spaceId: witness.spaceId,
      },
    ],
    hatsu: {
      ...hatsu,
      effect: {
        kind: 'forced-answer',
        witnessId: witness.id,
        payload: 'truth',
        expiresAt: state.clock + 2,
      },
    },
  }
}

const GUARD_HATSU: readonly BorrowableHatsuId[] = [
  'secret-window',
  'surveillance-paper-dolls',
  'dowsing-chain',
]

function targetedWitness(state: InfiltrationState): Witness | undefined {
  return state.witnesses.find((witness) => witness.id === state.hatsu.targetWitnessId)
}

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
  const progress = currentAcquisition(state)
  const stage = progress?.stage ?? 0
  const started = progress?.started ?? state.clock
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
  const borrowed = equipped.role === 'theft' ? state.social?.borrowed : undefined
  const ability = INFILTRATION_HATSU.find((entry) => entry.id === borrowed?.abilityId) ?? equipped
  const target = targetedWitness(state)
  const conditions: HatsuPlan['conditions'] = [
    { id: 'ten', met: state.player.nen === 'ten' },
    { id: 'conscious', met: state.outcome === 'playing' },
    { id: 'aura', met: state.hatsu.aura >= ability.cost },
    { id: 'uses', met: (borrowed?.remainingUses ?? state.hatsu.uses) > 0 },
    { id: 'uninterrupted', met: state.challenge === null },
    {
      id: 'target',
      met:
        ability.id === 'dowsing-chain'
          ? state.player.spaceId === state.objectiveSpaceId
          : !needsWitness(ability.id) || (!!target && isNear(state, target)),
    },
  ]
  if (ability.role === 'theft')
    conditions.push({
      id: 'borrowable',
      met:
        (equipped.id !== 'skill-hunter' || !!target?.social) &&
        borrowableHatsu(state).some((entry) => entry.id === state.social?.borrowSelection),
    })
  if (ability.role === 'scout') conditions.push({ id: 'target', met: !!state.player.spaceId })
  if (ability.id === 'bungee-gum')
    conditions.push({
      id: 'anchor',
      met: !!selectedFilamentTarget(state) && !state.social?.filament,
    })
  const projected: HatsuPlan['projected'] =
    ability.role === 'scout'
      ? ['knowledge']
      : ability.role === 'forge'
        ? ['perception-mask']
        : ['perception-mask', 'aura-trace']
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
