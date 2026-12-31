import { evolveTourSimulation, type TourSimulationV1 } from './state'

import type { TourNenTarget } from './nenTargets'
export {
  createTourNenEnvironment,
  type NenTargetKind,
  type TourNenTarget,
  type PersistentNenTrace,
  type TourNenEnvironment,
} from './nenTargets'

export const TIER_5_NEN_PILOT_SPACE = 'tier-5-warehouse'

const PILOT_TARGETS: readonly TourNenTarget[] = [
  {
    id: 'pilot-service-door',
    spaceId: TIER_5_NEN_PILOT_SPACE,
    kind: 'door',
    label: 'Porte de service verrouillée',
    resistance: 60,
    locked: true,
    damaged: false,
    ordinarySolution: 'Récupérer le badge de maintenance auprès du responsable de quart.',
  },
  {
    id: 'pilot-control-panel',
    spaceId: TIER_5_NEN_PILOT_SPACE,
    kind: 'device',
    label: 'Panneau intérieur',
    resistance: 20,
    powered: true,
  },
  {
    id: 'pilot-cargo-crate',
    spaceId: TIER_5_NEN_PILOT_SPACE,
    kind: 'object',
    label: 'Caisse de fret',
    resistance: 45,
    mass: 180,
    movable: true,
    fragile: false,
  },
  {
    id: 'pilot-injured-worker',
    spaceId: TIER_5_NEN_PILOT_SPACE,
    kind: 'person',
    label: 'Employé blessé',
    resistance: 0,
    rescued: false,
    ordinarySolution: 'Ouvrir avec le badge puis appeler les secours du Tier 5.',
  },
]

export function ensureNenPilotZone(state: TourSimulationV1): TourSimulationV1 {
  if (PILOT_TARGETS.every(({ id }) => state.nenEnvironment.targets[id])) return state
  return evolveTourSimulation(state, (draft) => {
    for (const target of PILOT_TARGETS)
      draft.nenEnvironment.targets[target.id] ??= structuredClone(target)
  })
}

export function targetsInNenSpace(state: TourSimulationV1, spaceId: string): TourNenTarget[] {
  return Object.values(state.nenEnvironment.targets).filter((target) => target.spaceId === spaceId)
}
