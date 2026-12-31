import { buildArena } from '../../hunt/arena'
import { buildNavGraph } from '../../hunt/navmesh'
import { pointInPolygon } from '@black-whale/scene-kit/tour/geometry-math'
import type { InfiltrationState } from '../state'
import { selectMission } from './definitions'
import { missionLocations } from './layout'
import { missionSetup, type MissionGround } from './setup'

export function restoreMissionLayout(state: InfiltrationState): InfiltrationState {
  const selection = selectMission(state.mission.id, state.mission.seed, state.mission.variantId)
  const arena = buildArena(selection.definition.terrain)
  const entry = arena.spaces[0]
  if (state.extractionSpaceId !== entry.id) return state

  const ground = { selection, arena, graph: buildNavGraph(arena) }
  const layout = missionLocations(ground)
  const progress = state.missionProgress ?? {}
  const sourceRooms = layout.objectiveSpaces?.['place-sources'] ?? []
  const placed = [...new Set(progress.placedSourceSpaces ?? [])].filter((id) =>
    sourceRooms.includes(id),
  )
  const needsSources = placed.length < sourceRooms.length

  return {
    ...state,
    player: resumePosition(state, ground),
    missionProgress: {
      ...progress,
      ...layout,
      ...(sourceRooms.length ? { placedSourceSpaces: placed } : {}),
      evidence: needsSources
        ? progress.evidence?.filter((item) => item.objectiveId !== 'assess-intelligence')
        : progress.evidence,
    },
    objectives: needsSources
      ? state.objectives.map((objective) =>
          ['place-sources', 'assess-intelligence'].includes(objective.id)
            ? { ...objective, state: 'unknown' }
            : objective,
        )
      : state.objectives,
  }
}

function resumePosition(state: InfiltrationState, ground: MissionGround) {
  const room = ground.arena.spaces.find((space) => space.id === state.player.spaceId)
  const at =
    room && pointInPolygon(state.player.position, room.footprint)
      ? state.player
      : missionSetup(ground).playerAt
  return { ...state.player, ...at, moving: false, speed: 0 }
}
