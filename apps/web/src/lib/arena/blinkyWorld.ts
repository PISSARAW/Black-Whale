import { HOLD } from '../combat/sectorGeometry'
import type { CombatState } from '../combat/types'
import { EMPTY_WORLD, type TourWorld } from '../tour/hatsu'

/** Projects deterministic Blinky storage into Tour's existing movable-solid renderer. */
export function arenaBlinkyWorld(state: CombatState): TourWorld {
  const entries = Object.values(state.physicalObjects)
  const sector = state.environment.sector
  if (!entries.length && !sector) return EMPTY_WORLD
  return {
    ...EMPTY_WORLD,
    shut: sector?.closed ? [HOLD] : [],
    lit: sector && !sector.dark ? [HOLD] : [],
    solids: {
      ...Object.fromEntries(
        entries.map((object) => [
          object.id,
          object.storedBy ? { gone: true } : { at: object.position },
        ]),
      ),
      ...Object.fromEntries((sector?.broken ?? []).map((id) => [id, { gone: true }])),
    },
  }
}
