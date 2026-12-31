import { HATSU_SOURCES } from './traits'
import { advanceMelodyMusic } from '../melodyChannel'
import { unchangedTrigger, unchangedImpact, type FighterHatsu } from './contract'

export const melodyHatsu: FighterHatsu = {
  id: 'melody',
  sourceFor: HATSU_SOURCES.melody,
  onTrigger: unchangedTrigger,
  onImpact: unchangedImpact,
  onFrame: (state) => advanceMelodyMusic(state),
}
