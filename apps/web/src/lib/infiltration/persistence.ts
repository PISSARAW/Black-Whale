import type { InfiltrationState } from './state'
import { emptyMemory } from './actors/memory'
import { securityPolicy } from './security'
import { emptyFactionKnowledge } from './factions'
import { NO_CAMPAIGN_PRESSURE } from './campaign'
import { MISSIONS } from './missions/definitions'
import { restoreMissionLayout } from './missions/migrate'

export const INFILTRATION_SAVE_VERSION = 4
export interface InfiltrationSave {
  version: 4
  savedAt: string
  heading: number
  state: InfiltrationState
}

export function encodeSave(
  state: InfiltrationState,
  savedAt = new Date().toISOString(),
  heading = 0,
): string {
  return JSON.stringify({
    version: INFILTRATION_SAVE_VERSION,
    savedAt,
    heading,
    state,
  } satisfies InfiltrationSave)
}

export function decodeSave(raw: string): InfiltrationSave | null {
  try {
    const value = JSON.parse(raw) as {
      version?: number
      savedAt?: string
      heading?: number
      state?: InfiltrationState
    }
    const state = supportedState(value)
    if (!state) return null
    migrateMission(state, value.version)
    migrateHatsu(state)
    migrateFactions(state)
    return {
      version: 4,
      savedAt: value.savedAt ?? new Date(0).toISOString(),
      heading:
        typeof value.heading === 'number' && Number.isFinite(value.heading) ? value.heading : 0,
      state: value.version === INFILTRATION_SAVE_VERSION ? state : restoreMissionLayout(state),
    }
  } catch {
    return null
  }
}

function supportedState(value: { version?: number; state?: InfiltrationState }) {
  if (
    ![2, 3, 4].includes(value.version ?? 0) ||
    !value.state?.mission ||
    !Object.hasOwn(MISSIONS, value.state.mission.id) ||
    !Array.isArray(value.state.objectives)
  )
    return null
  const state = value.state
  if (
    !MISSIONS[state.mission.id].variants.some((variant) => variant.id === state.mission.variantId)
  )
    return null

  return state
}
function migrateMission(state: InfiltrationState, version?: number) {
  if (version === 2) {
    state.memories = { steward: emptyMemory(), guard: emptyMemory(), nenGuard: emptyMemory() }
    state.cover = {
      role: 'maintenance',
      superior: 'deck-operations',
      assignment: 'legacy-operation',
      allowedSpaces: [state.extractionSpaceId],
      evidence: ['work-order'],
      obligations: [],
    }
    state.security = securityPolicy(state.alertLevel, state.extractionSpaceId)
    state.journal = []
  }
  // Saves written before walks left the journal carry one entry per frame.
  state.journal = (state.journal ?? []).filter((event) => event.type !== 'WALKED')
  state.visitedSpaceIds ??= state.player.spaceId ? [state.player.spaceId] : []
  state.campaignPressure ??= NO_CAMPAIGN_PRESSURE
  // Older runs used VERIFY for this objective, but retain any trust already earned.
  if (state.mission.id === 'impossible-witness') {
    state.objectives = state.objectives.map((objective) =>
      objective.id === 'gain-trust' ? { ...objective, kind: 'trust' } : objective,
    )
  }
}
function migrateHatsu(state: InfiltrationState) {
  state.hatsu.scout ??= null
  state.hatsu.forgerySurface ??= 'work-order'
  state.hatsu.disguiseIdentity ??= 'maintenance'
  state.hatsu.effect ??= null
  state.hatsu.targetWitnessId ??= null
  state.hatsu.targetSpaceId ??= null
}
function migrateFactions(state: InfiltrationState) {
  state.factionKnowledge ??= emptyFactionKnowledge()
  state.witnesses = state.witnesses.map((witness) => ({
    ...witness,
    faction:
      witness.faction ??
      (witness.id === 'steward'
        ? 'royal-staff'
        : witness.id === 'guard'
          ? 'security'
          : 'hunter-association'),
  }))
}
