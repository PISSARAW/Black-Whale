import { error } from '@sveltejs/kit'
import { publicText } from '$lib/i18n/publicText'
import type { Locale } from '$lib/i18n/config'
import { pageTranslations } from './localized-load'
import { readDataFile } from './data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'

const legacyEventIds = new Map([
  ['ch-406-halkenburg-s-body-dies', 'ch-404-halkenburg-s-body-dies'],
  [
    'ch-405-chrollo-searches-the-funeral-procession',
    'ch-406-chrollo-searches-the-funeral-procession',
  ],
])

export interface CuratedEvent {
  id: string
  chapter: number
  chapterTitle: string
  sequence: number
  title: string
  legacyTitles?: string[]
  summary?: string
  occurredAtLabel?: string
  occursOnBlackWhale?: boolean
  modifiedAt: string
  sources: { chapterId: string; note?: string }[]
}

function visible(event: CuratedEvent, limit?: number) {
  return event.chapter <= (limit ?? Infinity) && readableEvent(event.id, limit)
}

export async function eventSource(slug: string, limit?: number) {
  const events = await readDataFile<CuratedEvent[]>('events/events.json')
  const id = legacyEventIds.get(slug) ?? slug
  const event = events.find((item) => item.id === id)
  if (!event || !visible(event, limit)) error(404, 'Event not found')
  return event
}

export function translatedSource(event: CuratedEvent, locale: Locale) {
  const dictionary = pageTranslations([event.title, event.summary], locale)
  return {
    title: publicText(event.title, locale, dictionary),
    summary: event.summary && publicText(event.summary, locale, dictionary),
  }
}

export async function citationIndex(locale: Locale, limit?: number) {
  const events = await readDataFile<CuratedEvent[]>('events/events.json')
  const groups = new Map<number, { title: string; path: string }[]>()
  const records = events
    .filter((item) => visible(item, limit))
    .sort((a, b) => a.chapter - b.chapter || a.sequence - b.sequence)
  const dictionary = pageTranslations(
    records.map((item) => item.title),
    locale,
  )
  for (const item of records) {
    const group = groups.get(item.chapter) ?? []
    group.push({
      title: publicText(item.title, locale, dictionary),
      path: '/events/' + encodeURIComponent(item.id),
    })
    groups.set(item.chapter, group)
  }
  return Array.from(groups, ([chapter, entries]) => ({ chapter, entries }))
}
