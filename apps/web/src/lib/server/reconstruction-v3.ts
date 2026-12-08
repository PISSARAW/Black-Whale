import type { WorldState } from '@black-whale/canon-engine'
import { SimulationInputError, type SimulationActionInput } from '@black-whale/simulation-engine'
import type { BranchKnowledgeState } from '$lib/reconstruction/v3/knowledge'
import type { ReconstructionExecutorPorts } from '$lib/reconstruction/v3/executor'
import { simulationStore } from './simulations'
import { visibleSimulationActions } from './simulation-presentation'
import {
  canUseSimulationEntity,
  projectSimulationWorld,
  type SimulationVisibility,
} from './simulation-spoilers'

type StoredBranch = Awaited<ReturnType<typeof simulationStore.getBranchState>>
type Step = Awaited<ReturnType<typeof simulationStore.applyAction>>

interface ReconstructionSimulationStore {
  createBranch(input: {
    parentEventId: string
    mode: 'strict-canon' | 'rule-compatible'
  }): Promise<{ id: string }>
  getBranchState(branchId: string): Promise<StoredBranch>
  applyAction(branchId: string, input: SimulationActionInput): Promise<Step>
}

export function reconstructionExecutorPorts(
  store: ReconstructionSimulationStore = simulationStore,
  visibility: SimulationVisibility | null = null,
): ReconstructionExecutorPorts {
  const project = (state: WorldState) => projectSimulationWorld(state, visibility)
  const stateAt = async (id: string) => project((await store.getBranchState(id)).snapshot)
  const step = (id: string, input: SimulationActionInput) =>
    apply({ store, branchId: id, project, limited: visibility !== null }, input)
  return {
    async createBranch(forkEventId, mode) {
      const branch = await store.createBranch({ parentEventId: forkEventId, mode })
      return { id: branch.id, state: await stateAt(branch.id) }
    },
    async move(branchId, entityId, locationId) {
      if (visibility) {
        const state = await stateAt(branchId)
        if (
          !canUseSimulationEntity(state, visibility, entityId) ||
          !visibility.locationIds.has(locationId)
        )
          throw new SimulationInputError('Unknown or hidden movement target.')
      }
      return step(branchId, {
        actionType: 'MOVE_ENTITY',
        payload: { entityId, locationId },
      })
    },
    async activateHatsu(branchId, input) {
      if (visibility) {
        const state = await stateAt(branchId)
        const available = await visibleSimulationActions(
          state,
          { ...input, targetId: input.targetIds[0] ?? null },
          visibility,
        )
        if (
          !input.targetIds.every((id) => canUseSimulationEntity(state, visibility, id)) ||
          !available.some(({ id }) => id === input.actionId)
        )
          throw new SimulationInputError('Unknown or hidden ability action.')
      }
      return step(branchId, {
        actionType: 'ACTIVATE_ABILITY',
        payload: {
          abilityId: input.abilityId,
          actorId: input.actorId,
          interaction: input.actionId,
          actionId: input.actionId,
          targets: [...input.targetIds],
          parameters: input.parameters,
        },
      })
    },
    causalContext(state, knowledge, occurredEventIds) {
      const world = state as WorldState
      return {
        locations: Object.fromEntries(
          Object.entries(world.presences).map(([id, presence]) => [
            id,
            presence.locationId ?? null,
          ]),
        ),
        factsByObserver: factsByObserver(knowledge),
        abilitiesByOwner: world.abilitiesByOwner,
        occurredEventIds,
      }
    },
  }
}

async function apply(
  options: {
    store: ReconstructionSimulationStore
    branchId: string
    project: (state: WorldState) => WorldState
    limited: boolean
  },
  input: SimulationActionInput,
) {
  const result = await options.store
    .applyAction(options.branchId, input)
    .catch((error: unknown) => {
      if (options.limited) throw new SimulationInputError('Scenario action failed.')
      throw error
    })
  return {
    state: options.project(result.snapshot),
    eventIds: result.appliedEvents.map((event) => event.id),
  }
}

function factsByObserver(knowledge: BranchKnowledgeState): Record<string, readonly string[]> {
  return Object.fromEntries(
    Object.entries(knowledge.byObserver).map(([observerId, records]) => [
      observerId,
      Object.values(records)
        .filter((record) => record.state === 'KNOWN' || record.state === 'BELIEVED')
        .map((record) => record.factId),
    ]),
  )
}
