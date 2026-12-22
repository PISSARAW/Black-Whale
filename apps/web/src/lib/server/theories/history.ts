import { combine, credibilityAt, type Edition } from './credibility'
import { readDataFile } from '../data-files'
import { atomicForecastsAt, type Evidence as DecisionEvidence } from './atomicForecasts'
import { decisions } from './atomicDecisions'
import { theories } from './catalog'
import { propagate } from './dependencies'
import { evaluateEntries, type evaluateEntry } from './evidence'
import { registryAt, type Theory } from './registry'

type Evaluated = Awaited<ReturnType<typeof evaluateEntry>>
type Entry = ReturnType<typeof registryAt>[number]
type Snapshot = ReturnType<typeof snapshot>
export type Archive = { through: number; series: Record<string, Snapshot[]> }

interface ChapterContext {
  chapter: number
  titles: Map<string, Entry['current']['title']>
  scores: ReturnType<typeof propagate>
}

function snapshot(
  entry: Evaluated & { assessment: ReturnType<typeof combine> & Evaluated['assessment'] },
  { chapter, scores, titles }: ChapterContext,
) {
  const prerequisites = (entry.current.requires ?? []).map((id) => ({
    id,
    title: titles.get(id)!,
    ...scores.get(id)!,
  }))
  return {
    chapter,
    version: entry.previous.length + 1,
    prerequisites,
    direct: entry.assessment.score,
    assessment: { ...entry.assessment, ...scores.get(entry.id)! },
  }
}

async function resolutions(rows: Theory[], archive: Archive) {
  const chapter = archive.through
  const outcomes = new Map<string, DecisionEvidence>()
  if (!decisions.some((row) => row.chapter <= chapter)) return outcomes
  // Reuse P15 signature, chapter, source, conflict and withdrawal checks.
  const journal = await atomicForecastsAt(rows, { archive, chapter })
  for (const row of journal?.rows ?? []) {
    if (row.state === 'resolved') outcomes.set(row.id, row.history[0])
  }
  return outcomes
}
async function replayChapter(rows: Theory[], archive: Archive, edition: Edition) {
  const chapter = archive.through
  const outcomes = await resolutions(rows, archive)
  const visible = registryAt(rows, chapter)
  const [direct, ratings] = await Promise.all([
    evaluateEntries(visible, chapter),
    credibilityAt(visible, chapter, { edition, outcomes }),
  ])
  const entries = direct.map((entry) => ({
    ...entry,
    assessment: {
      ...entry.assessment,
      ...combine(entry.id, entry.assessment, ratings.get(entry.id)!),
    },
  }))
  const scores = propagate(
    entries.map(({ id, current, assessment }) => ({
      id,
      requires: current.requires,
      verdict: assessment.verdict,
      score: assessment.score,
    })),
  )
  const titles = new Map(entries.map((entry) => [entry.id, entry.current.title]))
  return entries.map((entry) => ({
    id: entry.id,
    point: snapshot(entry, { scores, titles, chapter }),
  }))
}

// Store changes, not repeated copies. The next point ends the previous interval.
export async function replay(
  rows: Theory[],
  chapters: number[],
  edition: Edition = 'current',
): Promise<Archive> {
  const series: Archive['series'] = Object.create(null)
  const signatures = new Map<string, string>()
  let through = 0
  for (const chapter of chapters) {
    if (!Number.isSafeInteger(chapter) || chapter <= through)
      throw new Error('Invalid chapter order')
    through = chapter
    for (const { id, point } of await replayChapter(rows, { through, series }, edition)) {
      const signature = JSON.stringify({ ...point, chapter: 0 })
      if (signatures.get(id) === signature) continue
      signatures.set(id, signature)
      const points = (series[id] ??= [])
      points.push(point)
    }
  }
  return { through, series }
}

export async function buildHistory() {
  const catalogue = await readDataFile<{ number: number }[]>('chapters/chapters.json')
  const chapters = catalogue
    .map((row) => row.number)
    .filter((n) => n >= 359)
    .sort((a, b) => a - b)
  return replay(theories, chapters)
}

function evidence(point?: Snapshot) {
  return point?.assessment.claims.flatMap((claim) => claim.evidence) ?? []
}

function difference(left?: Snapshot, right?: Snapshot) {
  const other = new Set(evidence(right).map((item) => JSON.stringify(item)))
  return evidence(left).filter((item) => !other.has(JSON.stringify(item)))
}

function change(point: Snapshot, prior?: Snapshot) {
  const { chapter, version, assessment, prerequisites, direct } = point
  const { score, verdict } = assessment
  const previous = prior?.assessment.score
  const delta =
    score !== null && previous != null && prior?.version === version ? score - previous : null
  return {
    chapter,
    version,
    score,
    verdict,
    delta,
    direct,
    prerequisites,
    added: difference(point, prior),
    removed: difference(prior, point),
  }
}

export function historyAt(archive: Archive, entry: Entry, chapter: number) {
  if (chapter > archive.through) throw new Error('Theory history is stale')
  const points = (archive.series[entry.id] ?? []).filter((point) => point.chapter <= chapter)
  const current = points.at(-1)
  if (!current || current.version !== entry.previous.length + 1)
    throw new Error('Missing theory revision')
  const history = points.map((point, i) => change(point, points[i - 1])).reverse()
  return { ...entry, assessment: current.assessment, history }
}
