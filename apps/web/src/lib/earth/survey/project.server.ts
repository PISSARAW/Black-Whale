import type { Atlas } from '../types'
import type { evidence } from '../evidence.server'
import { records, type Precision } from './records.server'
import { origin, citation } from './origin.server'
import { related } from './relations.server'
import { support } from './support'
import { countries } from './countries'
import { humanPoint } from './frame'
export type Survey = {
  precision: Precision
  origin: string
  source?: ReturnType<typeof citation>
  links: ReturnType<typeof related>
  best: string
  human?: ReturnType<typeof humanPoint>
  country?: ReturnType<typeof countries>[number]
}
// Use the edition's existing whitelist. Relations have no independent chapter gate.
export function annotate(
  atlas: Atlas,
  cap: number | null,
  refs: ReturnType<typeof evidence>,
): Atlas {
  if (cap !== null && (!Number.isSafeInteger(cap) || cap < 1)) return atlas
  const visible = new Set(atlas.pins.map((p) => p.id))
  const states = new Map(countries(atlas).map((c) => [c.id, c]))
  const pins = atlas.pins.map((pin) => {
    const row = records.get(pin.id)
    if (!row) return pin
    const survey: Survey = {
      precision: row.precision,
      origin: origin(row),
      source: citation(row, cap),
      links: cap === null ? related(row, records, visible) : [],
      best: support(refs[pin.id] ?? []).best,
      country: states.get(pin.id),
      human: row.precision === 'unknown' ? undefined : humanPoint(atlas, pin.at),
    }
    return { ...pin, survey }
  })
  return { ...atlas, pins }
}
