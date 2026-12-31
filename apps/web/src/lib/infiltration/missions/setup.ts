import type { Space } from '@black-whale/scene-kit/tour/types'
import { spawnPoint, theShip } from '../../tour/blueprint'
import { buildArena, type Arena } from '../../hunt/arena'
import { buildNavGraph, shortestPath, type NavGraph } from '../../hunt/navmesh'
import { centroid } from '../../tour/hatsu'
import { interiorPoint } from '../../tour/geometry'
import type { MissionSetup } from '../state'
import type { MissionSelection, WitnessDefinition } from './types'
import { missionCover, missionLocations } from './layout'

export interface MissionGround {
  selection: MissionSelection
  arena: Arena
  graph: NavGraph
}

export function groundForMission(selection: MissionSelection): MissionGround {
  const arena = buildArena(selection.definition.terrain)
  return { selection, arena, graph: buildNavGraph(arena) }
}

/**
 * Places a selected mission on the arena: the visitor at the extraction
 * room, the objective where the variant puts it, and each witness on a
 * round of its room's doors, started where the variant offsets it.
 */
export function missionSetup(ground: MissionGround): MissionSetup {
  const { selection, arena } = ground
  const extraction = arena.spaces[0]
  const objective = arena.spaces[selection.variant.objectiveIndex]
  return {
    playerAt: { position: interiorPoint(extraction.footprint), spaceId: extraction.id },
    objectiveSpaceId: objective.id,
    extractionSpaceId: extraction.id,
    selection,
    cover: missionCover(ground),
    missionProgress: missionLocations(ground),
    witnesses: selection.definition.witnesses.map((definition, index) =>
      placeWitness(ground, definition, index),
    ),
  }
}

function placeWitness(ground: MissionGround, definition: WitnessDefinition, index: number) {
  const { selection, arena } = ground
  const isRecipient = selection.definition.id === 'courier' && definition.id === 'guard'
  const roomIndex = isRecipient
    ? selection.variant.objectiveIndex
    : (selection.variant.witnessStarts?.[index] ?? definition.spaceIndex)
  const space = arena.spaces[roomIndex]
  const patrol = isRecipient ? [space.id] : roomPatrol(ground, space.id)
  const route = definition.id === 'steward' ? missionActorRoute(ground, patrol) : patrol
  return {
    id: definition.id,
    position: route.length === 1 ? contactPosition(space, arena.tierId) : centroid(space),
    heading: (index % 2) * Math.PI,
    spaceId: space.id,
    sight: definition.sight,
    social: definition.social && !isRecipient && !isMissionContact(selection, definition),
    usesEn: definition.usesEn,
    faction: definition.faction,
    route,
  }
}

function contactPosition(space: Space, tierId: string) {
  return spawnPoint(space, theShip().plans.get(tierId)?.structures)
}

function isMissionContact(selection: MissionSelection, definition: WitnessDefinition) {
  return (
    definition.id === 'steward' &&
    (selection.definition.id === 'courier' || selection.definition.id === 'impossible-witness')
  )
}

function roomPatrol({ selection, graph }: MissionGround, spaceId: string) {
  const neighbours = graph.edges.get(spaceId) ?? []
  const offset = selection.variant.routeOffset % Math.max(1, neighbours.length)
  return [spaceId, ...neighbours.slice(offset), ...neighbours.slice(0, offset)]
}

function missionActorRoute({ selection, arena, graph }: MissionGround, fallback: string[]) {
  if (selection.definition.id === 'impossible-witness') return [fallback[0]]
  if (selection.definition.id !== 'courier') return fallback
  const destination = arena.spaces[selection.variant.objectiveIndex].id
  return shortestPath(graph, fallback[0], destination) ?? fallback
}
