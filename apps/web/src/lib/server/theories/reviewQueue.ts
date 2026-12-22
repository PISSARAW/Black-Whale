import {
  compareWorld,
  coverage,
  evaluateWorld,
  type Evaluation,
  type WorldAudit,
} from './feasibility/audit'
import { reassess } from './reassessment'
import { review420 } from './review420'
import { theoryPath } from './paths'
import { atomicHypothesesAt } from './atomicHypotheses'
import { decisions } from './atomicDecisions'
import { comparisons } from './crosschecks'
import { plans } from './feasibility/plans'
import { checks } from './feasibility/checks'
import { readingAt } from './hypothesisReviews'
import { registryAt, type Theory } from './registry'
import type { Archive } from './history'
import { criteria, matchScene, prepare, reviewData, scenesFor, type Scene } from './reviewScenes'

type Entry = ReturnType<typeof registryAt>[number]
type Atom = ReturnType<typeof atomicHypothesesAt>[number]
type Signal = {
  kind:
    | 'world'
    | 'observation'
    | 'scene'
    | 'pair'
    | 'anchor'
    | 'reading'
    | 'decision'
    | 'rating'
    | 'assessment'
    | 'related'
    | 'requires'
  source?: { key: string; title: string; href: string }
  actors?: string[]
  terms?: string[]
  via?: string
  relation?: string
}
type Context = {
  world?: WorldAudit
  chapter: number
  archive: Archive
  scenes: ReturnType<typeof prepare>[]
}

function sceneSignals(
  target: ReturnType<typeof criteria>,
  context: Context,
  events: string[] = [],
) {
  const signals: Signal[] = []
  for (const scene of context.scenes) {
    const { key, title, href } = scene
    const source = { key, title, href }
    if (events.includes(key)) {
      signals.push({ kind: 'anchor', source })
      continue
    }
    const match = matchScene(target, scene)
    if (match) signals.push({ kind: 'scene', source, ...match })
  }
  return signals
}

function snapshots(entry: Entry, context: Context) {
  const points = (context.archive.series[entry.id] ?? []).filter(
    (p) => p.chapter <= context.chapter && p.version === entry.previous.length + 1,
  )
  const now = points.at(-1)
  if (now?.chapter !== context.chapter) return {}
  return { now: now.assessment, before: points.at(-2)?.assessment }
}
function changed(entry: Entry, context: Context, id?: string) {
  const { now, before } = snapshots(entry, context)
  if (!now || !before) return false
  if (id)
    return (
      JSON.stringify(now.credibility?.ratings[id]) !==
      JSON.stringify(before.credibility?.ratings[id])
    )
  return (
    before.score !== now.score ||
    before.verdict !== now.verdict ||
    JSON.stringify(before.claims) !== JSON.stringify(now.claims)
  )
}

function worldSignals(context: Context, id: string): Signal[] {
  const row = context.world?.get(id)
  if (!row) return []
  const signals: Signal[] = row.observations.map(({ actors, terms, ...source }) => ({
    kind: 'observation',
    source,
    actors,
    terms,
  }))
  if (row.changed) signals.push({ kind: 'world' })
  return signals
}
function atomSignals(entry: Entry, atom: Atom, context: Context) {
  const actors = entry.current.hypotheses.find((h) => h.id === atom.parentId)?.actors ?? []
  const target = criteria(atom.claim.en + ' ' + atom.test.en, actors)
  const rule = checks[plans[atom.id]]
  const signals = sceneSignals(target, context, rule?.events)
  if (changed(entry, context, atom.id)) signals.push({ kind: 'rating' })
  signals.push(...worldSignals(context, atom.id))
  addAnchors(signals, context, atom.id)
  return signals
}
function addAnchors(signals: Signal[], context: Context, id: string) {
  const rule = checks[plans[id]]
  const review = readingAt(id, context.chapter)
  if (review?.chapters.includes(context.chapter)) signals.push({ kind: 'reading' })

  for (const row of decisions.filter((d) => d.id === id && d.chapter === context.chapter)) {
    signals.push({ kind: 'decision', via: row.eventId })
  }
  if (rule?.kind === 'scan' && rule.args.length >= 2) {
    for (const scene of context.scenes) {
      if (rule.args.every((id) => scene.actors.includes(id)))
        signals.push({
          kind: 'pair',
          source: { key: scene.key, title: scene.title, href: scene.href },
          actors: rule.args,
        })
    }
  }
}

function inspect(entry: Entry, context: Context) {
  const atoms = atomicHypothesesAt(entry, context.chapter).map((atom) => ({
    ...atom,
    signals: atomSignals(entry, atom, context),
  }))
  const signals: Signal[] = []
  if (changed(entry, context)) signals.push({ kind: 'assessment' })
  for (const h of entry.current.hypotheses) {
    const target = criteria(h.claim.en + ' ' + h.test.en, h.actors)
    for (const scene of context.scenes) {
      if (h.actors.length >= 2 && h.actors.every((a) => scene.actors.includes(a))) {
        const { key, title, href } = scene
        signals.push({ kind: 'pair', source: { key, title, href }, actors: h.actors })
      }
    }
    for (const hit of sceneSignals(target, context)) {
      if (!signals.some((s) => s.source?.key === hit.source?.key)) signals.push(hit)
    }
  }
  return {
    id: entry.id,
    title: entry.current.title,
    requires: entry.current.requires ?? [],
    atoms,
    signals,
  }
}
type Candidate = ReturnType<typeof inspect>

// Expand only from primary signals, never from a neighbour of a neighbour.
function related(rows: Candidate[]) {
  const points = new Map(rows.flatMap((r) => r.atoms.map((a) => [a.id, a] as const)))
  const direct = new Set([...points.values()].filter((a) => a.signals.length).map((a) => a.id))
  const parents = new Set(
    rows.filter((r) => r.signals.length || r.atoms.some((a) => direct.has(a.id))).map((r) => r.id),
  )
  function link(id: string, via: string, relation: string) {
    if (!direct.has(id) && direct.has(via))
      points.get(id)?.signals.push({ kind: 'related', via, relation })
  }
  for (const [left, kind, right] of comparisons) {
    link(left, right, kind)
    if (kind !== 'requires') link(right, left, kind)
  }
  for (const row of rows) {
    for (const via of row.requires)
      if (parents.has(via)) row.signals.push({ kind: 'requires', via })
  }
}
function rank(signals: Signal[]) {
  if (
    signals.some((s) =>
      ['assessment', 'decision', 'rating', 'reading', 'anchor', 'world'].includes(s.kind),
    )
  )
    return 1
  if (signals.some((s) => s.source)) return 2
  return 3
}

function assessmentAt420(archive: Archive, id: string) {
  return archive.series[id]?.filter((p) => p.chapter <= 420).at(-1)?.assessment
}
function reviewResult(context: Context, id: string, target: { signals: Signal[]; atom?: string }) {
  if (context.chapter > 420)
    return reassess(context.archive.series[id] ?? [], context.chapter, target)
  return editorial(context, id, target.atom)
}
function editorial(context: Context, id: string, atom?: string) {
  if (context.chapter !== 420) return null
  const note = review420[atom ?? id]
  const assessment = assessmentAt420(context.archive, id)
  const after = atom ? assessment?.credibility?.ratings[atom]?.score : assessment?.score
  return note && after != null ? { ...note, after } : null
}

export function scanChapter(
  theories: Theory[],
  context: Omit<Context, 'scenes'> & { scenes: Scene[] },
) {
  const { chapter, archive } = context
  if (chapter < 420) return null
  if (!Number.isSafeInteger(chapter)) throw new Error('Invalid review chapter')
  if (chapter > archive.through) throw new Error('Theory history is stale')
  const prepared = { world: context.world, chapter, archive, scenes: context.scenes.map(prepare) }
  const rows = registryAt(theories, chapter).map((entry) => inspect(entry, prepared))
  related(rows)
  const candidates = rows
    .map(({ id, title, atoms, signals }) => {
      const flagged = atoms.filter((a) => a.signals.length)
      const triggers = [...signals, ...flagged.flatMap((a) => a.signals)]
      const priority = rank(triggers)
      return {
        id,
        title,
        priority,
        href: theoryPath(id) + '?chapter=' + chapter,
        signals,
        outcome: reviewResult(prepared, id, {
          signals: triggers,
        }),
        atoms: flagged.map((a) => ({
          ...a,
          world: context.world?.get(a.id),
          outcome: reviewResult(prepared, id, { signals: a.signals, atom: a.id }),
        })),
      }
    })
    .filter((r) => r.signals.length || r.atoms.length)
    .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id, 'en'))
  return {
    chapter,
    world: context.world ? coverage(context.world) : undefined,
    scenes: context.scenes.length,
    theories: rows.length,
    hypotheses: rows.reduce((n, r) => n + r.atoms.length, 0),
    flagged: candidates.reduce((n, r) => n + r.atoms.length, 0),
    candidates,
  }
}

export async function reviewsAt(theories: Theory[], archive: Archive, chapter: number) {
  if (chapter < 420) return null
  const { chapters, events } = await reviewData()
  const visible = chapters
    .filter((c) => c.number >= 420 && c.number <= chapter)
    .sort((a, b) => a.number - b.number)
  const row = visible.at(-1)
  if (row?.number !== chapter) return null
  const prior = visible.at(-2)
  const before = prior ? await evaluateWorld(theories, archive, prior.number) : []
  const world = compareWorld(await evaluateWorld(theories, archive, chapter), before)
  return scanChapter(theories, { archive, chapter, world, scenes: scenesFor(row, events) })
}

export async function reviewBatch(
  theories: Theory[],
  archive: Archive,
  record?: (chapter: number, audit: WorldAudit) => void,
) {
  const { chapters, events } = await reviewData()
  const reports = []
  let before: Evaluation = []
  for (const row of chapters
    .filter((c) => c.number >= 420 && c.number <= archive.through)
    .sort((a, b) => a.number - b.number)) {
    const chapter = row.number
    const current = await evaluateWorld(theories, archive, chapter)
    const world = compareWorld(current, before)
    record?.(chapter, world)
    reports.push(
      scanChapter(theories, { archive, chapter, world, scenes: scenesFor(row, events) })!,
    )
    before = current
  }
  return reports
}
