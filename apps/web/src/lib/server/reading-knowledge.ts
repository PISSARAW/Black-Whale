import type { Locale } from '$lib/i18n/config'
import { parallelLanes, type Storyline } from '$lib/reading/storylines'
import { readDataFile } from './data-files'
import { visibleReadingKnowledge } from './reading'

type Edge = Awaited<ReturnType<typeof visibleReadingKnowledge>>[number]
type ObserverEdge = Edge & { actor: NonNullable<Edge['actor']> }

interface FactNode {
  id: string
  label: string
  edges: ObserverEdge[]
}

function observerEdges(edges: Edge[]): ObserverEdge[] {
  return edges.filter((edge): edge is ObserverEdge => edge.actor !== null)
}

function factsFor(edges: ObserverEdge[], shared: Record<string, string>) {
  const nodes = new Map<string, FactNode>()
  for (const edge of edges) {
    const id = edge.factId ?? edge.id
    const node = nodes.get(id)
    if (node) {
      node.edges.push(edge)
      continue
    }

    const label = edge.factId ? shared[edge.factId] : edge.fact
    if (!label) throw new Error(`Missing shared reading fact: ${id}`)
    nodes.set(id, { id, label, edges: [edge] })
  }
  return [...nodes.values()]
}

export async function loadReadingKnowledgeGraph(
  chapter: number,
  locale: Locale,
  filters: { story: Storyline | null; actor: string | null },
) {
  const stories: readonly Storyline[] = filters.story ? [filters.story] : parallelLanes
  const [sources, shared] = await Promise.all([
    Promise.all(stories.map((story) => visibleReadingKnowledge(story, chapter, locale))),
    readDataFile<Record<string, Record<Locale, string>>>('reading/shared-facts.json'),
  ])
  const edges = sources.flat().sort((a, b) => a.chapter - b.chapter)
  const observed = observerEdges(edges)
  const actors = [...new Map(observed.map(({ actor }) => [actor.id, actor])).values()].sort(
    (a, b) => a.name.localeCompare(b.name, locale),
  )
  const actor = actors.find(({ id }) => id === filters.actor)?.id ?? null
  const visible = actor ? observed.filter((edge) => edge.actor.id === actor) : observed
  const localized = Object.fromEntries(
    Object.entries(shared).map(([id, label]) => [id, label[locale]]),
  )

  return {
    actor,
    actors,
    facts: factsFor(visible, localized),
    reader: actor ? [] : edges.filter(({ actor }) => actor === null),
  }
}
