import { guardForVariant } from './combatProperties'
import type { AttackFrameData } from './frameData'
import { moveById } from './moveCatalogue'
import type { ArcadeFighter, AttackKind } from './types'

export function variantData(options: {
  fighter: ArcadeFighter
  kind: AttackKind
  data: AttackFrameData
}): AttackFrameData {
  const { fighter, kind } = options
  const data = legacyVariantData(options)
  if (moveById(fighter.attack?.moveId)) return data
  const variant = fighter.attack?.variant
  if (variant === 'throw')
    return {
      ...data,
      startup: 7,
      active: 2,
      recovery: 25,
      damage: 14,
      hitstun: 30,
      knockback: 7,
      lunge: 0,
      cancelEnd: 0,
      box: { left: 0, right: 6, bottom: 0, top: 10 },
    }
  if (kind !== 'light' && kind !== 'heavy') return data
  if (variant === 'low')
    return {
      ...data,
      targetZone: 'feet',
      auraZone: 'feet',
      damage: data.damage * 0.85,
      box: { ...data.box, bottom: 0, top: 4.5 },
    }
  if (variant === 'air')
    return { ...data, targetZone: 'head', box: { ...data.box, bottom: -5, top: 5 } }
  if (kind === 'heavy') {
    return {
      ...data,
      targetZone: 'head',
      box: { ...data.box, bottom: 2.4, top: Math.max(15, data.box.top) },
    }
  }
  return data
}

function legacyVariantData(options: Parameters<typeof variantData>[0]): AttackFrameData {
  return { ...comboData(options), guard: guardForVariant(options.fighter.attack?.variant) }
}

function comboData(options: {
  fighter: ArcadeFighter
  kind: AttackKind
  data: AttackFrameData
}): AttackFrameData {
  if (moveById(options.fighter.attack?.moveId)) return options.data
  if (!['kurapika', 'hisoka'].includes(options.fighter.id)) return options.data
  if (options.kind === 'light') return { ...options.data, hitstun: 18 }
  if (options.kind === 'heavy') return { ...options.data, hitstun: 24 }
  return options.data
}
