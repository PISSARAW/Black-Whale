import { parseReplay, serializeReplay } from './codec'
import type { ArenaReplay } from './types'
import { arenaReplayIsReadable } from './reading'
import { fullFightReading } from '../../fighting/readingLimit'
import { HOLD, sectorWalls } from '../../combat/sectorGeometry'
import { arenaPhysics, buildCombatTerrain } from '../terrain'

export const MAX_REPLAY_URL_BYTES = 100_000

export function replayShareUrl(replay: ArenaReplay, currentUrl: string): string {
  const url = new URL(currentUrl)
  url.searchParams.delete('objective')
  url.searchParams.delete('arcade')
  url.searchParams.delete('mission')
  url.searchParams.set('terrain', replay.setup.terrain.id)
  url.searchParams.set('doctrine', replay.doctrine)
  url.searchParams.set('difficulty', replay.difficulty)
  url.searchParams.set('format', replay.match.formatId)
  url.searchParams.set('opponent', replay.match.opponentId)
  if (replay.match.challengeId) url.searchParams.set('challenge', replay.match.challengeId)
  if (replay.match.missionId) url.searchParams.set('mission', replay.match.missionId)
  url.hash = `replay=${encodeReplay(replay)}`
  if (new TextEncoder().encode(url.href).length > MAX_REPLAY_URL_BYTES) {
    throw new Error('Arena replay URL exceeds 100 KB')
  }
  return url.href
}

export function replayFromUrl(value: string, reading = fullFightReading): ArenaReplay | null {
  const encoded = new URL(value).hash.match(/^#replay=([A-Za-z0-9_-]+)$/)?.[1]
  if (!encoded) return null
  try {
    const replay = decodeReplay(encoded)
    return arenaReplayIsReadable(replay, reading) ? replay : null
  } catch {
    return null
  }
}

function encodeReplay(replay: ArenaReplay): string {
  const compact = serializeReplay({
    ...replay,
    initialState: compactSector(replay.initialState),
    setup: { ...replay.setup, terrain: { id: replay.setup.terrain.id } },
  } as ArenaReplay)
  const bytes = new TextEncoder().encode(compact)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

function decodeReplay(encoded: string): ArenaReplay {
  const padded = encoded
    .replaceAll('-', '+')
    .replaceAll('_', '/')
    .padEnd(Math.ceil(encoded.length / 4) * 4, '=')
  const binary = atob(padded)
  const compact = JSON.parse(
    new TextDecoder().decode(Uint8Array.from(binary, (character) => character.charCodeAt(0))),
  ) as ArenaReplay
  const terrain = buildCombatTerrain(compact.setup.terrain.id)
  compact.setup.terrain = arenaPhysics(terrain)
  const initial = compact.initialState
  if (initial && terrain.pursuit) initial.terrain = compact.setup.terrain
  if (initial?.environment.sector && terrain.id === HOLD) {
    initial.environment.sector.cargo = terrain.walls.filter((w) =>
      w.structureId?.startsWith(HOLD + '-crate-'),
    )
    compact.initialState = sectorWalls({ ...initial, terrain: compact.setup.terrain })
  }
  return parseReplay(serializeReplay(compact))
}

// Cargo faces and boundary walls are already in the ship plan. Only send the changes.
function compactSector(state: ArenaReplay['initialState']) {
  if (state?.terrain.pursuit)
    return { ...state, terrain: { ...state.terrain, pursuit: undefined, walls: [] } }
  const sector = state?.environment.sector
  if (!state || !sector || state.terrain.id !== HOLD) return state
  return {
    ...state,
    terrain: { ...state.terrain, walls: [] },
    environment: { ...state.environment, sector: { ...sector, cargo: [] } },
  }
}
