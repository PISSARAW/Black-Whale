import type { InfiltrationAction, InfiltrationState } from '../state'
import { setObjective } from './objectives'

export function trackMissionWalk(
  state: InfiltrationState,
  action: Extract<InfiltrationAction, { type: 'WALKED' }>,
): InfiltrationState {
  const { position, spaceId, moving } = action
  const distance = Math.hypot(
    position[0] - state.player.position[0],
    position[1] - state.player.position[1],
  )
  const visited = state.visitedSpaceIds ?? []
  const next = revealLocalObjectives({
    ...state,
    metrics: { ...state.metrics, distance: state.metrics.distance + distance },
    player: {
      ...state.player,
      position,
      spaceId,
      moving,
      speed: action.speed ?? (moving ? 2.1 : 0),
    },
    visitedSpaceIds: spaceId && !visited.includes(spaceId) ? [...visited, spaceId] : visited,
  })
  return addEscortBreadcrumb(next)
}

function addEscortBreadcrumb(state: InfiltrationState): InfiltrationState {
  const { position, spaceId } = state.player
  const progress = state.missionProgress
  if (!spaceId || !progress?.escortingWitnessId) return state
  const trail = progress.escortTrail ?? []
  const previous = trail.at(-1)
  if (
    previous?.spaceId === spaceId &&
    Math.hypot(position[0] - previous.position[0], position[1] - previous.position[1]) < 0.4
  )
    return state
  return {
    ...state,
    missionProgress: {
      ...progress,
      escortTrail: [...trail, { position, spaceId }],
    },
  }
}

function revealLocalObjectives(state: InfiltrationState): InfiltrationState {
  const progress = state.missionProgress
  const spaceId = state.player.spaceId
  if (!progress?.objectiveSpaces || !spaceId) return state
  const revealed = progress.revealedObjectiveIds ?? []
  const found = state.objectives.filter(
    (objective) =>
      objective.secret &&
      !revealed.includes(objective.id) &&
      progress.objectiveSpaces?.[objective.id]?.includes(spaceId),
  )
  if (found.length === 0) return state
  return {
    ...state,
    missionProgress: {
      ...progress,
      revealedObjectiveIds: [...revealed, ...found.map((objective) => objective.id)],
    },
  }
}

export function advanceEscortedWitness(state: InfiltrationState, dt: number): InfiltrationState {
  const progress = state.missionProgress
  if (!progress) return state
  const witness = state.witnesses.find((entry) => entry.id === progress.escortingWitnessId)
  const trail = progress.escortTrail ?? []
  const target = trail[0]
  if (!witness || !target) return state
  const { arrived, ...movement } = followBreadcrumb(witness, target, dt)
  const complete =
    movement.spaceId === state.extractionSpaceId && state.player.spaceId === movement.spaceId
  return {
    ...state,
    witnesses: state.witnesses.map((entry) =>
      entry.id === witness.id ? { ...witness, ...movement } : entry,
    ),
    missionProgress: {
      ...progress,
      escortTrail: complete ? [] : trail.slice(arrived ? 1 : 0),
      escortingWitnessId: complete ? undefined : witness.id,
    },
    objectives: complete
      ? setObjective(state.objectives, 'escort-witness', 'confirmed')
      : state.objectives,
  }
}

function followBreadcrumb(
  witness: InfiltrationState['witnesses'][number],
  target: { position: typeof witness.position; spaceId: string },
  dt: number,
) {
  const dx = target.position[0] - witness.position[0]
  const dz = target.position[1] - witness.position[1]
  const distance = Math.hypot(dx, dz)
  const travel = 2.7 * dt
  const arrived = distance <= travel
  const position = arrived
    ? target.position
    : ([
        witness.position[0] + dx * (travel / distance),
        witness.position[1] + dz * (travel / distance),
      ] as const)
  return {
    arrived,
    position,
    spaceId: arrived ? target.spaceId : witness.spaceId,
    heading: distance > 0 ? Math.atan2(dx, dz) : witness.heading,
  }
}
