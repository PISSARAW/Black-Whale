import type { Pin } from './types'
import type { Approach } from './urban/approach'
export function locationNote(p: Pin, fr: boolean) {
  const position =
    p.estimated || p.id === 'he-066'
      ? fr
        ? 'Position hypothétique'
        : 'Hypothetical location'
      : fr
        ? 'Position approximative'
        : 'Approximate location'
  const gate = p.chapter ? 'Ch. ' + p.chapter : fr ? 'Hors série' : 'Special chapter'
  return position + ' · ' + gate
}
export function streetName({ pin }: Approach, fr: boolean) {
  let name = pin.label
  if (pin.island) name = 'Greed Island · ' + name
  if (pin.id === 'he-063') name += fr ? ' · Village des Kurta' : ' · Kurta village'
  if (pin.id.startsWith('free-')) return name + ' · Simulation'
  return (
    name + (pin.estimated ? (fr ? ' · Position hypothétique' : ' · Hypothetical location') : '')
  )
}
