import type { PrismaClient } from '@black-whale/database'
import {
  projectMapScene,
  type EntityRef,
  type ProposedWorldEvent,
  type WorldBranch,
  type WorldEvent,
  type WorldState,
} from '@black-whale/canon-engine'
import { SimulationEngine, type SimulationStepResult } from './engine.js'
import {
  boundedId,
  SimulationInputError,
  type CreateSimulationInput,
  type SimulationActionInput,
} from './input.js'

export {
  parseCreateSimulationInput,
  parseSimulationActionInput,
  SIMULATION_ACTION_TYPES,
  SIMULATION_MODES,
  SimulationInputError,
  type CreateSimulationInput,
  type SimulationActionInput,
  type SimulationActionType,
} from './input.js'

export class SimulationNotFoundError extends Error {}

/** The result of a Nen activation, as the store needs to consume it. */
export interface AbilityExecutionResult {
  allowed: boolean
  reason?: string
  events?: ProposedWorldEvent[]
}

/** Request shape handed to the ability executor for an ACTIVATE_ABILITY action. */
export interface AbilityExecutionRequest {
  actorId: string
  interaction: string
  targets: string[]
  eventId: string
  actionId?: string
  parameters?: Record<string, unknown>
}

/**
 * Ports the store needs beyond persistence. Injecting them keeps this package
 * independent of the timeline and Nen engines, and makes the branch lifecycle
 * testable with stubs.
 */
export interface SimulationStorePorts {
  /** Reconstruct the canonical kernel state at the fork event. */
  loadKernelState(eventId: string): Promise<WorldState>
  /** Run an ability against a branch state and return the events it proposes. */
  executeAbility(
    abilityId: string,
    request: AbilityExecutionRequest,
    state: WorldState,
  ): Promise<AbilityExecutionResult>
}

/**
 * Branches are throwaway visitor artefacts: anything older than the TTL is
 * deleted (rows and snapshots cascade), which keeps the database from growing
 * without bound under anonymous traffic. The rate limit bounds throughput,
 * not the total.
 */
const BRANCH_TTL_MS = 24 * 60 * 60 * 1000

/**
 * Resident branches each hold a full world state in memory for nothing — a
 * dropped branch is rehydrated from its latest projection on demand. The cap
 * keeps process memory bounded; only simulation branches are evicted.
 */
const MAX_RESIDENT_BRANCHES = 24

/** The effect an event acts upon, when it acts upon one. */
function touchedEffectId(event: WorldEvent): string | undefined {
  switch (event.type) {
    case 'EFFECT_CREATED':
      return event.payload.effect.id
    case 'EFFECT_ENDED':
    case 'EFFECT_STATE_CHANGED':
    case 'EFFECT_ATTRIBUTE_CHANGED':
      return event.payload.effectId
    default:
      return undefined
  }
}

/**
 * Persists simulation branches: the in-memory `SimulationEngine` owns the rules,
 * this owns the rows. A branch that is not resident in memory is rehydrated from
 * its most recent world-state projection.
 */
export class SimulationStore {
  private readonly engine = new SimulationEngine()
  private readonly applying = new Set<string>()

  constructor(
    private readonly prisma: Pick<PrismaClient, 'worldBranch' | '$transaction'>,
    private readonly ports: SimulationStorePorts,
  ) {}

  async createBranch(input: CreateSimulationInput) {
    await this.purgeExpiredBranches()
    const baseState = await this.ports.loadKernelState(input.parentEventId)
    const branch = this.engine.createBranch(
      {
        id: globalThis.crypto.randomUUID(),
        parentEventId: input.parentEventId,
        mode: input.mode,
        ownerId: input.ownerId,
      },
      baseState,
    )

    this.applying.add(branch.id)
    try {
      await this.persistBranch(branch)
      return branch
    } catch (error) {
      this.engine.dropBranch(branch.id)
      throw error
    } finally {
      this.releaseBranch(branch.id)
    }
  }

  private async persistBranch(branch: WorldBranch) {
    await this.prisma.$transaction(async (transaction) => {
      await transaction.worldBranch.upsert({
        where: { id: 'canon' },
        update: {},
        create: {
          id: 'canon',
          name: 'Canonical timeline',
          kind: 'CANON',
          rulePolicy: 'STRICT_CANON',
          forkEventId: branch.forkCursor.eventId,
        },
      })
      await transaction.worldBranch.create({
        data: {
          id: branch.id,
          name: branch.name,
          kind: branch.kind,
          rulePolicy: branch.rulePolicy,
          parentBranchId: 'canon',
          forkEventId: branch.forkCursor.eventId,
          ownerId: branch.ownerId,
          createdAt: new Date(branch.createdAt),
        },
      })
      await transaction.worldProjectionSnapshot.create({
        data: {
          branchId: branch.id,
          projectionKind: 'WORLD_STATE',
          cursorOrdinal: 0,
          payload: this.engine.getBranchState(branch.id) as unknown as object,
        },
      })
    })
  }

  async getBranchState(branchId: string) {
    if (this.engine.listBranches().some(({ id }) => id === branchId)) {
      return this.readBranch(branchId)
    }
    return this.restoreBranch(branchId)
  }

  private readBranch(branchId: string) {
    return {
      branch: this.engine.getBranch(branchId),
      snapshot: this.engine.getBranchState(branchId),
    }
  }

  async getMapScene(branchId: string, assetKey: string) {
    return projectMapScene(await this.getState(branchId), { assetKey })
  }

  async applyAction(branchId: string, input: SimulationActionInput): Promise<SimulationStepResult> {
    if (this.applying.has(branchId))
      throw new SimulationInputError('A simulation step is in progress.')
    this.applying.add(branchId)
    try {
      return await this.applyStep(branchId, input)
    } finally {
      this.releaseBranch(branchId)
    }
  }

  private async applyStep(branchId: string, input: SimulationActionInput) {
    const state = await this.getState(branchId)
    const expected = input.payload['expectedOrdinal']
    if (expected !== undefined && expected !== state.cursor.ordinal)
      throw new SimulationInputError('Refresh the simulation.')
    const events =
      input.actionType === 'ACTIVATE_ABILITY'
        ? await this.activateAbility(state, input.payload)
        : this.moveEntity(state, input.payload)

    const result = this.engine.applyEvents(branchId, events)
    if (!result.appliedEvents.length) return result
    try {
      await this.persistStep(branchId, result.appliedEvents, result.snapshot)
    } catch (error) {
      // Rehydrate from the last committed projection after a failed transaction.
      this.engine.dropBranch(branchId)
      throw error
    }
    return result
  }

  private async activateAbility(
    state: WorldState,
    payload: Record<string, unknown>,
  ): Promise<ProposedWorldEvent[]> {
    const targets = payload['targets']
    const parameters = payload['parameters']
    const result = await this.ports.executeAbility(
      boundedId(payload['abilityId'], 'abilityId'),
      {
        actorId: boundedId(payload['actorId'], 'actorId'),
        interaction: boundedId(payload['interaction'], 'interaction'),
        actionId: typeof payload['actionId'] === 'string' ? payload['actionId'] : undefined,
        targets: Array.isArray(targets) ? targets.map(String) : [],
        eventId: state.cursor.eventId,
        parameters:
          typeof parameters === 'object' && parameters !== null && !Array.isArray(parameters)
            ? (parameters as Record<string, unknown>)
            : undefined,
      },
      state,
    )
    if (!result.allowed)
      throw new SimulationInputError(result.reason ?? 'Ability activation rejected')
    return result.events ?? []
  }

  private moveEntity(state: WorldState, payload: Record<string, unknown>): ProposedWorldEvent[] {
    const entityId = boundedId(payload['entityId'], 'entityId')
    const entity = state.entities[entityId]
    if (!entity) throw new SimulationInputError(`Unknown entity ${entityId}`)
    return [
      {
        type: 'ENTITY_MOVED',
        payload: {
          presence: {
            entity: { id: entity.id, kind: entity.kind } satisfies EntityRef,
            locationId: boundedId(payload['locationId'], 'locationId'),
            precision: 'EXACT_ROOM',
            certainty: 'CONFIRMED',
          },
        },
      },
    ]
  }

  private async getState(branchId: string): Promise<WorldState> {
    return (await this.getBranchState(branchId)).snapshot
  }

  /**
   * Deletes simulation branches past the TTL, rows and snapshots together
   * (both cascade from the branch row). The canon branch is never touched.
   */
  private async purgeExpiredBranches(): Promise<void> {
    const cutoff = { createdAt: { lt: new Date(Date.now() - BRANCH_TTL_MS) } }
    const expired = await this.prisma.worldBranch.findMany({
      where: { kind: 'SIMULATION', ...cutoff },
      select: { id: true },
    })
    if (!expired.length) return
    await this.prisma.worldBranch.deleteMany({ where: { kind: 'SIMULATION', ...cutoff } })
    for (const branch of expired) this.engine.dropBranch(branch.id)
  }

  private releaseBranch(branchId: string) {
    this.applying.delete(branchId)
    this.evictResidentBranches(branchId)
  }

  /** Count every simulation, but never evict a pending write or the requested branch. */
  private evictResidentBranches(exceptId: string): void {
    const residents = this.engine.listBranches().filter(({ kind }) => kind === 'SIMULATION')
    const excess = residents.length - MAX_RESIDENT_BRANCHES
    if (excess <= 0) return
    const oldest = residents
      .filter(({ id }) => id !== exceptId && !this.applying.has(id))
      .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
      .slice(0, excess)
    for (const { id } of oldest) this.engine.dropBranch(id)
  }

  private async restoreBranch(branchId: string) {
    const stored = await this.prisma.worldBranch.findUnique({
      where: { id: branchId },
      include: {
        projections: {
          where: { projectionKind: 'WORLD_STATE' },
          orderBy: { cursorOrdinal: 'desc' },
          take: 1,
        },
      },
    })
    const projection = stored?.projections[0]
    if (!stored || !projection)
      throw new SimulationNotFoundError(`Simulation branch ${branchId} not found`)

    const snapshot = projection.payload as unknown as WorldState
    this.engine.restoreBranch(
      {
        id: stored.id,
        name: stored.name,
        kind: stored.kind,
        parentBranchId: stored.parentBranchId ?? undefined,
        forkCursor: snapshot.cursor,
        rulePolicy: stored.rulePolicy,
        ownerId: stored.ownerId ?? undefined,
        createdAt: stored.createdAt.toISOString(),
      },
      snapshot,
    )
    this.evictResidentBranches(branchId)
    // Take the copy before another concurrent read can evict this branch.
    return this.readBranch(branchId)
  }

  private async persistStep(
    branchId: string,
    events: WorldEvent[],
    snapshot: WorldState,
  ): Promise<void> {
    await this.prisma.$transaction(async (transaction) => {
      for (const event of events) {
        await transaction.worldEventRecord.create({
          data: {
            id: event.id,
            branchId,
            ordinal: event.cursor.ordinal,
            type: event.type,
            schemaVersion: event.schemaVersion,
            chapterNumber: event.cursor.chapterNumber,
            localSequence: event.cursor.localSequence,
            sourceIds: event.sourceIds ?? [],
            revealedAtChapter: event.revealedAtChapter,
            payload: event.payload as unknown as object,
          },
        })
        const effectId = touchedEffectId(event)
        // Read the effect back from the snapshot rather than from the event: a
        // state or attribute change carries a delta, and the post-mortem
        // invariant may have ended effects no event mentions.
        const effect = effectId ? snapshot.effects[effectId] : undefined
        if (effect) {
          const row = {
            branchId,
            abilityId: effect.abilityId,
            kind: effect.kind,
            sourceEntityId: effect.source.id,
            targetEntityIds: effect.targets.map((target) => target.id),
            state: effect.state,
            startedOrdinal: effect.startedAt.ordinal,
            endedOrdinal: effect.endedAt?.ordinal,
            attributes: effect.attributes as unknown as object,
            anchors: effect.anchors as unknown as object,
          }
          await transaction.worldEffectRecord.upsert({
            where: { id: effect.id },
            create: { id: effect.id, ...row },
            update: row,
          })
        }
      }
      await transaction.worldProjectionSnapshot.create({
        data: {
          branchId,
          projectionKind: 'WORLD_STATE',
          cursorOrdinal: snapshot.cursor.ordinal,
          payload: snapshot as unknown as object,
        },
      })
    })
  }
}
