export type Copy = { en: string; fr: string }
export type Source = {
  originalTitle?: string
  credit?: Copy
  author: string
  published: string
  url: string
} & (
  | { platform: 'YouTube' | 'Reddit' | 'X' | 'note' | 'Forums Mangas France' }
  | { platform: 'Discord'; publicationApproved: true }
)

export interface Revision {
  /** Other theories that must hold for this revision to be true. */
  requires?: string[]
  chapter: number
  topic?: Copy
  title: Copy
  summary: Copy
  sources: Source[]
  sourceArguments?: SourceArgument[]
  redditReview?: { comment?: string; note?: Copy; supplement?: SourceArgument[] }
  hypotheses: { id: string; claim: Copy; test: Copy; actors: string[] }[]
}

export interface Theory {
  id: string
  versions: Revision[]
}

export type Passage =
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
