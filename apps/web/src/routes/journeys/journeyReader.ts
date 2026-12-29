import { foldSearch } from '$lib/search/text'
import type { PageData } from './$types'
export type Journey = PageData['journeys'][number]
export const formats = ['all', 'view', 'film', 'game'] as const
export type Format = (typeof formats)[number]
export type Filters = { q: string; format: Format }

export function readFilters(
  params: URLSearchParams,
  available: readonly Format[] = formats,
): Filters {
  return {
    q: params.get('q') ?? '',
    format: available.find((v) => v === params.get('format')) ?? 'all',
  }
}

export function journeyUrl(href: string, filters: Filters, step = 0) {
  const search = new URLSearchParams()
  if (filters.q) search.set('q', filters.q)
  if (filters.format !== 'all') search.set('format', filters.format)
  if (step > 0) search.set('step', String(step + 1))
  return href + (search.size ? '?' + search : '')
}

export function selectedStage(item: Journey, value: string | null) {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 && n <= item.stages.length ? n - 1 : 0
}

export function searchable(item: Journey) {
  return foldSearch(
    [
      item.title,
      item.focus,
      item.person,
      item.character,
      item.place,
      item.chapter,
      item.ability,
      item.film,
      item.game,
      item.question,
      ...item.stages.flatMap((s) => [s.title, s.text, s.place]),
    ].join(' '),
  )
}

export function matching(items: Journey[], filters: Filters) {
  const words = foldSearch(filters.q).split(' ')
  return items.filter((item) => {
    if (filters.format !== 'all' && !item.paths[filters.format]) return false
    const text = searchable(item)
    return words.every((w) => text.includes(w))
  })
}

function adaptations(item: Journey, fr: boolean) {
  const film = item.project ? (fr ? 'Projet de film' : 'Film project') : 'Film'
  return {
    title: fr ? 'Créations de fans' : 'Fan adaptations',
    links: [
      [item.paths.film, film + ' · ' + item.film],
      [item.paths.game, (fr ? 'Jeu' : 'Game') + ' · ' + item.game],
    ],
  }
}

export function resources(item: Journey, fr: boolean) {
  const { paths } = item
  const groups = [
    {
      title: fr ? 'Dans le manga' : 'In the manga',
      links: [
        [paths.chapter, (fr ? 'Chapitre ' : 'Chapter ') + item.chapter],
        [paths.event, fr ? 'Fiche de l’événement' : 'Event dossier'],
        [paths.person, item.person],
        [paths.ability, 'Nen · ' + item.ability],
        [item.brief?.href, item.brief?.title],
      ],
    },
    adaptations(item, fr),
    {
      title: fr ? 'Simulations' : 'Simulations',
      links: [
        [paths.simulation, fr ? 'Modifier le cours des événements' : 'Change the course of events'],
        [paths.scenario, fr ? 'Réactions politiques' : 'Political reactions'],
      ],
    },
  ]
  return groups
    .map((g) => ({
      title: g.title,
      links: g.links.flatMap(([path, name]) => (path && name ? [{ path, name }] : [])),
    }))
    .filter((g) => g.links.length)
}
