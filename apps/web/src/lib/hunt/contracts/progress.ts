import type { HuntOutcome } from '../outcome'
import { countOf, type TelemetryEvent } from '../telemetry'
import type { HuntTerrainId } from '../arena'
import type { ContractObjective, HuntContractV3 } from './types'

export interface ContractStanding {
  terrain: HuntTerrainId
  spaceId: string | null
  clock: number
  outcome: HuntOutcome
  hunterAura: number
  log: readonly TelemetryEvent[]
  misdirections?: number
  acquired?: readonly number[]
  stage?: number
  observations?: readonly number[]
}

export interface ObjectiveProgress {
  objective: ContractObjective
  complete: boolean
  current: number
  target: number
}

export interface ContractProgress {
  objectives: ObjectiveProgress[]
  complete: boolean
  failed: boolean
}

export function contractProgress(
  contract: HuntContractV3,
  standing: ContractStanding,
): ContractProgress {
  const objectives = contract.objectives.map((objective, index) => {
    const progress = progressOf(objective, standing, index)
    return standing.acquired?.includes(index)
      ? { ...progress, complete: true, current: progress.target }
      : progress
  })
  const terminalLoss = standing.outcome === 'caught' || standing.outcome === 'timeUp'
  return {
    objectives,
    complete: objectives.every((objective) => objective.complete),
    failed: terminalLoss && objectives.some((objective) => !objective.complete),
  }
}

function progressOf(
  objective: ContractObjective,
  standing: ContractStanding,
  index: number,
): ObjectiveProgress {
  switch (objective.kind) {
    case 'reach':
      return reachProgress(objective, standing, index)
    case 'survive': {
      const current = Math.min(objective.seconds, standing.clock)
      return {
        objective,
        complete: current + 1e-8 >= objective.seconds,
        current,
        target: objective.seconds,
      }
    }
    case 'misdirect': {
      const current = standing.misdirections ?? countOf(standing.log, 'lostTheTrail')
      return {
        objective,
        complete: current >= objective.falseTrails,
        current,
        target: objective.falseTrails,
      }
    }
    case 'exhaust-hunter': {
      const complete = standing.hunterAura <= 0
      return { objective, complete, current: complete ? 1 : 0, target: 1 }
    }
  }
}

function reachProgress(
  objective: Extract<ContractObjective, { kind: 'reach' }>,
  standing: ContractStanding,
  index: number,
): ObjectiveProgress {
  if (objective.holdSeconds !== undefined) {
    const current = Math.min(objective.holdSeconds, standing.observations?.[index] ?? 0)
    return {
      objective,
      complete: current + 1e-8 >= objective.holdSeconds,
      current,
      target: objective.holdSeconds,
    }
  }
  const terrainReached =
    standing.terrain === objective.terrain &&
    (objective.stage === undefined || objective.stage === standing.stage)
  const roomReached = !objective.spaceId || standing.spaceId === objective.spaceId
  const complete = terrainReached && roomReached
  return {
    objective,
    complete,
    current: complete ? 1 : 0,
    target: 1,
  }
}
