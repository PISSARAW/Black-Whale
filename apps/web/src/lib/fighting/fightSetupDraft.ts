import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import {
  PICKABLE_FIGHT_FORMATS,
  DEFAULT_FIGHT_FORMAT,
  type FightFormatId,
} from '@black-whale/clash/formats'
import { FIGHT_STAGES } from '@black-whale/clash/stages'
import { createFightEnvironment, type FightEnvironment } from '@black-whale/clash/fightEnvironment'
import type { FighterId, FightMode } from '@black-whale/clash/types'
import type { KameoPicks } from '@black-whale/clash/kameos/state'
import { parseKameoPicks, kameoSetupField } from '@black-whale/clash/kameos/pvp'

/** Rayxie uses local-versus simulation so only recorded inputs drive the opponent. */
export type FightSelectionMode = FightMode | 'versus-rayxie'

export interface FightSetupDraft {
  player: FighterId
  opponent: FighterId
  environment: FightEnvironment
  format: FightFormatId
  mode: FightSelectionMode
  kameos?: KameoPicks
}
const KEY = 'black-whale:clash:setup:v1'

export function defaultFightSetup(): FightSetupDraft {
  return {
    player: 'kurapika',
    opponent: 'hisoka',
    environment: createFightEnvironment({ stageId: 'heavens-arena', arenaInteractions: true }),
    format: DEFAULT_FIGHT_FORMAT,
    mode: 'versus-ai',
  }
}

function restoreDraft(value: Record<string, unknown>): FightSetupDraft {
  const fallback = defaultFightSetup()
  const player = FIGHTING_ROSTER.find((entry) => entry.id === value.player)?.id ?? fallback.player
  const opponent =
    FIGHTING_ROSTER.find((entry) => entry.id === value.opponent)?.id ?? fallback.opponent
  const format =
    PICKABLE_FIGHT_FORMATS.find((entry) => entry.id === value.format)?.id ?? fallback.format
  const mode =
    (['versus-ai', 'versus-local', 'training', 'versus-rayxie'] as const).find(
      (entry) => entry === value.mode,
    ) ?? fallback.mode
  return {
    player,
    opponent,
    format,
    mode,
    environment: restoreEnvironment(value),
    ...kameoSetupField(parseKameoPicks(value.kameos) ?? {}),
  }
}

export function readFightSetup(): FightSetupDraft {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY) ?? '{}')
    return restoreDraft(value ?? {})
  } catch {
    return defaultFightSetup()
  }
}

export function saveFightSetup(draft: FightSetupDraft): void {
  try {
    sessionStorage.setItem(
      KEY,
      JSON.stringify({
        player: draft.player,
        opponent: draft.opponent,
        format: draft.format,
        mode: draft.mode,
        stageId: draft.environment.stageId,
        arenaInteractions: draft.environment.arenaInteractions,
        ...kameoSetupField(draft.kameos ?? {}),
      }),
    )
  } catch {
    /* A match also works when browser storage is unavailable. */
  }
}

function restoreEnvironment(value: Record<string, unknown>): FightEnvironment {
  const stageId =
    FIGHT_STAGES.find((entry) => entry.id === value.stageId)?.id ??
    defaultFightSetup().environment.stageId
  const arenaInteractions =
    typeof value.arenaInteractions === 'boolean' ? value.arenaInteractions : true
  return createFightEnvironment({ stageId, arenaInteractions })
}
