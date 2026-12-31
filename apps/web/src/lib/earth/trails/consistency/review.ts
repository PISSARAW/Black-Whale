import { excluded, type Network } from './transfer'
import { interruptions } from './stays'
import type { Stay } from '../../history/stays'
import { timing } from './timing'
import type { Moment } from '../../history/chronicle.server'
import type { Trail } from '../types'
import { observations } from './observations'
import { disjoint } from './places'
export type Reason =
  'location' | 'missing' | 'reversed' | 'estimated' | 'simultaneous' | 'stay' | 'transfer'
export type Finding = { reason: Reason; from: number; to: number }
export function review(
  path: Trail,
  history: readonly (Moment & { stays?: Stay[] })[],
  network?: Network,
) {
  const rows = observations(path, history)
  const findings: Finding[] = []
  for (const index of interruptions(
    path.key,
    rows,
    history.flatMap((m) => m.stays ?? []),
  ))
    findings.push({ reason: 'stay', from: index, to: index })
  function checkLocation({ index, scene, stop }: (typeof rows)[number]) {
    if (stop.event && !scene) findings.push({ reason: 'missing', from: index, to: index })
    else if (scene && disjoint(scene.site, stop.id))
      findings.push({ reason: 'location', from: index, to: index })
  }
  rows.forEach(checkLocation)
  for (const [i, a] of rows.entries()) {
    for (const b of rows.slice(i + 1)) {
      const reason = timing(a, b) ?? (excluded(a, b, network) ? 'transfer' : undefined)
      if (reason) findings.push({ reason, from: a.index, to: b.index })
    }
  }
  return { findings, total: rows.length, timed: rows.filter((r) => r.time).length }
}
