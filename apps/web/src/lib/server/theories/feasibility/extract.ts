import { lookup, type Note, type Passage } from './llmLedger'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { observation } from './observations'
import { recognize, exactStatement } from './recognize'
import type { indexMeasurements, Sample } from './evaluate'

type EventRow = {
  title?: string
  certainty?: string
  id: string
  chapter: number
  summary?: string
  sources?: { chapterId: string }[]
}
type ChapterRow = {
  number: number
  timeline?: { certainty?: string; note?: string; event?: string; worldEventId?: string }[]
  keyEvents?: string[]
  description?: string
}
type Catalogue = { events: readonly EventRow[]; chapters: readonly ChapterRow[] }
type Fact = Sample & { eventId?: string; source: string; statement: string }
type Index = ReturnType<typeof indexMeasurements>
type Report = {
  chapter: number
  examined: number
  facts: Fact[]
  semantic?: Note[]
  unmatched: string[]
  blocked: string[]
}

// Keep eligible input off the serialized report and away from browser payloads.
const eligibleText = new WeakMap<Report, Passage[]>()
function safe(text: string) {
  // Some reviewed statements explicitly describe a mistaken death or a
  // lie detector. The exception only applies to a whole, exact statement.
  if (exactStatement(text) || observation(text.toLowerCase().trim().replace(/\.$/, ''))) return true
  return !/[?"“”«»]|\b(?:allegation|hypothetically|pretends?|claimed|unverified|untrue|retracted|hoax|disputed|supposedly|misleading|conjecture|selon|aurait|auraient|seraient|peut-être|rumeurs?|mensonge|rumou?rs?|may|hypothetical|uncertain|unreliable|fabricated|fake|incorrect|mistaken|retracted|disproved|debunked|conjecture|speculation|lie|lies|alibi|speculates?|suspects?|alleges?|allegedly|might|could|perhaps|probably|possibly|hypothesis|theory|dreams?|imagines?|visions?|hallucination|prediction|unconfirmed|disputed|false|denies|doubts?|if|rumeur|suppose|serait|pourrait|hypothèse|imagine|prédit|dément)\b/i.test(
    text
      .replaceAll('’', "'")
      .replace(/Tserriednich's (?:first|second) vision (?:ends|begins)|between visions/gi, ''),
  )
}
function inspect(
  report: Report,
  text: string | undefined,
  { source, eventId }: { source: string; eventId?: string },
) {
  if (!text?.trim()) return
  report.examined++
  if (!safe(text)) {
    report.blocked.push(source)
    return
  }
  const facts = parse(text)
  for (const fact of facts) report.facts.push({ chapter: report.chapter, eventId, source, ...fact })
  if (!facts.length) {
    report.unmatched.push(source)
    const inputs = eligibleText.get(report) ?? []
    inputs.push({ chapter: report.chapter, text, eventId, source })
    eligibleText.set(report, inputs)
    for (const { note, values } of lookup({ chapter: report.chapter, source, text, eventId })) {
      ;(report.semantic ??= []).push(note)
      if (values)
        report.facts.push({
          chapter: report.chapter,
          eventId,
          source,
          statement: note.quote,
          values,
        })
    }
  }
}
function parse(text: string) {
  const facts = []
  const complete = recognize(text)

  const parts = complete ? [text] : text.split(/(?<=\.)\s+/)
  for (let i = 0; i < parts.length; i++) {
    let statement = parts[i]
    let values = complete ?? recognize(statement)
    if (!values && parts[i + 1]) {
      const pair = statement + ' ' + parts[i + 1]
      values = recognize(pair)
      if (values) {
        statement = pair
        i++
      }
    }
    if (!values) continue
    facts.push({ statement, values })
  }
  return facts
}
function certified(row: { certainty?: string }) {
  return row.certainty === undefined || row.certainty === 'CONFIRMED'
}
function verifiedEvents(report: Report, events: EventRow[], through: number) {
  const chapter = report.chapter
  const valid = new Map<string, EventRow>()
  for (const e of events) {
    if (!readableEvent(e.id, through)) continue
    if (
      !e.id ||
      !certified(e) ||
      !safe(e.title ?? '') ||
      !e.sources?.some((s) => s.chapterId === 'ch-' + chapter)
    ) {
      report.blocked.push('event:' + e.id)
      continue
    }
    valid.set(e.id, e)
    inspect(report, e.summary, { source: 'event:' + e.id, eventId: e.id })
  }
  return valid
}
function eligible(line: NonNullable<ChapterRow['timeline']>[number], valid: Map<string, EventRow>) {
  if (!certified(line) || !safe(line.note ?? '')) return false
  if (!line.worldEventId) return true
  const event = valid.get(line.worldEventId)
  return !!event && safe(event.summary ?? '')
}
function scan(row: ChapterRow, events: EventRow[], through: number): Report {
  const chapter = row.number
  const report: Report = { chapter, examined: 0, facts: [], unmatched: [], blocked: [] }
  const valid = verifiedEvents(report, events, through)
  for (const [i, line] of (row.timeline ?? []).entries()) {
    const id = line.worldEventId
    const source = 'timeline:' + i
    if (!eligible(line, valid)) {
      report.blocked.push(source)
      continue
    }
    inspect(report, line.event, { source, eventId: id })
  }
  row.keyEvents?.forEach((text, i) => inspect(report, text, { source: 'keyEvent:' + i }))
  inspect(report, row.description, { source: 'description' })
  return report
}
export function extract(data: Catalogue, through: number) {
  if (!Number.isSafeInteger(through)) throw new Error('Invalid extraction horizon')
  const byChapter = new Map<number, EventRow[]>()
  for (const e of data.events) {
    if (e.chapter > through) continue
    const list = byChapter.get(e.chapter) ?? []
    list.push(e)
    byChapter.set(e.chapter, list)
  }
  return data.chapters
    .filter((c) => Number.isSafeInteger(c.number) && c.number > 0 && c.number <= through)
    .sort((a, b) => a.number - b.number)
    .map((c) => scan(c, byChapter.get(c.number) ?? [], through))
}
function joinMistake(index: Index) {
  // Benjamin's belief and the disclosure that the execution was an illusion
  // must both be visible. No assumption about succession rights follows.
  const belief = index.get('benjaminBelievesDeath') ?? []
  const illusion = index.get('executionIllusory') ?? []
  if (!belief.length || !illusion.length) return
  const rows = [...(index.get('mistakenDeath') ?? [])]
  for (const fact of [...belief, ...illusion]) {
    if (!rows.some((r) => r.eventId === fact.eventId && r.value === fact.value)) rows.push(fact)
  }
  index.set('mistakenDeath', rows)
}
export function integrate(index: Index, reports: Report[]) {
  for (const report of reports)
    for (const fact of report.facts) {
      const eventId = fact.eventId ?? 'chapter:' + fact.chapter
      for (const [key, value] of Object.entries(fact.values)) {
        const rows = index.get(key) ?? []
        if (
          rows.some((r) => r.eventId === eventId && r.chapter === fact.chapter && r.value === value)
        )
          continue
        rows.push({ eventId, chapter: fact.chapter, value })
        index.set(key, rows)
      }
    }
  joinMistake(index)
  return index
}

// Limit outgoing material to already gated, unrecognized catalogue passages.
// Use the original text so a correction invalidates the digest on next replay.
export function passages(reports: Report[]) {
  return reports.flatMap((report) => eligibleText.get(report) ?? [])
}
