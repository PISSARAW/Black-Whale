import { fullReview } from './longAnalysis'
import { enqueue, progress } from './jobs'
import { createHash } from 'node:crypto'
import { fail } from '@sveltejs/kit'
import type { TheoryCandidate } from '@black-whale/database'
import { getPrisma } from '../db'
import { analysisConfig, analyze, review } from './analysis'
import { latest } from './archive'
import type { Config } from './sources'

function version(row: TheoryCandidate) {
  return createHash('sha256')
    .update(row.createdAt.toISOString())
    .update(JSON.stringify(row.analysis))
    .digest('hex')
}
export function present(row: TheoryCandidate, cap: number) {
  const { analysis, ...item } = row
  const report = fullReview(analysis, cap)
  return {
    ...item,
    version: version(row),
    report,
    job: progress(row.key),
    draft: report ? null : review(analysis, cap),
  }
}

async function save(row: TheoryCandidate, analysis: string | null) {
  const db = await getPrisma()
  const { key, state, createdAt, analysis: previous } = row
  const result = await db.theoryCandidate.updateMany({
    where: { key, state, createdAt, analysis: previous },
    data: { analysis },
  })
  return result.count === 1
}

function validInput(text: string, chapter: number, cap: number) {
  return (
    text.length > 0 &&
    text.length <= 3000 &&
    Number.isInteger(chapter) &&
    chapter >= 359 &&
    chapter <= cap
  )
}

function matches(row: TheoryCandidate, form: FormData) {
  return row.state === form.get('from') && version(row) === form.get('version')
}

export async function editDraft(form: FormData, cap: number) {
  const key = String(form.get('key'))
  const db = await getPrisma()
  const row = await db.theoryCandidate.findUnique({ where: { key } })
  if (!row || !matches(row, form)) return fail(409, { stale: true })
  if (form.get('draft') === 'erase') {
    // A non-null empty marker keeps the next automatic pass from recreating an erased draft.
    if (!(await save(row, ''))) return fail(409, { stale: true })
    return { ok: true }
  }
  if (form.get('draft') === 'full') {
    const chapter = Number(form.get('chapter'))
    if (chapter > cap) return fail(400, { key, issue: 'Chapitre au-delà de votre limite.' })
    return enqueue({ row, chapter, form }, save)
  }
  return generateDraft(form, cap, row)
}

async function generateDraft(form: FormData, cap: number, row: TheoryCandidate) {
  const key = row.key
  const config = analysisConfig(process.env)
  const chapter = Number(form.get('chapter'))
  const text = String(form.get('text') ?? '').trim()
  if (!config || row.state === 'dismissed' || !validInput(text, chapter, cap))
    return fail(400, { key, issue: 'Vérifiez le texte, le modèle et le chapitre autorisé.' })
  try {
    const draft = await analyze(config, text, chapter)
    if (!(await save(row, draft))) return fail(409, { stale: true })
    return { ok: true }
  } catch {
    return fail(503, {
      key,
      issue: 'Analyse indisponible ou réponse non vérifiable. Le brouillon précédent reste intact.',
    })
  }
}

export async function automatic(env: Config) {
  const config = analysisConfig(env)
  if (!config || env.THEORY_AI_AUTO !== 'true') return ''
  const db = await getPrisma()
  const pending = await db.theoryCandidate.findMany({
    where: {
      state: 'pending',
      analysis: null,
      platform: { in: ['YouTube', 'Reddit'] },
      title: { not: '' },
    },
    orderBy: [{ createdAt: 'desc' }, { key: 'asc' }],
    take: 5,
  })
  let saved = 0
  for (const row of pending) {
    try {
      const draft = await analyze(config, row.title, latest)
      if (await save(row, draft)) saved++
    } catch {
      continue
    }
  }
  return 'IA ' + saved + '/' + pending.length
}
