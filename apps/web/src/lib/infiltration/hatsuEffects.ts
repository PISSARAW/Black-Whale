import type { InfiltrationState, Witness } from './state'
import { targetedWitness } from './hatsuTargets'
import type { InfiltrationHatsu } from './hatsuCatalogue'
import { createTrace } from './traces'
import { deployScout } from './hatsuSpatial'
import { rememberSuspicion } from './social/state'
import { placeFilament, selectedFilamentTarget } from './hatsuFilament'

export function castAbility(
  state: InfiltrationState,
  ability: InfiltrationHatsu,
): InfiltrationState {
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

  if (ability.role === 'forge') return forge(state, hatsu)
  const observation = observeTarget(state, ability, hatsu)
  if (observation) return observation
  return applyFieldEffect(state, ability, hatsu)
}

function forge(state: InfiltrationState, hatsu: InfiltrationState['hatsu']): InfiltrationState {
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

function observeTarget(
  state: InfiltrationState,
  ability: InfiltrationHatsu,
  hatsu: InfiltrationState['hatsu'],
): InfiltrationState | undefined {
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
}

function applyFieldEffect(
  state: InfiltrationState,
  ability: InfiltrationHatsu,
  hatsu: InfiltrationState['hatsu'],
): InfiltrationState {
  const activeSpaceId = state.player.spaceId ?? state.extractionSpaceId
  const nearest = targetedWitness(state)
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
