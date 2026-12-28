import type { RecordRow } from './records.server'
export function containers(id: string, index: Map<string, RecordRow>) {
  const seen = new Set([id]),
    chain: string[] = []
  let row = index.get(id)
  while (row?.relation === 'inside') {
    if (seen.has(row.target)) throw Error('Containment cycle at ' + row.target)
    seen.add(row.target)
    chain.push(row.target)
    row = index.get(row.target)
  }
  return chain
}
export function related(row: RecordRow, index: Map<string, RecordRow>, visible: Set<string>) {
  if (!visible.has(row.target)) return []
  const direct = { id: row.target, relation: row.relation }
  if (row.relation !== 'inside') return [direct]
  const chain = containers(row.id, index)
  const hidden = chain.findIndex((id) => !visible.has(id))
  return chain
    .slice(0, hidden < 0 ? chain.length : hidden)
    .map((id) => ({ id, relation: 'inside' as const }))
}
