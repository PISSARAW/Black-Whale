import { parsePathname } from '$lib/i18n/config'
import { MORENA_STORY, parseStoryline } from '$lib/reading/storylines'
import { navigationKey } from './navigation'
import { pageIds } from './pageCatalog'
import { remember, rememberVisit } from './recent'

function warPage(url: URL) {
  const view = url.searchParams.get('view')
  if (view === 'cases' && url.hash) return 'case:' + url.hash.slice(1)
  const id = 'page:/war?view=' + view
  return pageIds.has(id) ? id : 'page:/war'
}

function recapPage(params: URLSearchParams) {
  const story = parseStoryline(params.get('story'))
  if (story) return 'story:' + story
  return params.has('chapter') && !params.has('story') ? 'story:' + MORENA_STORY : 'page:/recap'
}

// Only stable catalogue identifiers. Never store the full URL or arbitrary parameters.
function destination(path: string, url: URL) {
  const topic = path.match(/^\/questions\/([a-z0-9_-]+)$/)
  if (topic && /^#q\d+$/.test(url.hash)) return 'question:' + topic[1] + ':' + url.hash.slice(1)
  if (path.startsWith('/journeys/')) return 'journey:' + path.slice('/journeys/'.length)
  if (path === '/war') return warPage(url)
  if (path === '/recap') return recapPage(url.searchParams)
  if (path === '/tour' && url.searchParams.get('world') === 'free') return 'page:/tour?world=free'
  return 'page:' + path
}

export function recordPage(url: URL) {
  const path = parsePathname(url.pathname).path.replace(/\/$/, '') || '/'
  if (path === '/results') return
  rememberVisit(navigationKey(url))
  remember(destination(path, url))
}
