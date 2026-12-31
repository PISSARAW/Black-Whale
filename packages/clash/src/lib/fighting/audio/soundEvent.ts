import type { TacticalSoundKind } from './tacticalEvents'
import type { NenTechnique } from '@black-whale/nen-engine'
import type {
  ArcadeFighter,
  FighterId,
  FightImpact,
  FightSide,
  ProjectileShape,
  MoveSlot,
} from '../types'
import type { ChrolloPage } from '../chrolloBook'

export type FightSoundKind =
  | TacticalSoundKind
  | 'exertion'
  | 'intro'
  | 'start'
  | 'finish'
  | 'clock'
  | 'watch'
  | 'score'
  | 'stage'
  | 'windup'
  | 'swing'
  | 'hatsu'
  | 'projectile'
  | 'projectile-intercept'
  | 'impact'
  | 'guard'
  | 'crouch'
  | 'charge'
  | 'step'
  | 'dash'
  | 'jump'
  | 'land'
  | 'fall'
  | 'wakeup'
  | 'throw-tech'
  | 'nen'
  | 'emperor-on'
  | 'emperor-off'
  | 'heartbeat'
  | 'armour'
  | 'sun'
  | 'transform'
  | 'projection'
  | 'page'
  | 'gum'
  | 'seal'
  | 'lsdf'
  | 'effect'
  | 'easter-egg'

export interface FightSoundEvent {
  kind: FightSoundKind
  x: number
  fighter?: FighterId
  source?: FighterId
  side?: FightSide
  moveId?: string
  value?: number
  technique?: NenTechnique
  impact?: FightImpact
  shape?: ProjectileShape
  slot?: MoveSlot
  page?: ChrolloPage | null
  concealed?: boolean
  terrain?: boolean
  take?: number
  delay?: number
  contactGain?: number
}

export function fighterEvent(
  fighter: ArcadeFighter,
  side: FightSide,
  kind: FightSoundKind,
): FightSoundEvent {
  return { kind, x: fighter.x, fighter: fighter.id, side }
}
