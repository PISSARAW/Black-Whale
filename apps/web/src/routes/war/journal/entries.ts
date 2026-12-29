import type { PageData } from '../$types'
import type { Locale } from '$lib/i18n/config'
import { storylines } from '$lib/reading/storylines'
import { foldSearch } from '$lib/search/text'

export type Panel = Extract<PageData['panel'], { view: 'recap' }>
export type Entry = ReturnType<typeof journalEntries>[number]

export function journalEntries(panel: Panel, locale: Locale) {
  // Reverse the source sequence before the stable sort to keep the last scene
  // of each chapter first, including chapters with several scenes in one thread.
  return panel.stories
    .flatMap((story) =>
      story.chapters.map((step) => ({
        ...step,
        story: story.id,
        thread: storylines[story.id][locale],
        storyTitle: story.title,
      })),
    )
    .reverse()
    .sort((a, b) => b.number - a.number)
}

export function matches(entries: Entry[], query: string) {
  const words = foldSearch(query).split(' ')
  return entries.filter((entry) => {
    const { heading, topic, person, place, summary } = entry.journal
    const text = foldSearch(
      [
        entry.number,
        entry.title,
        entry.recap,
        entry.storyTitle,
        heading,
        topic,
        person,
        place,
        summary,
      ].join(' '),
    )
    return words.every((word) => text.includes(word))
  })
}
