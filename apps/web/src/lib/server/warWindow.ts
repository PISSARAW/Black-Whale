import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { journalEntry } from './warJournal'
import { hideoutClues } from './hideout'
import { knowledge } from './warKnowledge'
import { loadReading, loadParallelTimeline } from './reading'
import { parallelLanes } from '$lib/reading/storylines'
import { network } from './warNetwork'
import { dossiers } from './warDossiers'
import { council, type WindowFilters } from './warPeople'
import type { WarTab } from '$lib/war/tabs'

async function reading(filters: WindowFilters) {
  const { chapter, locale, since } = filters
  const readings = await Promise.all(parallelLanes.map((id) => loadReading(id, chapter, locale)))
  return readings.flatMap((story, i) => {
    if (!story) return []
    const chapters = story.chapters.filter(
      (step) => step.number >= since && readableEvent(step.href.slice(8), chapter),
    )
    if (!chapters.length) return []
    return [{ id: parallelLanes[i], title: story.title, chapters }]
  })
}

export async function warView(view: WarTab, filters: WindowFilters) {
  const { chapter, locale, since } = filters
  switch (view) {
    case 'network':
      return { view, graph: await network(filters) }
    case 'knowledge':
      return { view, knowledge: await knowledge(filters) }
    case 'positions': {
      const { movementAtlas } = await import('./movementAtlas')
      return { view, positions: await movementAtlas(filters) }
    }
    case 'cases':
      return {
        view,
        files: await dossiers(filters, await hideoutClues(chapter, locale)),
      }
    case 'council':
      return { view, princes: await council(chapter, locale) }
    case 'recap': {
      const { publish } = await import('../../routes/war/journal/edition.server')
      const [rows, edition] = await Promise.all([
        loadParallelTimeline(chapter, locale),
        publish(filters),
      ])
      return {
        view,
        edition,
        stories: (await reading(filters)).map((story) => ({
          ...story,
          chapters: story.chapters.map((step) => ({
            ...step,
            journal: journalEntry(step, story.id, filters),
          })),
        })),
        crossings: rows
          .filter((r) => r.chapter >= since)
          .flatMap((r) => r.crossings)
          .filter(
            (pair) => readableEvent(pair.from.id, chapter) && readableEvent(pair.to.id, chapter),
          ),
      }
    }
  }
}
