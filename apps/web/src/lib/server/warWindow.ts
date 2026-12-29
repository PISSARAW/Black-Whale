import { journalEntry } from './warJournal'
import { hideoutClues } from './hideout'
import { loadReadingKnowledgeGraph } from './reading-knowledge'
import { loadReading, loadParallelTimeline } from './reading'
import { parallelLanes } from '$lib/reading/storylines'
import { foldSearch } from '$lib/search/text'
import { network } from './warNetwork'
import { dossiers } from './warDossiers'
import { council, type WindowFilters } from './warPeople'
import type { WarTab } from '$lib/war/tabs'

async function reading(filters: WindowFilters) {
  const { chapter, locale, since } = filters
  const readings = await Promise.all(parallelLanes.map((id) => loadReading(id, chapter, locale)))
  return readings.flatMap((story, i) => {
    if (!story) return []
    const chapters = story.chapters.filter((step) => step.number >= since)
    if (!chapters.length) return []
    return [{ id: parallelLanes[i], title: story.title, chapters }]
  })
}

async function knowledge(filters: WindowFilters) {
  const graph = await loadReadingKnowledgeGraph(filters.chapter, filters.locale, {
    story: null,
    actor: null,
  })
  const actor = graph.actors.find((a) => a.id === filters.actor)?.id ?? ''
  const unavailable = !!filters.actor && !actor
  if (unavailable) return { actor, actors: graph.actors, facts: [], reader: [], unavailable }
  const query = foldSearch(filters.query)
  const facts = graph.facts.flatMap((node) => {
    const edges = node.edges.filter(
      (e) =>
        e.chapter >= filters.since &&
        (!actor || e.actor.id === actor) &&
        foldSearch([e.actor.name, e.fact, node.label].join(' ')).includes(query),
    )
    return edges.length ? [{ id: node.id, label: node.label, edges }] : []
  })
  const reader = actor
    ? []
    : graph.reader.filter((e) => e.chapter >= filters.since && foldSearch(e.fact).includes(query))
  return { actor, actors: graph.actors, facts, reader, unavailable }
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
      const rows = await loadParallelTimeline(chapter, locale)
      return {
        view,
        stories: (await reading(filters)).map((story) => ({
          ...story,
          chapters: story.chapters.map((step) => ({
            ...step,
            journal: journalEntry(step, story.id, filters),
          })),
        })),
        crossings: rows.filter((r) => r.chapter >= since).flatMap((r) => r.crossings),
      }
    }
  }
}
