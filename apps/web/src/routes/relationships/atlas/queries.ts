import type { Filter, Graph, Hop, RecordNode } from './graph'
import { matches } from './relations'
import { revisions } from './review'
export type QueryPlan = {
  focus?: string
  end?: string
  filter: Filter
  via?: string
  omit?: string
  shared?: boolean
  from?: number
  until?: number
  negative?: boolean
}
export function timeWindow(key: string) {
  const pair = key.match(
    /(?:entre|between|de|from|du) (?:les )?(?:chapitres? |chapters? |ch )?(\d{3}) (?:et|and|to|a|au) (?:chapitre |chapter |ch )?(\d{3})/,
  )
  if (pair) return { from: Math.min(+pair[1], +pair[2]), until: Math.max(+pair[1], +pair[2]) }
  const when =
    key.match(
      /\b(avant|before|apres|after|depuis|since|au|at|jusqu au|through|in|dans le)? ?(?:le )?(?:chapitre |chapter |ch )(\d{3})\b/,
    ) ?? key.match(/\b(avant|before|apres|after|depuis|since|through|jusqu au) (\d{3})\b/)
  if (!when) return {}
  if (['depuis', 'since', 'apres', 'after'].includes(when[1]))
    return { from: +when[2] + Number(['apres', 'after'].includes(when[1])) }
  return { until: +when[2] - Number(['avant', 'before'].includes(when[1])) }
}
export function plan(key: string, nodes: RecordNode[], filter: Filter): QueryPlan {
  const [a, b, c] = nodes
  const omit = /\b(sans|without|excluding|sauf|evitant)\b/.test(key)
  const shared = /\b(commun\w*|partag\w*|ensemble|reuniss\w*|shared|common|together|both)\b/.test(
    key,
  )
  const negative = /\b(ne .{0,32}pas|n .{0,32}pas|not|doesn t|didn t|never|jamais|ignor\w*)\b/.test(
    key,
  )
  const viaFirst = /\b(via|par)\b.*\b(vers|jusqu a|to)\b/.test(key)
  const base = { ...timeWindow(key), focus: a?.id, filter, negative }
  if (!b) return base
  if (shared) return { ...base, end: b.id, shared }
  if (!c) return pairQuery(key, [a, b], base)
  const middle = viaFirst ? b : c
  return {
    ...base,
    end: viaFirst ? c.id : b.id,
    filter: 'all',
    ...(omit ? { omit: middle.id } : { via: middle.id }),
  }
}
// A question about a named relationship needs a direct, typed source.
function pairQuery(key: string, [a, b]: RecordNode[], q: QueryPlan): QueryPlan {
  if (q.filter === 'guard' || q.filter === 'betrayal') {
    const passive = /\b(par|by)\b/.test(key)
    const [actor, target] = passive ? [b, a] : [a, b]
    const home = target.group && target.id === 'p:' + target.group
    const focus = home && q.filter === 'guard' ? 'f:' + target.group : target.id
    return { ...q, focus, end: actor.id }
  }
  if (q.filter === 'ally' || q.filter === 'enemy') return { ...q, end: b.id }
  return { ...q, end: b.id, filter: 'all' }
}
type Range = Pick<QueryPlan, 'omit' | 'from' | 'until'>
function inRange(h: Hop, opts: Range) {
  if (h.node.id === opts.omit) return false
  if (opts.from && (h.edge.chapter ?? 0) < opts.from) return false
  return !opts.until || (h.edge.chapter ?? 0) <= opts.until
}
export function candidatesFor(graph: Graph, id: string, opts: Range) {
  return (graph.links.get(id) ?? []).filter((r) => inRange(r, opts))
}

// Traversing an event means shared evidence, not a personal alliance.
export function route(
  graph: Graph,
  start: string,
  options: { end: string; strict: boolean; from?: number; until?: number; omit?: string },
) {
  const seen = new Set([start])
  const queue = [{ id: start, path: [] as Hop[] }]
  for (const row of queue) {
    if (row.id === options.end) return row.path
    for (const hop of graph.links.get(row.id) ?? []) {
      if (seen.has(hop.node.id)) continue
      if (excluded(hop, options)) continue
      seen.add(hop.node.id)
      queue.push({ id: hop.node.id, path: [...row.path, hop] })
    }
  }
  return null
}

export function journey(graph: Graph, query: QueryPlan, strict: boolean) {
  if (!query.focus || !query.end || query.negative) return null
  if (query.filter !== 'all')
    return resultRows(graph, query).filter((h) => !strict || matches(h, 'confirmed'))
  const { from, until, omit, via, focus, end } = query
  const first = route(graph, focus, { end: via ?? end, strict, from, until, omit })
  if (!first || !via) return first
  const last = route(graph, via, { end, strict, from, until, omit })
  return last ? [...first, ...last] : null
}
export function resultRows(graph: Graph, q: QueryPlan) {
  if (q.negative) return []
  const links = candidatesFor(graph, q.focus ?? '', q)
  if (q.filter === 'review') return revisions(links).flat()
  const rows = links.filter((r) => matches(r, q.filter))
  if (!q.end) return rows
  if (!q.shared) return rows.filter((r) => r.node.id === q.end)
  const others = new Map(candidatesFor(graph, q.end, q).map((r) => [r.node.id, r]))
  const unique = new Map(rows.filter((r) => others.has(r.node.id)).map((r) => [r.node.id, r]))
  return [...unique.values()].map((row) => ({ ...row, also: others.get(row.node.id)?.edge }))
}
export function lookupQuestion(graph: Graph, key: string) {
  if (key.length < 10) return
  return graph.index.find((i) => i.node.kind === 'question' && i.terms.includes(key))?.node
}
export function readPlan(params: URLSearchParams, filter: Filter): QueryPlan {
  const get = (k: string) => params.get(k) ?? undefined
  return {
    focus: get('focus'),
    end: get('to'),
    via: get('via'),
    omit: get('omit'),
    filter,
    from: Number(get('since')) || undefined,
    shared: get('shared') === '1',
    negative: get('neg') === '1',
  }
}
export function writePlan(q: QueryPlan) {
  return {
    focus: q.focus,
    to: q.end,
    scope: q.filter === 'all' ? undefined : q.filter,
    via: q.via,
    omit: q.omit,
    shared: q.shared ? '1' : undefined,
    since: q.from ? String(q.from) : undefined,
    neg: q.negative ? '1' : undefined,
  }
}
export function excluded(h: Hop, opts: Range & { strict: boolean }) {
  if (!inRange(h, opts)) return true
  if (h.node.kind === 'question' || h.edge.status === 'unaware') return true
  return opts.strict && !matches(h, 'confirmed')
}
