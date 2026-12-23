import type { Revision } from './registry'
import { editorialNotes } from './editorialNotes'

const references = {
  thirdMan: {
    label: 'KevinDurantsDurag · The Third Man',
    url: 'https://www.reddit.com/r/HunterXHunter/comments/1xysd3m/crack_theory_the_third_man/',
  },
  chaR: {
    label: 'Straight_Eye_5796 · Luzurus',
    url: 'https://www.reddit.com/r/HunterXHunter/comments/1wwnrwx/do_you_guys_buy_this_theory_that_prince_luzurus/',
  },
  matsuri: { label: 'Matsuri++ · note', url: 'https://note.com/matsur1/n/n4ff39d9f9239' },
  reddit: {
    label: 'N-Man · Reddit',
    url: 'https://www.reddit.com/r/HunterXHunter/comments/1v88vq8/luzkenburg_theory_415/',
  },
  drake: {
    label: 'VoraciousDrake · 419',
    url: 'https://voraciousdrake.wordpress.com/2026/08/27/hxh-419-practice/comment-page-1/',
  },
  viz: {
    label: 'VIZ · 419',
    url: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-419/chapter/51146',
  },
  sheila: {
    label: 'Reddit · The True Face of Pariston',
    url: 'https://www.reddit.com/r/HunterXHunter/comments/6jzwyo/theory_the_true_face_of_pariston_the_kurta_clan/',
  },
}
type Copy = Revision['summary']
type Note = {
  since: number
  title: Copy
  reading: Copy
  limit: Copy
  refs?: (keyof typeof references)[]
}
export type ReviewIndex = Record<string, { url: string; notes: Note[] }>

// Only return visible notes. Never attach later interpretations to the original
// publication, the score, or a revision that has not been reviewed.
export function editorialReviewAt(
  entry: { id: string; current: Revision; previous: Revision[] },
  chapter: number,
) {
  if (
    !Object.hasOwn(editorialNotes, entry.id) ||
    entry.previous.length ||
    !Number.isSafeInteger(chapter) ||
    chapter < entry.current.chapter
  )
    return null
  const review = editorialNotes[entry.id]
  if (review.url !== entry.current.sources[0].url) return null
  const notes = review.notes
    .filter((note) => note.since <= chapter)
    .map(({ refs, ...note }) => ({ ...note, links: (refs ?? []).map((key) => references[key]) }))
  if (!notes.length) return null
  const origin: 'post' | 'summary' | 'parallel' =
    entry.current.sources[0].platform === 'Reddit'
      ? 'post'
      : entry.current.sourceArguments?.some((arg) => arg.passage.kind === 'timed-summary')
        ? 'summary'
        : 'parallel'
  return { origin, notes }
}
export type EditorialReviewData = NonNullable<ReturnType<typeof editorialReviewAt>>
