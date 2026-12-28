import type { Atlas } from '../types'
import { records } from './records.server'
import { containers } from './relations.server'
import { coverage, validate } from './rings'
import { matches } from './bearings'
import { check } from './frame'
export function audit(a: Atlas) {
  const pins = new Map(a.pins.map((p) => [p.id, p]))
  const regions = new Map(
    a.patches.filter((p) => p.band === 'member' || p.band === 'nation').map((p) => [p.id, p]),
  )
  const findings: { id: string; target: string; issue: string }[] = []
  for (const p of regions.values()) validate(p.ring)
  for (const pin of a.pins) {
    check(pin.at)
    const id = pin.id,
      row = records.get(id)
    if (!row) continue
    const base = pins.get(row.target)
    if (base && matches(row.relation, pin.at, base.at) === false)
      findings.push({ id, target: row.target, issue: 'bearing' })
    for (const target of [id, ...containers(id, records)]) {
      const p = regions.get(target)
      if (p && coverage(p.ring, pin.at) === 'outside')
        findings.push({ id, target, issue: 'outside' })
    }
  }
  return findings
}
