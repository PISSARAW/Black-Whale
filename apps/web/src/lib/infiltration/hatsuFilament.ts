import { buildArena } from '../hunt/arena'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { MISSIONS } from './missions/definitions'
import type { InfiltrationState, Witness } from './state'

interface Passage {
  a: string
  b: string
  at: Vec2
}

const passages = new Map<string, Passage[]>()

function passagesFor(state: InfiltrationState): Passage[] {
  const terrain = MISSIONS[state.mission.id].terrain
  const cached = passages.get(terrain)
  if (cached) return cached
  const next = buildArena(terrain).doorways.map(({ a, b, start, end }): Passage => ({
    a,
    b,
    at: [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2],
  }))
  passages.set(terrain, next)
  return next
}

export function filamentTargets(state: InfiltrationState) {
  const room = state.player.spaceId
  return passagesFor(state).flatMap(({ a, b, at }) => {
    if (a !== room && b !== room) return []
    const inReach =
      Math.hypot(at[0] - state.player.position[0], at[1] - state.player.position[1]) <= 4
    return [{ spaceId: a === room ? b : a, at, inReach }]
  })
}

export function selectedFilamentTarget(state: InfiltrationState) {
  return filamentTargets(state).find(
    (target) => target.spaceId === state.hatsu.targetSpaceId && target.inReach,
  )
}

export function placeFilament(state: InfiltrationState) {
  const from = state.player.spaceId
  const target = selectedFilamentTarget(state)
  if (!from || !target) return state
  const until = state.clock + 90
  return {
    ...state,
    social: {
      ...state.social,
      filament: { from, to: target.spaceId, at: target.at, until },
    },
    hatsu: {
      ...state.hatsu,
      effect: { kind: 'gum-anchor', spaceId: from, expiresAt: until },
    },
  }
}

export function updateFilament(state: InfiltrationState, witnesses: Witness[]): InfiltrationState {
  const filament = state.social?.filament
  const restraint = state.social?.restrained
  const restrained = restraint && restraint.until > state.clock ? restraint : undefined
  if (!filament || filament.until <= state.clock) {
    return { ...state, witnesses, social: { ...state.social, restrained, filament: undefined } }
  }
  const crossing = witnesses.find((witness) => caughtAtPassage(state, witness, filament))
  if (!crossing) return { ...state, witnesses, social: { ...state.social, restrained } }
  return {
    ...state,
    witnesses,
    social: {
      ...state.social,
      filament: undefined,
      restrained: { witnessId: crossing.id, until: state.clock + 8 },
    },
    hatsu: {
      ...state.hatsu,
      effect: { kind: 'gum-restraint', witnessId: crossing.id, expiresAt: state.clock + 8 },
    },
    journal: [
      ...state.journal,
      {
        id: `filament:${crossing.id}:${state.clock.toFixed(3)}`,
        at: state.clock,
        actor: crossing.id,
        type: 'FILAMENT_TRIGGERED',
        spaceId: crossing.spaceId,
      },
    ],
  }
}

type Filament = NonNullable<NonNullable<InfiltrationState['social']>['filament']>

function caughtAtPassage(state: InfiltrationState, witness: Witness, filament: Filament): boolean {
  if (witness.id === state.missionProgress?.escortingWitnessId) return false
  const before = state.witnesses.find((candidate) => candidate.id === witness.id)?.spaceId
  return (
    (before === filament.from && witness.spaceId === filament.to) ||
    (before === filament.to && witness.spaceId === filament.from)
  )
}
