import { benjaminMoveAvailable } from '../benjaminBaton'
import { chrolloSourceFor } from '../chrolloBook'
import { COMBO_MASTER_MOVE } from '../comboMasterTypes'
import { painPackerAction } from '../feitanPain'
import { melodyMusicIntent } from '../melodyRules'
import { CATS_NAME, COOKIE_TREATMENT } from '../outsideDuelAbility'
import type { FighterId } from '../types'
import { beyondHatsu } from './beyond'
import { cluckHatsu } from './cluck'
import { martialOnlyHatsu, type FighterHatsu } from './contract'
import { sayirdHatsu } from './sayird'
import { thetaHatsu } from './theta'

type SourceRule = NonNullable<FighterHatsu['sourceFor']>
type HatsuTraits = Pick<FighterHatsu, 'sourceFor' | 'martialOnly' | 'stealableOutsideDuel'>

/** Availability and theft must not load or run the simulation hooks for every fighter. */
export const HATSU_SOURCES: Partial<Record<FighterId, SourceRule>> = {
  benjamin: (fighter, moveId) => {
    if (fighter.id !== 'benjamin') return null
    return benjaminMoveAvailable(fighter, moveId) ? 'benjamin' : null
  },
  chrollo: chrolloSourceFor,
  feitan: (fighter, moveId) => (painPackerAction(fighter, moveId) ? 'feitan' : null),
  furykov: (_fighter, moveId) => (!moveId || moveId === COMBO_MASTER_MOVE ? 'furykov' : null),
  hanzo: (_fighter, moveId) => (!moveId || moveId === 'hanzo:neutralSpecial' ? 'hanzo' : null),
  melody: (fighter, moveId) => (melodyMusicIntent(fighter, 'special', moveId) ? 'melody' : null),
}

export const MARTIAL_HATSU = {
  beyond: beyondHatsu,
  biscuit: { ...martialOnlyHatsu('biscuit'), stealableOutsideDuel: COOKIE_TREATMENT },
  camilla: { ...martialOnlyHatsu('camilla'), stealableOutsideDuel: CATS_NAME },
  cluck: cluckHatsu,
  sayird: sayirdHatsu,
  theta: thetaHatsu,
} satisfies Partial<Record<FighterId, FighterHatsu>>

const martial: Partial<Record<FighterId, FighterHatsu>> = MARTIAL_HATSU

export function hatsuTraits(id: FighterId): HatsuTraits {
  return martial[id] ?? { sourceFor: HATSU_SOURCES[id] }
}
