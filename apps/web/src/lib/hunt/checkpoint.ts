import type { CampaignStorage } from './campaign'
import type { HuntContractV3 } from './contracts/types'
import { validateContract } from './contracts/validate'
import type { HuntReplayV3 } from './replay'
import type { HuntState } from './state'

const KEY = 'black-whale:hunt-checkpoint'

export interface HuntCheckpoint {
  id: string
  contract: HuntContractV3
  stage: number
  seed: number
  game: HuntState
  replay: HuntReplayV3 | null
}

export function readCheckpoint(
  storage: CampaignStorage,
  contractId: string,
): HuntCheckpoint | null {
  try {
    const raw = storage.getItem(KEY)
    if (!raw) return null
    const { version, snapshot } = JSON.parse(raw) as { version: number; snapshot: HuntCheckpoint }
    if (
      version !== 1 ||
      snapshot.contract.id !== contractId ||
      validateContract(snapshot.contract).length
    )
      return null
    if (
      !Number.isInteger(snapshot.stage) ||
      snapshot.contract.terrainSequence[snapshot.stage] !== snapshot.game.terrain
    )
      return null
    if (
      typeof snapshot.id !== 'string' ||
      !snapshot.id ||
      !Number.isInteger(snapshot.seed) ||
      !validState(snapshot.game)
    )
      return null
    return snapshot
  } catch {
    return null
  }
}

function validState(game: HuntState): boolean {
  const { player, hunter, ledger, advancedNen, hatsu, duel } = game
  const clockValid = Number.isFinite(game.clock) && game.clock >= 0
  const actorsValid = point(player?.position) && point(hunter?.position) && !!hunter?.belief
  const resourcesValid =
    validPool(ledger?.pool) && validPool(hunter?.pool) && Array.isArray(ledger?.placements)
  const eventsValid =
    Array.isArray(game.log) && Array.isArray(game.traces) && Array.isArray(game.sealedExits)
  const techniquesValid = Array.isArray(advancedNen?.wounds) && !!hatsu?.id
  const duelValid =
    duel === null || (validPool(duel?.player?.pool) && validPool(duel?.hunter?.pool))
  return clockValid && actorsValid && resourcesValid && eventsValid && techniquesValid && duelValid
}

function point(value: unknown): boolean {
  return Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)
}

function validPool(pool: HuntState['ledger']['pool'] | undefined): boolean {
  return !!pool && Number.isFinite(pool.available) && Number.isFinite(pool.committed)
}

export function saveCheckpoint(storage: CampaignStorage, snapshot: HuntCheckpoint): void {
  try {
    storage.setItem(KEY, JSON.stringify({ version: 1, snapshot }))
  } catch {
    // The session remains playable when browser storage is full or disabled.
  }
}

export function clearCheckpoint(storage: CampaignStorage): void {
  try {
    storage.removeItem(KEY)
  } catch {
    // Storage is optional.
  }
}
