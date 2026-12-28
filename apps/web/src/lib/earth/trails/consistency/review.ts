import type { Moment } from '../../history/chronicle.server'
import type { Trail } from '../types'
import { observations } from './observations'
import { disjoint } from './places'
export type Reason = 'location' | 'missing'
export type Finding = { reason: Reason; from: number; to: number }
export function review(path: Trail, history: readonly Moment[]) {
  const rows = observations(path, history)
  const findings: Finding[] = []
  for (const { index, scene, stop } of rows) {
    if (stop.event && !scene) findings.push({ reason: 'missing', from: index, to: index })
    else if (scene && disjoint(scene.site, stop.id))
      findings.push({ reason: 'location', from: index, to: index })
  }
  return { findings, total: rows.length, timed: rows.filter((r) => r.time).length }
}
