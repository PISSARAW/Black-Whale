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
    if (version !== 1 || !validCheckpoint(snapshot, contractId)) return null
    return snapshot
  } catch {
    return null
  }
}

function validCheckpoint(snapshot: HuntCheckpoint, contractId: string): boolean {
  const { contract, stage, game, id, seed } = snapshot
  return (
    contract.id === contractId &&
    !validateContract(contract).length &&
    Number.isInteger(stage) &&
    contract.terrainSequence[stage] === game.terrain &&
    typeof id === 'string' &&
    Boolean(id) &&
    Number.isInteger(seed) &&
    validState(game)
  )
}

function validState(game: HuntState): boolean {
  const { clock, advancedNen, hatsu, duel } = game
  return (
    Number.isFinite(clock) &&
    clock >= 0 &&
    validActorsAndResources(game) &&
    validEvents(game) &&
    Array.isArray(advancedNen?.wounds) &&
    Boolean(hatsu?.id) &&
    validDuel(duel)
  )
}

function validActorsAndResources({ player, hunter, ledger }: HuntState): boolean {
  return (
    validActors(player, hunter) &&
    validPool(ledger?.pool) &&
    validPool(hunter?.pool) &&
    Array.isArray(ledger?.placements)
  )
}

function validActors(player: HuntState['player'], hunter: HuntState['hunter']): boolean {
  return point(player?.position) && point(hunter?.position) && Boolean(hunter?.belief)
}

function validEvents({ log, traces, sealedExits }: HuntState): boolean {
  return Array.isArray(log) && Array.isArray(traces) && Array.isArray(sealedExits)
}

function validDuel(duel: HuntState['duel']): boolean {
  return duel === null || (validPool(duel?.player?.pool) && validPool(duel?.hunter?.pool))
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
