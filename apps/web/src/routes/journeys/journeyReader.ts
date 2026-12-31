import { foldSearch } from '@black-whale/archive/search/text'
import type { PageData } from './$types'
export type Journey = PageData['journeys'][number]
export type Stage = Journey['stages'][number]
export type Mode = 'scene' | 'map' | '3d'
export const formats = ['all', 'view', 'film', 'game'] as const
export type Format = (typeof formats)[number]
export type Filters = { q: string; format: Format; view?: Mode; follow?: string }

export function readFilters(
  params: URLSearchParams,
  available: readonly Format[] = formats,
): Filters {
  const view = params.get('view')
  const follow = params.get('follow')
  return {
    q: params.get('q') ?? '',
    format: available.find((v) => v === params.get('format')) ?? 'all',
    ...(view === 'map' || view === '3d' ? { view } : {}),
    ...(follow ? { follow } : {}),
  }
}

export function journeyUrl(href: string, filters: Filters, step = 0) {
  const search = new URLSearchParams()
  if (filters.q) search.set('q', filters.q)
  if (filters.format !== 'all') search.set('format', filters.format)
  if (step > 0) search.set('step', String(step + 1))
  if (filters.view && filters.view !== 'scene') search.set('view', filters.view)
  if (filters.follow) search.set('follow', filters.follow)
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
      ...item.stages.flatMap((s) => [
        s.chapter,
        s.title,
        s.text,
        s.place,
        ...s.people.map((p) => p.name),
      ]),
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

export function resources(item: Journey, fr: boolean, stage?: Stage) {
  if (stage && stage.chapter !== item.chapter)
    return [
      {
        title: fr ? 'Dans le manga' : 'In the manga',
        links: [
          {
            path: '/chapters/' + stage.chapter,
            name: (fr ? 'Chapitre ' : 'Chapter ') + stage.chapter,
          },
          { path: stage.timeline, name: stage.title },
        ],
      },
    ]
  return storyResources(item, fr)
}
function storyResources(item: Journey, fr: boolean) {
  const { paths } = item
  const groups = [
    {
      title: fr ? 'Dans le manga' : 'In the manga',
      links: [
        [paths.chapter, (fr ? 'Chapitre ' : 'Chapter ') + item.chapter],
        [paths.view, fr ? 'Point de vue du chapitre en 3D' : 'Chapter viewpoint in 3D'],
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

export function scenePhoto(s: Stage, who?: string) {
  const hidden = s.cast.people.some((p) => p.witness && who && p.witness !== who)
  return hidden ? s.photo.replace('.webp', '-class.webp') : s.photo
}
