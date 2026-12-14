import type { Locale } from '$lib/i18n/config'

export const MORENA_STORY = 'morena-borksen'

export const storylines = {
  [MORENA_STORY]: { first: 407, en: 'Morena’s negotiation', fr: 'La négociation de Morena' },
  'nen-classes': { first: 368, en: 'Nen classes', fr: 'Cours de Nen' },
  'mafia-war': { first: 371, en: 'Mafia war', fr: 'Guerre des mafias' },
} as const

export type Storyline = keyof typeof storylines
export const parallelLanes = ['nen-classes', 'mafia-war', MORENA_STORY] as const
export type ReadingSelection = Storyline | 'parallel'

export function firstReadingChapter(selection: ReadingSelection) {
  return storylines[selection === 'parallel' ? parallelLanes[0] : selection].first
}

export function parallelTimelinePath(chapter?: number) {
  return chapter === undefined ? '/timeline/parallel' : `/timeline/parallel?chapter=${chapter}`
}
export function readingKnowledgePath(
  chapter?: number,
  filters?: { story?: Storyline | null; actor?: string },
) {
  const params = new URLSearchParams()
  if (chapter !== undefined) params.set('chapter', String(chapter))
  if (filters?.story) params.set('story', filters.story)
  if (filters?.actor) params.set('actor', filters.actor)
  const query = params.toString()
  return query ? `/knowledge?${query}` : '/knowledge'
}

const storyIds = Object.keys(storylines) as Storyline[]

export function parseStoryline(value: string | null): Storyline | null {
  return storyIds.find((id) => id === value) ?? null
}

export function recapPath(story: Storyline, chapter?: number) {
  const params = new URLSearchParams()
  if (story !== MORENA_STORY) params.set('story', story)
  if (chapter !== undefined) params.set('chapter', String(chapter))
  const query = params.toString()
  return query ? `/recap?${query}` : '/recap'
}

export function timelinePath(story: Storyline, chapter: number) {
  return `/timeline?story=${story}&chapter=${chapter}`
}

export function storylineLinks(locale: Locale, chapter: number | undefined) {
  return storyIds.map((id) => ({ id, label: storylines[id][locale], href: recapPath(id, chapter) }))
}
