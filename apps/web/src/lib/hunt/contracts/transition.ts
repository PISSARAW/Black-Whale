import type { HuntTerrainId } from '../arena'
import { initialHatsu } from '../hatsu'
import type { HuntState } from '../state'
import type { HuntContractV3 } from './types'
import { forfeit } from '../aura'
import { withAuraSpend } from '../auraSpend'
import type { Ledger } from '../nen/placed'

export interface ContractStage {
  index: number
  terrain: HuntTerrainId
  final: boolean
}

export function stageOf(contract: HuntContractV3, index: number): ContractStage {
  const safeIndex = Math.max(0, Math.min(index, contract.terrainSequence.length - 1))
  return {
    index: safeIndex,
    terrain: contract.terrainSequence[safeIndex],
    final: safeIndex === contract.terrainSequence.length - 1,
  }
}

export function nextStage(contract: HuntContractV3, current: number): ContractStage | null {
  return current + 1 < contract.terrainSequence.length ? stageOf(contract, current + 1) : null
}

export function previousStage(contract: HuntContractV3, current: number): ContractStage | null {
  return current > 0 ? stageOf(contract, current - 1) : null
}

/** Carries decisions across a scene transition; positions come from the new stage. */
export function carryIntoStage(previous: HuntState, fresh: HuntState): HuntState {
  const ledger = leavePlacements(previous.ledger)
  const carried: HuntState = {
    ...fresh,
    hatsu: {
      ...initialHatsu(previous.hatsu.id),
      uses: previous.hatsu.uses,
    },
    advancedNen: previous.advancedNen,
    player: { ...fresh.player, nen: previous.player.nen },
    ledger,
    hunter: {
      ...fresh.hunter,
      pool: previous.hunter.pool,
      rng: previous.hunter.rng,
      neutralized: previous.hunter.neutralized,
    },
    clock: previous.clock,
    log: previous.log,
    nextId: previous.nextId,
    traces: previous.traces,
    social: previous.social,
    hatsuIntel: previous.hatsuIntel,
    misdirections: previous.misdirections,
    objectivesAcquired: previous.objectivesAcquired,
    observations: previous.observations,
    diversionAt: fresh.terrain === 'tubeppa' ? undefined : previous.diversionAt,
    auraSpent: previous.auraSpent,
  }
  return withAuraSpend(carried, previous.ledger.pool.committed - ledger.pool.committed, 0)
}

function leavePlacements(ledger: Ledger): Ledger {
  let pool = ledger.pool
  const placements = ledger.placements.map((placement) => {
    if (placement.state !== 'set') return placement
    pool = forfeit(pool, placement.cost)
    return { ...placement, state: 'abandoned' as const }
  })
  return { pool, placements }
}
