import type { Revision } from './registry'

type Passage =
  | { kind: 'video' | 'transcript'; startSeconds: number; endSeconds?: number }
  | { kind: 'text' | 'description'; section: string }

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

function validPassage(passage: Passage, youtube: boolean) {
  switch (passage.kind) {
    case 'video':
    case 'transcript': {
      const { startSeconds, endSeconds } = passage
      return (
        youtube &&
        Number.isSafeInteger(startSeconds) &&
        startSeconds >= 0 &&
        (endSeconds === undefined ||
          (Number.isSafeInteger(endSeconds) && endSeconds > startSeconds))
      )
    }
    case 'description':
    case 'text':
      return youtube === (passage.kind === 'description') && !!passage.section.trim()
    default:
      return false
  }
}

export function validSourceArguments(row: Revision) {
  const ids = new Set<string>()
  for (const arg of row.sourceArguments ?? []) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(arg.id) || ids.has(arg.id)) return false
    ids.add(arg.id)
    if (!row.hypotheses.some((h) => h.id === arg.hypothesisId)) return false
    const source = row.sources.find((s) => s.url === arg.sourceUrl)
    if (!source || !validPassage(arg.passage, source.platform === 'YouTube')) return false
    if (!['support', 'objection', 'alternative'].includes(arg.stance)) return false
    if (![arg.premise, arg.reasoning].every((copy) => copy.fr.trim() && copy.en.trim()))
      return false
    const chapters = arg.chapters ?? []
    if (
      new Set(chapters).size !== chapters.length ||
      chapters.some((n) => !Number.isSafeInteger(n) || n < 1 || n > row.chapter)
    )
      return false
  }
  return true
}
