import type { AntokibaStage } from './antokibaSave'
import { waypoints } from './course'
import { demoPlayers, type DemoPlayerId } from './demoPlayers'

export type TeleportArrival = { stage: AntokibaStage; distance: number }

export const receptionArrival = { stage: 'plain', distance: waypoints.reception } as const

export function canDepart(stage: AntokibaStage, distance: number) {
  return distance > waypoints.reception && canDepartFromStage(stage)
}

export function canDepartFromStage(stage: AntokibaStage) {
  return stage !== 'tournament' && stage !== 'prize'
}

export const teleportDestinations = {
  Antokiba: { stage: 'plain', distance: waypoints.town },
  Masadora: { stage: 'masadoraTrail', distance: waypoints.masadora },
} as const

export type TeleportDestination = keyof typeof teleportDestinations

export function accompanimentDestinations(
  stage: AntokibaStage,
  distance: number,
): TeleportDestination[] {
  if (stage === 'masadoraShop' || distance >= waypoints.masadoraGate) return ['Antokiba']
  if (stage === 'masadoraTrail' && distance > waypoints.square) return ['Antokiba', 'Masadora']
  if (stage === 'plain' || stage === 'town' || stage === 'complete' || stage === 'masadoraTrail') {
    return ['Masadora']
  }
  return []
}

const encounteredPlayers = ['gon', 'antokibaRival'] as const satisfies readonly DemoPlayerId[]

export function magneticDestinations(stage: AntokibaStage, distance: number, gonPosition: number) {
  const destinations: Partial<Record<DemoPlayerId, TeleportArrival>> = {}
  if (!canDepartFromStage(stage)) return destinations
  for (const id of encounteredPlayers) {
    const position = id === 'gon' ? gonPosition : demoPlayers[id].position
    if (Math.abs(position - distance) < 1) continue
    const location =
      position > waypoints.square ? 'masadoraTrail' : position > waypoints.town ? 'town' : 'plain'
    destinations[id] = { stage: location, distance: position }
  }
  return destinations
}
