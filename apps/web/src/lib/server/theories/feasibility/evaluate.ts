import { relationKey, relative } from './order'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { measurements } from './measurements'
import { canonQueries } from './canonQueries'
import { queries } from './queries'
import type { Label, Result } from './model'

type Value = string | number | boolean
type Condition =
  | readonly [string, 'is' | 'not', Value]
  | readonly [string, 'same' | 'different', string]
  | readonly [string, 'before' | 'atMost' | 'atLeast', string | number]
export type Query = { when: readonly Condition[]; test: readonly Condition[] }
export type Sample = { chapter: number; values: Readonly<Record<string, Value>> }
type Event = { id: string; chapter: number; sources?: { chapterId: string }[] }
type Reading = { eventId: string; chapter: number; value: Value }
type Index = Map<string, Reading[]>

function fields([key, op, right]: Condition) {
  if (op === 'is' || op === 'not' || typeof right !== 'string') return [key]
  return [key, right]
}

function visible(e: Event, sample: Sample | undefined, chapter: number): sample is Sample {
  return (
    !!sample &&
    sample.chapter === e.chapter &&
    e.chapter <= chapter &&
    readableEvent(e.id, chapter) &&
    !!e.sources?.some((s) => s.chapterId === 'ch-' + e.chapter)
  )
}
// Named fields belong to a specific episode. Conflicting readings never
// overwrite each other. Only disclosures visible to the reader can join.
export function indexMeasurements(
  events: readonly Event[],
  chapter: number,
  ledger = measurements,
) {
  const index: Index = new Map()
  for (const e of events) {
    const sample = ledger[e.id]
    if (!visible(e, sample, chapter)) continue
    for (const [key, value] of Object.entries(sample.values)) {
      if (typeof value === 'number' && !Number.isFinite(value))
        throw new Error('Invalid measurement ' + key)
      const rows = index.get(key) ?? []
      rows.push({ eventId: e.id, chapter: e.chapter, value })
      index.set(key, rows)
    }
  }
  return index
}

function compare(a: Value, b: Value, op: Condition[1]) {
  if (typeof a !== typeof b) return undefined
  if (op === 'same' || op === 'is') return a === b
  if (op === 'different' || op === 'not') return a !== b
  if (typeof a !== 'number' || typeof b !== 'number') return undefined
  if (op === 'before') return a < b
  return op === 'atMost' ? a <= b : a >= b
}
function absolute(rule: Condition, values: Map<string, Value>) {
  const [left, right] = fields(rule)
  const a = values.get(left)
  const b = right ? values.get(right) : rule[2]
  if (a === undefined || b === undefined) return undefined
  return compare(a, b, rule[1])
}
function ordered(rule: Condition, values: Map<string, Value>) {
  const key = relationKey(rule)
  const n = key && values.get(key)
  return typeof n === 'number' ? relative(rule, n) : undefined
}
function match(rule: Condition, values: Map<string, Value>) {
  return absolute(rule, values) ?? ordered(rule, values)
}
function resolve(query: Query, values: Map<string, Value>) {
  if (!query.when.every((c) => match(c, values) === true)) return 'unknown'
  const tests = query.test.map((c) => match(c, values))
  // A single incompatible necessary condition is enough to rule out the conjunction.
  if (tests.includes(false)) return 'excluded'
  return tests.every(Boolean) ? 'compatible' : 'unknown'
}
function inconsistentOrders(terms: Condition[], values: Map<string, Value>) {
  const conflicts: string[] = []
  for (const term of terms) {
    const key = relationKey(term)
    if (!key) continue
    const [, first, last] = key.split(':')
    const a = values.get(first),
      b = values.get(last),
      direction = values.get(key)
    if (
      typeof a === 'number' &&
      typeof b === 'number' &&
      typeof direction === 'number' &&
      Math.sign(a - b) !== direction
    )
      conflicts.push(key)
  }
  return conflicts
}
function inputs(query: Query, index: Index) {
  const terms = [...query.when, ...query.test]
  const keys = new Set(terms.flatMap(fields))
  for (const term of terms) {
    const key = relationKey(term)
    if (key && index.has(key)) keys.add(key)
  }
  const values = new Map<string, Value>()
  const missing: string[] = []
  const conflicts: string[] = []
  const sources = new Map<string, number>()
  for (const key of keys) {
    const rows = (index.get(key) ?? []).filter(
      ({ value }) =>
        typeof value !== 'string' ||
        !/^(?:unknown|unidentified|undetermined|inconnu|n\/a)?$/i.test(value.trim()),
    )
    for (const row of rows) sources.set(row.eventId, row.chapter)
    if (!rows.length) missing.push(key)
    else if (new Set(rows.map((r) => r.value)).size > 1) conflicts.push(key)
    else values.set(key, rows[0].value)
  }
  conflicts.push(...inconsistentOrders(terms, values))
  return {
    values,
    missing: missing.filter((k) =>
      terms.some((term) => fields(term).includes(k) && ordered(term, values) === undefined),
    ),
    conflicts,
    sources,
  }
}
// These labels describe only observations. They never assign a theory verdict.
const findings: Readonly<Record<string, Label>> = {
  'bw-031-1-claim-deduction': {
    fr: 'Benjamin cite la secousse et les précédents de Shikaku et Vict.',
    en: 'Benjamin cites the rumbling and the precedents of Shikaku and Vict.',
  },
  'bw-058-1-claim-secret': {
    fr: 'Longhi ignore la cible précise du sort.',
    en: 'Longhi lacks the precise target of the curse.',
  },
  'bw-029-1-claim-limit': {
    fr: 'Au niveau 100, un nouveau foyer peut former son propre groupe. Le plafond local subsiste.',
    en: 'At level 100 a new carrier can form a group. The local cap remains.',
  },
  'bw-133-1-claim-ban': {
    fr: 'Isaac limite la durée de l’interdiction à sa propre vie.',
    en: 'Isaac limits the ban to his own lifetime.',
  },
  'bw-137-1-claim-rate': {
    fr: 'Environ trois heures pour 450 jours perdus correspondent à une heure par seconde.',
    en: 'Roughly three hours for 450 days lost is consistent with an hour per second.',
  },
  'bw-132-1-claim-window': {
    fr: 'La durée annoncée pour une vision est de dix secondes.',
    en: 'The stated duration of one prediction is ten seconds.',
  },
  'bw-132-1-claim-radius': {
    fr: 'Le prince estime le rayon à environ 36 mètres depuis le point d’activation.',
    en: 'The prince estimates about 36 metres from the activation point.',
  },
  'bw-014-1-claim-swap': {
    fr: 'Oito identifie le garçon de la chambre 1014 comme son neveu. La position de Woble reste inconnue.',
    en: 'Oito identifies the boy in 1014 as her nephew. Woble’s location remains unknown.',
  },
  'bw-062-1-claim-sync': {
    fr: 'Benjamin affronte Camilla avant de pénétrer chez Tserriednich. Ces interventions sont successives.',
    en: 'Benjamin confronts Camilla before entering Tserriednich’s room. The interventions are sequential.',
  },
}
export function measure(id: string, index: Index, test: Label): Result {
  const query = queries[id] ?? canonQueries[id]
  if (!query?.test.length) throw new Error('Missing measurement test ' + id)
  const { values, missing, conflicts, sources } = inputs(query, index)
  const status = conflicts.length ? 'unknown' : resolve(query, values)
  const applicable = query.when.every((c) => match(c, values) === true)
  const anchors = [...sources]
    .map(([eventId, chapter]) => ({
      eventId: eventId.startsWith('chapter:') ? undefined : eventId,
      chapter,
      clock: '',
    }))
    .sort((a, b) => a.chapter - b.chapter)
  return {
    status,
    anchors,
    label:
      status ===
        (['bw-062-1-claim-sync', 'bw-031-1-claim-deduction'].includes(id)
          ? 'excluded'
          : 'compatible') && findings[id]
        ? findings[id]
        : test,
    measurement: { values: Object.fromEntries(values), missing, conflicts, applicable },
  }
}
