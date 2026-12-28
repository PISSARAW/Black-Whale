import type { Stay } from '../../history/stays'
import type { Observation } from './observations'
import { disjoint } from './places'

// Only use an explicitly continuous span, bounded by that actor’s own scenes.
// A shared visit name, two matching markers or equal chapter gates are insufficient.
export function interruptions(key: string, rows: Observation[], stays: Stay[]) {
  const actor = key === 'chrollo' ? 'chrollo-lucilfer' : key
  const hits = new Set<number>()
  for (const span of stays) {
    if (!span.continuous || actor !== span.actor) continue
    const first = rows.findIndex(
      (r) => r.scene?.chapter === span.start && r.scene.site === span.site,
    )
    const last = rows.findIndex((r) => r.scene?.chapter === span.end && r.scene.site === span.site)
    if (first < 0 || last <= first) continue
    for (const row of rows.slice(first + 1, last))
      if (disjoint(span.site, row.stop.id)) hits.add(row.index)
  }
  return [...hits]
}
