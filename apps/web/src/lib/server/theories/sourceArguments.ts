import type { Revision } from './registry'

type Passage =
  | { kind: 'video' | 'transcript' | 'timed-summary'; startSeconds: number; endSeconds?: number }
  | { kind: 'text' | 'description'; section: string; comment?: string }

/** A paraphrase of reasoning in the cited publication, never an editorial score. */
export interface SourceArgument {
  id: string
  hypothesisId: string
  stance: 'support' | 'objection' | 'alternative'
  premise: Revision['summary']
  reasoning: Revision['summary']
  sourceUrl: string
  passage: Passage
  /** Manga chapters cited by the author, not the site's independent checks. */
  chapters?: number[]
}

function validTime(passage: Extract<Passage, { startSeconds: number }>) {
  const { startSeconds, endSeconds } = passage
  return (
    Number.isSafeInteger(startSeconds) &&
    startSeconds >= 0 &&
    (endSeconds === undefined || (Number.isSafeInteger(endSeconds) && endSeconds > startSeconds))
  )
}

function validPassage(passage: Passage, youtube: boolean) {
  switch (passage.kind) {
    case 'video':
    case 'timed-summary':
    case 'transcript': {
      return youtube && validTime(passage)
    }
    case 'description':
    case 'text':
      return youtube === (passage.kind === 'description') && !!passage.section.trim()
    default:
      return false
  }
}

function complete(copy: Revision['summary']) {
  return !!copy.fr.trim() && !!copy.en.trim()
}

function validComment(id?: string) {
  return id === undefined || /^[a-z0-9]+$/.test(id)
}

export function validSourceArguments(row: Revision) {
  const review = row.redditReview
  if (review) {
    if (row.sources[0]?.platform !== 'Reddit') return false
    if (!validComment(review.comment)) return false
    if (review.note && !complete(review.note)) return false
    if (review.supplement && !validSupplement(row, review)) return false
  }
  return validPoints(row, row.sourceArguments ?? [], (arg) => {
    const source = row.sources.find((s) => s.url === arg.sourceUrl)
    if (
      'comment' in arg.passage &&
      arg.passage.comment !== undefined &&
      (source?.platform !== 'Reddit' || !validComment(arg.passage.comment))
    )
      return false
    return !!source && validPassage(arg.passage, source.platform === 'YouTube')
  })
}

function validSupplement(row: Revision, review: NonNullable<Revision['redditReview']>) {
  if (!review.supplement) return false
  const url = review.supplement[0]?.sourceUrl
  if (!review.note || !url || !/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(url))
    return false
  return validPoints(
    row,
    review.supplement,
    (p) => p.sourceUrl === url && p.passage.kind === 'transcript' && validTime(p.passage),
  )
}

function validPoints(
  row: Revision,
  points: SourceArgument[],
  matches: (arg: SourceArgument) => boolean,
) {
  const ids = new Set<string>()
  for (const arg of points) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(arg.id) || ids.has(arg.id)) return false
    ids.add(arg.id)
    if (!row.hypotheses.some((h) => h.id === arg.hypothesisId)) return false
    if (!matches(arg)) return false
    if (!['support', 'objection', 'alternative'].includes(arg.stance)) return false
    if (![arg.premise, arg.reasoning].every(complete)) return false
    if (!validChapters(arg.chapters ?? [], row.chapter)) return false
  }
  return true
}

function validChapters(chapters: number[], limit: number) {
  if (
    new Set(chapters).size !== chapters.length ||
    chapters.some((n) => !Number.isSafeInteger(n) || n < 1 || n > limit)
  )
    return false
  return true
}
