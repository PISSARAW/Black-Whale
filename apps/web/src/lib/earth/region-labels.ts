import type { Pin } from './types'
import type { Approach } from './urban/approach'
function uncertainty(p: Pick<Pin, 'survey'>, fr: boolean) {
  if (p.survey?.precision === 'unknown')
    return fr ? 'Position inconnue · Repère de simulation' : 'Location unknown · Simulation marker'
  if (p.survey?.precision === 'mobile')
    return fr ? 'Position mobile estimée' : 'Estimated moving position'
}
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
  return (uncertainty(p, fr) ?? position) + ' · ' + gate
}
export function streetName({ pin }: Approach, fr: boolean) {
  let name = pin.label
  if (pin.island) name = 'Greed Island · ' + name
  if (pin.id === 'he-063') name += fr ? ' · Forêt' : ' · Forest'
  if (pin.id.startsWith('free-')) return name + ' · Simulation'
  const note = uncertainty(pin, fr)
  if (note) return name + ' · ' + note
  return (
    name + (pin.estimated ? (fr ? ' · Position hypothétique' : ' · Hypothetical location') : '')
  )
}
