import type { Locale } from '$lib/i18n/config'
import { voyageNotes } from './voyageNotes'
import { sceneLabel } from './voyage'
import type { SearchDocument } from './siteSearchRanking'

type Copy = Record<Locale, string>
type Source = { chapter: number; scene?: string }
type Resource = { path: string; after: number; answer: Copy }
type Entry = { id: string; question: Copy; query: Copy } & (
  { sources: Source[]; resource?: never } | { sources?: never; resource: Resource }
)
interface Topic {
  slug: string
  title: Copy
  questions: Entry[]
}
const files = import.meta.glob<Topic>('../../../../../data/reading/questions/*.json', {
  import: 'default',
  eager: true,
})
export const topics = Object.values(files)
export const topicPath = (slug: string) => '/questions/' + slug

export function readableFrom(entry: Entry) {
  return entry.resource?.after ?? Math.max(...entry.sources!.map((s) => s.chapter))
}

function answer(entry: Entry, locale: Locale) {
  if (entry.resource) return entry.resource.answer[locale]
  return entry.sources
    .map(({ chapter, scene }) => {
      if (!scene) return voyageNotes.get(chapter)![locale]
      const text = sceneLabel({ event: scene }, locale).trim()
      return /[.?!]$/.test(text) ? text : text + '.'
    })
    .join(' ')
}

function questionCard(entry: Entry, locale: Locale) {
  return {
    id: entry.id,
    question: entry.question[locale],
    answer: answer(entry, locale),
    chapters: [...new Set(entry.sources?.map((s) => s.chapter))],
    resource: entry.resource?.path,
  }
}

function visibleEntries(topic: Topic, limit?: number) {
  return topic.questions.filter((entry) => readableFrom(entry) <= (limit ?? Infinity))
}

export function questionIndex(locale: Locale, limit?: number) {
  return topics
    .flatMap((topic) => {
      const visible = visibleEntries(topic, limit)
      if (!visible.length) return []
      return [
        {
          title: topic.title[locale],
          path: topicPath(topic.slug),
          preview: visible[0].question[locale],
          count: visible.length,
          practical: Boolean(visible[0].resource),
          first: Math.min(...visible.map(readableFrom)),
        },
      ]
    })
    .sort((a, b) => a.first - b.first || a.title.localeCompare(b.title, locale))
}

export function questionTopic(slug: string, locale: Locale, limit?: number) {
  const topic = topics.find((t) => t.slug === slug)
  if (!topic) return null
  const entries = visibleEntries(topic, limit)
  if (!entries.length) return null
  return {
    title: topic.title[locale],
    path: topicPath(topic.slug),
    practical: Boolean(entries[0].resource),
    cards: entries.map((entry) => questionCard(entry, locale)),
  }
}

export function chapterQuestions(chapter: number, locale: Locale) {
  return topics.flatMap((topic) =>
    topic.questions
      .filter((entry) => entry.sources && readableFrom(entry) === chapter)
      .map((entry) => ({
        question: entry.question[locale],
        href: topicPath(topic.slug) + '#' + entry.id,
      })),
  )
}

export function questionDocuments(): SearchDocument[] {
  return topics.flatMap((topic) =>
    topic.questions.map((entry): SearchDocument => ({
      id: 'question:' + topic.slug + ':' + entry.id,
      kind: 'page',
      chapter: readableFrom(entry),
      title: entry.question.en,
      titleEn: entry.question.en,
      titleFr: entry.question.fr,
      aliases: [entry.query.fr, entry.query.en],
      href: topicPath(topic.slug) + '#' + entry.id,
      text: entry.query.en + ' ' + entry.query.fr,
      excerpt: answer(entry, 'en'),
      excerptFr: answer(entry, 'fr'),
      category: 'none',
      dated: true,
    })),
  )
}
