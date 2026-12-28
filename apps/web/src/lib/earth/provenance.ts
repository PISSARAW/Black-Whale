import type { Pin } from './types'
export type Basis = 'reported' | 'reconstruction' | 'simulation' | 'unknown'
export function positionBasis(pin: Pin): Basis {
  if (
    pin.survey?.precision === 'unknown' ||
    ['he-121', 'he-126', 'he-127', 'sector-ai', 'sector-zobae', 'sector-wild'].includes(pin.id)
  )
    return 'unknown'
  if (
    ['he-115', 'he-116', 'he-117', 'he-118', 'he-119', 'sector-sea'].includes(pin.id) ||
    pin.id.startsWith('free-')
  )
    return 'simulation'
  return 'reconstruction'
}
export function basisLabel(kind: Basis, fr: boolean) {
  const words = {
    reported: ['Reported measurement', 'Mesure rapportée'],
    reconstruction: ['Reconstructed position', 'Position reconstruite'],
    simulation: ['Simulated position', 'Position simulée'],
    unknown: ['Location unknown · illustrative marker', 'Lieu inconnu · repère illustratif'],
  }
  return words[kind][fr ? 1 : 0]!
}
