import type { StateKind } from '@black-whale/world-model'
import { stateStatus } from '$lib/worldStates'
import { stateSnapshot } from './stateProjection'
import type { WindowFilters } from './warPeople'

export async function stateAnswer(scope: WindowFilters, slug: string, kind?: StateKind) {
  const rows = await stateSnapshot({ chapter: scope.chapter, slugs: [slug] })
  const fr = scope.locale === 'fr'
  return rows
    .filter((r) => !kind || r.kind === kind)
    .filter((r) => r.sources.every((s) => s.chapter >= scope.since))
    .map((row) => {
      const [primary, ...more] = row.sources
      const label = fr ? row.labelFr : row.label
      const text = fr ? row.textFr : row.text
      const status = stateStatus[row.status][fr ? 0 : 1]
      return {
        ...primary,
        text: [row.name, label, status, text].join(' · '),
        sources: more.map((s) => s.href),
      }
    })
}
