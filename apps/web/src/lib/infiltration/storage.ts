import { decodeSave, encodeSave, type InfiltrationSave } from './persistence'
import type { InfiltrationState } from './state'
import type { CampaignState } from './campaign'

const GAME_KEY = 'black-whale:infiltration:v4'
const LEGACY_GAME_KEYS = ['black-whale:infiltration:v3', 'black-whale:infiltration:v2']
const CAMPAIGN_KEY = 'black-whale:infiltration:campaign:v1'

/**
 * Local storage can be missing, full or forbidden (private windows, blocked
 * site data). None of that may stop a mission, so every access is guarded
 * and saving reports whether anything was kept.
 */
function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function loadCampaign(): CampaignState | null {
  try {
    const stored = JSON.parse(read(CAMPAIGN_KEY) ?? 'null')
    return stored?.version === 1 &&
      [
        stored.completed,
        stored.knownSpaces,
        stored.compromisedRoles,
        stored.procedures,
        stored.sources,
      ].every((items) => Array.isArray(items) && items.every((item) => typeof item === 'string'))
      ? (stored as CampaignState)
      : null
  } catch {
    return null
  }
}

export const saveCampaign = (campaign: CampaignState) =>
  write(CAMPAIGN_KEY, JSON.stringify(campaign))

/** The mission left in progress, if there is one worth resuming. */
export function loadGame(): InfiltrationSave | null {
  for (const key of [GAME_KEY, ...LEGACY_GAME_KEYS]) {
    const saved = decodeSave(read(key) ?? '')
    if (saved?.state.outcome === 'playing') return saved
  }
  return null
}

export const saveGame = (state: InfiltrationState, { heading = 0 }: { heading?: number } = {}) =>
  write(GAME_KEY, encodeSave(state, undefined, heading))

/** A finished mission must not come back on the next visit. */
export function clearGame(): void {
  write(GAME_KEY, null)
  for (const key of LEGACY_GAME_KEYS) write(key, null)
}
