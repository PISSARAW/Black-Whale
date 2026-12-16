import type { NenTechniqueState } from '@black-whale/nen-engine'
import type { TwinCostume } from './mangaTwinWardrobe'
import type { Pace } from './cast/pace'

export type BonolenovDisguise = 'hisoka' | 'lynch'

export type HumanExpression = 'neutral' | 'severe' | 'tired' | 'anxious' | 'hostile'

export interface HumanAppearance {
  role:
    | 'witness'
    | 'guard'
    | 'nen-guard'
    | 'hunter'
    | 'fighter'
    | 'steward'
    | 'victim'
    | 'silent-majority'
    | 'morena'
  pose:
    | 'idle'
    | 'walk'
    | 'wipe-table'
    | 'listen'
    | 'search'
    | 'held'
    | 'guard'
    | 'brace'
    | 'attack'
    | 'fallen'
    | 'kneeling'
    | 'zetsu'
    | 'seated'
    | 'reclined'
    | 'cross-legged'
    | 'bow'
    | 'flute'
    | 'zetsu'
  /**
   * What this body is wearing, when its role's own clothes are not the answer.
   *
   * The nine roles carry a costume each, which was enough while the only
   * people in the walk were supplied by a game. The named cast of ADR-003 is
   * not: a queen and her servant are both drawn from the catalogue's own
   * roles, and one of them is in a gown. Overriding the cloth rather than
   * adding a tenth role keeps the looks a closed set — see
   * `lib/tour/cast/wardrobe.ts`, which is the only thing that sets this.
   */
  dress?: 'civilian' | 'uniform' | 'suit' | 'combat' | 'ritual' | 'gown'
  royalCostume?: TwinCostume
  aura?: 'none' | 'ten' | 'ren' | 'zetsu'
  /** Shared Nen state; every human figure consumes the same engine contract. */
  nen?: NenTechniqueState<'head' | 'torso' | 'hands' | 'feet'>
  /** Stable identity seed: named character when known, otherwise apparition id. */
  identity?: string
  unmasked?: boolean
  bonolenovDisguise?: BonolenovDisguise
  plainSuit?: boolean
  alert?: boolean
  /** Illumi's pin remains visible until the Tour hold is lifted. */
  needled?: boolean
  /** Presentation-only facial bearing; combat can change it without changing identity. */
  expression?: HumanExpression
  /** The beat this body walks, when it does not simply stand. See `cast/pace.ts`. */
  pace?: Pace
  /**
   * The body the camera is wearing: its head is not drawn, because the eyes
   * are inside it, and what is left is what a fighter sees of their own arms,
   * chest and feet.
   */
  firstPerson?: boolean
  contact?: import('./humanContact').HumanContact
}
