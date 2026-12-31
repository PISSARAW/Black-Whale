import { voluntaryNenAvailable } from './nenAccess'
import { chainAbilitySealed } from './chainOwnership'
import type { ArcadeFighter } from './types'

/** His own bow follows Halkenburg's mind. This never unlocks another body's personal Hatsu. */
export function retainedSoulBowReady(actor: ArcadeFighter): boolean {
  return (
    Boolean(actor.halkForeignMind && actor.halkSoul?.mind?.identity === 'halkenburg') &&
    !actor.halkSoulSleep &&
    voluntaryNenAvailable(actor, { requireHatsu: false }) &&
    !chainAbilitySealed(actor, 'halkenburg:neutralSpecial')
  )
}
