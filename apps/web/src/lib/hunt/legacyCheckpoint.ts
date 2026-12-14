import { consumeArenaHandoffResult } from '../arena/bridge'
import { consumeHuntArenaCheckpoint } from './arenaBridge'
import { resolveArenaDuel } from './arenaOutcome'
import type { HuntCheckpoint } from './checkpoint'
import type { HuntContractV3 } from './contracts/types'
import type { HuntReplayV3 } from './replay'
import { contractIsComplete, completeContract } from './session'

interface LegacyContext {
  selectedContract: string
  contractStage: number
  runSeed: number
  replay: HuntReplayV3 | null
  customContract: HuntContractV3 | null
}

/** Read the handoff created by older builds and preserve its last playable contact. */
export function readLegacyCheckpoint(
  storage: Storage,
  contract: HuntContractV3,
): HuntCheckpoint | null {
  try {
    const checkpoint = consumeHuntArenaCheckpoint<LegacyContext>(storage)
    if (!checkpoint) return null
    const { context, state, handoffId } = checkpoint
    const stage = context.contractStage
    const terrain = contract.terrainSequence[stage]
    if (terrain !== state.terrain || !matchesContract(contract.id, context.selectedContract))
      return null
    const result = consumeArenaHandoffResult(storage)
    let game =
      result?.handoffId === handoffId
        ? resolveArenaDuel(state, result, contract.durationSeconds)
        : state
    if (game.outcome === 'eliminated') {
      game =
        contractIsComplete(contract, terrain, game) && stage === contract.terrainSequence.length - 1
          ? completeContract(game)
          : { ...game, outcome: 'playing', hunter: { ...game.hunter, neutralized: true } }
    }
    return { id: handoffId, contract, stage, game, seed: context.runSeed, replay: context.replay }
  } catch {
    return null
  }
}

function matchesContract(id: string, selected: string): boolean {
  return id === selected || id.startsWith('shared-' + selected + '-')
}
