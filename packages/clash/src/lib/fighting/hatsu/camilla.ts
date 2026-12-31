import { MARTIAL_HATSU } from './traits'
import type { FighterHatsu } from './contract'
import { beginCatsName } from '../catsNameTrigger'
import { camillaCatsNameEligible } from '../blackWhaleCanonUpgrades'

/**
 * Cat's Name — Camilla (Succession Contest).
 *
 * Post-mortem Nen: it does nothing while Camilla lives. Only her attributed death
 * wakes it: the cat kills the one who landed the fatal blow and Camilla comes back.
 * Zetsu was her tactic in the shown scene, not a revealed activation condition.
 * A knockdown TKO, a points loss or the timer kill no one, so they never wake it.
 */
export const camillaHatsu: FighterHatsu = {
  ...MARTIAL_HATSU.camilla,
  onDeath: ({ state, victimSide, killerSide }) =>
    camillaCatsNameEligible(state[victimSide])
      ? beginCatsName(state, { victimSide, killerSide })
      : state,
}
