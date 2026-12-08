import type { CoverProfile } from '../social/cover'
import type { MissionGround } from './setup'
import type { MissionProgress, MissionVariant } from './types'
import { spawnPoint, theShip } from '../../tour/blueprint'

export function missionLocations({ selection, arena }: MissionGround): MissionProgress {
  const { definition, variant } = selection
  const objective = arena.spaces[variant.objectiveIndex].id
  const decoy = arena.spaces[variant.decoyIndex ?? variant.objectiveIndex].id
  const objectiveSpaces = Object.fromEntries(
    definition.objectives.map(({ id, kind, secret }) => [
      id,
      kind === 'extract' ? [arena.spaces[0].id] : secret || kind === 'duty' ? [decoy] : [objective],
    ]),
  )
  if (definition.id === 'three-princes') objectiveSpaces['place-sources'] = [objective, decoy]
  if (definition.id === 'listening-device') objectiveSpaces['plant-device'] = [objective, decoy]
  const placementRooms = new Set(
    definition.objectives
      .filter((entry) => entry.kind === 'plant')
      .flatMap((entry) => objectiveSpaces[entry.id]),
  )
  const structures = theShip().plans.get(arena.tierId)?.structures
  const placementPoints = Object.fromEntries(
    arena.spaces
      .filter((space) => placementRooms.has(space.id))
      .map((space) => [space.id, spawnPoint(space, structures)]),
  )
  return { objectiveSpaces, placementPoints }
}

const coverDetails: Record<
  MissionVariant['authority'],
  Omit<CoverProfile, 'role' | 'allowedSpaces'>
> = {
  maintenance: {
    superior: 'deck-operations',
    assignment: 'ventilation-inspection',
    evidence: ['work-order'],
    obligations: ['inspect-service-panel'],
  },
  security: {
    superior: 'security-office',
    assignment: 'security-round',
    evidence: ['work-order', 'badge'],
    obligations: ['inspect-checkpoint'],
  },
  service: {
    superior: 'royal-service',
    assignment: 'service-delivery',
    evidence: ['work-order', 'schedule'],
    obligations: ['deliver-supplies'],
  },
}

export function missionCover({ selection, arena }: MissionGround): CoverProfile {
  const { variant, definition } = selection
  const allowedSpaces = [arena.spaces[0].id]
  if (
    variant.decoyIndex !== undefined &&
    (variant.authority !== 'maintenance' || definition.id === 'compromised-shift')
  ) {
    allowedSpaces.push(arena.spaces[variant.decoyIndex].id)
  }
  return { ...coverDetails[variant.authority], role: variant.authority, allowedSpaces }
}
