import { ZONE_NAMES } from '@black-whale/clash/nenCombat/reading'
import type { ArcadeFighter } from '@black-whale/clash/types'

/** Private destination, never inferred from the last saved distribution. */
export function nenTransferReadout(fighter: ArcadeFighter, language: 'fr' | 'en') {
  const transfer = fighter.nenTransfer
  if (!transfer || fighter.nen.mode !== 'ren' || fighter.nen.on) return null
  const { zone, duration, age, to, ko } = transfer
  const remaining = Math.ceil(duration - age)
  const share = fighter.nen.ryu[zone]
  if (remaining <= 0 || share === undefined) return null
  const unit = language === 'fr' ? 'image' : 'frame'
  return {
    label: `${ko ? 'Ko' : 'Ryu'} · ${ZONE_NAMES[language][zone].toLowerCase()}`,
    current: Math.round(share * 100),
    target: Math.round(to[zone] * 100),
    time: `${remaining} ${unit}${remaining === 1 ? '' : 's'}`,
  }
}
