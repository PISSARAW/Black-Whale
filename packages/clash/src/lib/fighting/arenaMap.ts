import { actualDocuments, touchesDocument } from './paperDocuments'
import { canReadDocument } from './paperSight'
import { paperTextureLive } from './paperSurface'
import type { PreparedEntity } from './preparationTypes'
import type { FightSide, FightState } from './types'

export interface ArenaMap {
  left: number
  right: number
  bottom: number
  top: number
}
declare module './paperDocumentTypes' {
  interface PaperDocument {
    arenaMap?: ArenaMap
  }
}

export function visibleArenaMap(state: FightState, entry: PreparedEntity): ArenaMap | undefined {
  const paper = entry.document
  if (!paper?.arenaMap) return undefined
  if (paper.textures?.some((layer) => paperTextureLive(state, entry, layer))) return undefined
  return paper.arenaMap
}

export function accessibleArenaMap(state: FightState, side: FightSide): PreparedEntity | undefined {
  return actualDocuments(state).find((entry) => canUseArenaMap(state, side, entry))
}

export function canUseArenaMap(state: FightState, side: FightSide, entry: PreparedEntity): boolean {
  return Boolean(
    visibleArenaMap(state, entry) &&
    canReadDocument(state, side, entry) &&
    touchesDocument(state, side, entry),
  )
}

export { scenarioArenaMap } from './scenarioEquipment'
