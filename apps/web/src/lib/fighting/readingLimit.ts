import { KAMEO_IDS, isKameoId, kameoDefinition } from '@black-whale/clash/kameos/catalogue'
import type { FightState, FighterId } from '@black-whale/clash/types'
import type { FightEnvironment } from '@black-whale/clash/fightEnvironment'
import type { PvpSetup } from './pvp/types'

export type ReadableFighters = readonly FighterId[] | null
export interface FightReadingLimit {
  chapter: number | null
  fighters: ReadableFighters
  hatsus?: readonly string[] | null
}

export const fullFightReading: FightReadingLimit = { chapter: null, fighters: null }

export function admitsFighters(ids: ReadableFighters, fighters: readonly FighterId[]) {
  return ids === null || fighters.every((id) => ids.includes(id))
}

export function admitsKameo(chapter: number | null, id: string) {
  return (
    isKameoId(id) && (chapter === null || Number(kameoDefinition(id).chapterId.slice(3)) <= chapter)
  )
}

export function readableKameos(chapter: number | null) {
  return KAMEO_IDS.filter((id) => admitsKameo(chapter, id))
}

export function admitsFightSetup(limit: FightReadingLimit, setup: PvpSetup) {
  return (
    admitsFighters(limit.fighters, [setup.player, setup.opponent]) &&
    admitsFightFormat(limit.chapter, setup.formatId) &&
    admitsEnvironment(limit, setup.environment) &&
    Object.values(setup.kameos ?? {}).every((id) => admitsKameo(limit.chapter, id))
  )
}

export function admitsEnvironment(limit: FightReadingLimit, environment: FightEnvironment) {
  if (limit.chapter === null) return true
  if (environment.halkenburgRosterVariant && limit.fighters !== null) return false
  if (environment.deathMatch && limit.chapter < 357) return false
  if (environment.morenaPresent && limit.chapter < 375) return false
  return true
}

export function admitsFightFormat(chapter: number | null, format: string) {
  return chapter === null || format !== 'heavens-death-match' || chapter >= 357
}

export function admitsFightState(limit: FightReadingLimit, state: FightState) {
  return (
    admitsFighters(limit.fighters, [state.player.id, state.opponent.id]) &&
    admitsFightFormat(limit.chapter, state.formatId) &&
    admitsEnvironment(limit, state.environment) &&
    Object.values(state.kameos ?? {}).every(({ fighter }) => admitsKameo(limit.chapter, fighter.id))
  )
}
