import { context } from './reassessment'
import { createHash } from 'node:crypto'
import pending from './pending420.json'
import reviewed from './llm-reviewed.json'
import { recognize } from './recognize'
import { queries } from './queries'
import { canonQueries } from './canonQueries'

export type Passage = { chapter: number; source: string; text: string; eventId?: string }
export type Proposal = {
  source: string
  target: string
  quote: string
  statement: string
  kind: 'fact' | 'context'
}
export type RecordEntry = Proposal & { chapter: number; digest: string; model: string }
export type Note = RecordEntry & { state: 'reviewed' | 'preview' }
export function digest(p: Passage) {
  return createHash('sha256')
    .update(JSON.stringify([p.chapter, p.source, p.eventId ?? '', p.text]))
    .digest('hex')
}
function string(v: unknown, limit: number): v is string {
  return (
    typeof v === 'string' &&
    v.trim().length > 0 &&
    v.length <= limit &&
    ![...v].some((c) => c.charCodeAt(0) < 32 && !['\t', '\n', '\r'].includes(c))
  )
}
function shape(value: unknown): value is Proposal {
  if (!value || typeof value !== 'object') return false
  const p = value as Partial<Proposal>
  return (
    string(p.source, 300) &&
    string(p.target, 128) &&
    string(p.quote, 700) &&
    string(p.statement, 400) &&
    (p.kind === 'context' || p.kind === 'fact')
  )
}
function matches(target: string, keys: string[]) {
  const q = queries[target] ?? canonQueries[target]
  if (!q) return false
  const allowed = new Set<string>(context[target] ?? [])
  for (const [a, op, b] of [...q.when, ...q.test]) {
    allowed.add(a)
    if (op !== 'is' && op !== 'not' && typeof b === 'string') allowed.add(b)
  }
  return keys.length > 0 && keys.every((key) => allowed.has(key))
}
function grounded(p: Passage, row: Proposal) {
  return (
    p.source === row.source &&
    row.quote.length >= 12 &&
    p.text.includes(row.quote) &&
    Object.hasOwn(pending, row.target)
  )
}
// Necessary checks only. Word overlap does not establish entailment, so
// proposals never become production inputs without a reviewed ledger entry.
function traceable(quote: string, statement: string) {
  if (
    /\b(?:not|never|no|cannot|without|supposed|might|possibly|could|believes|thinks|plans|pretends|unknown|pas|jamais|aucun|sans)\b|n't\b/i.test(
      quote,
    )
  )
    return false
  const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}]{4,}/gu) ?? [])
  const evidence = words(quote)
  const shared = [...words(statement)].filter((word) => evidence.has(word))
  const quantities: string[] = quote.match(/\d+/g) ?? []
  return shared.length >= 2 && (statement.match(/\d+/g) ?? []).every((n) => quantities.includes(n))
}
export function validate(p: Passage, raw: unknown) {
  if (!shape(raw) || !grounded(p, raw)) return
  const { source, target, quote, statement, kind } = raw
  const proposal = { source, target, quote, statement, kind }
  if (kind === 'context') return { proposal, values: undefined }
  if (!traceable(quote, statement)) return
  const values = recognize(statement)
  if (!values || !matches(target, Object.keys(values))) return
  return { proposal, values }
}
// Installed in the isolated CLI process only. Neither model text nor an
// HTTP response can write to the checked-in ledger or change a decision.
let preview: readonly RecordEntry[] = []
export function installPreview(entries: readonly RecordEntry[]) {
  preview = entries
}
type ReviewedRow = RecordEntry & { state: Note['state'] }
function group(rows: ReviewedRow[]) {
  const index = new Map<string, ReviewedRow[]>()
  for (const row of rows) {
    const id = row.chapter + '/' + row.source
    const list = index.get(id) ?? []
    list.push(row)
    index.set(id, list)
  }
  return index
}
const approved = group((reviewed as RecordEntry[]).map((r) => ({ ...r, state: 'reviewed' })))
export function lookup(p: Passage) {
  const rows = approved.get(p.chapter + '/' + p.source) ?? []
  const proposed = preview
    .filter((r) => r.chapter === p.chapter && r.source === p.source)
    .map((r) => ({ ...r, state: 'preview' as const }))
  if (!rows.length && !proposed.length) return []
  const hash = digest(p)
  return [...rows, ...proposed].flatMap((note) => {
    if (note.digest !== hash) return []
    const result = validate(p, note)
    return result ? [{ note, values: result.values }] : []
  })
}
