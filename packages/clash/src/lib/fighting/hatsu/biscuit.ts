import { MARTIAL_HATSU } from './traits'
import type { FighterHatsu } from './contract'
import { advanceCookie } from '../cookie'

/** The native body is martial; Cookie is a separate stealable support Hatsu. */
export const biscuitHatsu: FighterHatsu = {
  ...MARTIAL_HATSU.biscuit,
  onFrame: (state) => advanceCookie(state),
}
