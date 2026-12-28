import type { Atlas, Pin } from '../types'
import type { Question } from './questions'
import { position } from '../export/sheet'
function spaced(target: Pin, pins: Pin[]) {
  const options = [target]
  for (const p of pins) {
    if (options.every((o) => Math.hypot(p.at[0] - o.at[0], p.at[1] - o.at[1]) > 0.075))
      options.push(p)
    if (options.length === 3) break
  }
  return options
}
export function locations(a: Atlas) {
  const pins = a.pins.filter((p) => position(p) && p.chapter <= (a.limit ?? Infinity))
  const result: Question[] = []
  for (const p of pins) {
    const options = spaced(p, pins)
    if (options.length !== 3) continue
    const choices = options.map(({ id, at }) => ({
      id,
      at,
      label: 'X ' + Math.round(at[0] * 100) + ' %, Y ' + Math.round(at[1] * 100) + ' %',
    }))
    result.push({
      mode: 'map',
      place: p.id,
      title: a.fr
        ? 'Où la carte situe-t-elle ' + p.label + ' ?'
        : 'Where does the map place ' + p.label + '?',
      answer: p.id,
      choices,
      explanation: p.label + ' · ' + choices[0]!.label,
    })
  }
  return result
}
