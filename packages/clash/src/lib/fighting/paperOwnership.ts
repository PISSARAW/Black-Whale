import { historicalPartExists } from './historicalCopyLifetime'
import type { PaperBodyRef } from './paperDocumentTypes'
import type { PreparedEntity } from './preparationTypes'
import type { FightSide, FightState } from './types'

export function paperBodyRef(state: FightState, side: FightSide): PaperBodyRef {
  return { owner: side, member: state.teamMatch?.seats[side].active ?? 0 }
}

export function samePaperBody(a: PaperBodyRef, b: PaperBodyRef): boolean {
  return a.owner === b.owner && a.member === b.member
}

export function actualDocuments(state: FightState): PreparedEntity[] {
  return (state.battlefield?.entities ?? []).filter((entry) => documentExists(state, entry))
}

export function documentExists(state: FightState, entry: PreparedEntity): boolean {
  return Boolean(
    entry.document &&
    entry.present &&
    entry.health > 0 &&
    historicalPartExists(state, entry.document.sheetCopyId),
  )
}

export function heldDocuments(state: FightState, side: FightSide): PreparedEntity[] {
  const body = paperBodyRef(state, side)
  return actualDocuments(state).filter(
    (entry) => entry.document?.holder && samePaperBody(entry.document.holder, body),
  )
}
