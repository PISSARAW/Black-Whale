import { parsePathname } from '$lib/i18n/config'
import { tabs, type Section } from './sections'

export interface View {
  tier?: string | null
  space?: string | null
  chapter?: number | null
}

const pages: Record<string, Section> = {
  characters: 'character',
  abilities: 'ability',
  'nen-archive': 'ability',
  relationships: 'faction',
  cinema: 'film',
  events: 'event',
  timeline: 'event',
  chapters: 'chapter',
  ship: 'place',
  tour: 'place',
  arena: 'game',
  hunt: 'game',
  infiltration: 'game',
  strategy: 'game',
  fighting: 'game',
  investigation: 'game',
  questions: 'page',
  guide: 'page',
  journeys: 'page',
}

export function validNavigation(value: unknown) {
  if (typeof value !== 'string' || value.length > 180) return ''
  const parts = value.match(/^([a-z]*)(?::[a-z0-9_-]+)?\|(?:[1-5](?:-[ABC])?)?\|(?:[1-9]\d{0,3})?$/)
  if (!parts || (parts[1] && !tabs.some((tab) => tab === parts[1]))) return ''
  return value === '||' ? '' : value
}

function deckCode(tier: string | null | undefined) {
  if (!tier) return ''
  const code = tier.replace(/^tier-/, '').toUpperCase()
  // The main plan of each subdivided tier is its A deck.
  return /^tier-[1345]$/.test(tier) ? code + '-A' : code
}

function pageKey(path: string, space: string | null) {
  const [, root, slug] = path.split('/')
  const section = Object.hasOwn(pages, root) ? pages[root] : ''
  if ((root === 'tour' || root === 'ship') && space) return 'place:' + space
  if (slug && ['characters', 'abilities', 'events', 'chapters', 'cinema'].includes(root))
    return section + ':' + slug
  return section
}

function chapterOf(url: URL, path: string) {
  return (
    path.match(/^\/chapters\/(\d+)\/?$/)?.[1] ??
    url.hash.match(/^#chapter-(\d+)$/)?.[1] ??
    url.searchParams.get('chapter') ??
    ''
  )
}

function shipView(params: URLSearchParams, view: View) {
  const space =
    view.space === undefined ? (params.get('space') ?? params.get('location')) : view.space
  const tier = view.tier === undefined ? (params.get('tier') ?? params.get('deck')) : view.tier
  return { space, deck: deckCode(tier) }
}

// Only pass catalogue identifiers, never the URL, free-text filters or history.
export function navigationKey(url: URL, view: View = {}) {
  const { path } = parsePathname(url.pathname)
  const params = url.searchParams
  if (path === '/results') return validNavigation(params.get('nav'))
  const ship = path === '/tour' || path === '/ship'
  const { space, deck } = ship ? shipView(params, view) : { space: null, deck: '' }
  const key = pageKey(path, space)
  const chapter = view.chapter ?? chapterOf(url, path)
  return validNavigation([key, deck, chapter].join('|'))
}
