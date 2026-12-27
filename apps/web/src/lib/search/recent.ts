import { get, writable } from 'svelte/store'
import { validNavigation } from './navigation'
import { knownPage } from './pageCatalog'
import type { SearchResponse, SearchResult } from './types'

const key = 'bw.search.recent.v1'
const lifetime = 30 * 60 * 1000
const maxEntries = 12
export interface RecentEntry {
  id: string
  at: number
  searched?: boolean
}
export const recent = writable<RecentEntry[]>([])
let ready = false
let expiry: ReturnType<typeof setTimeout> | undefined

function validId(id: unknown): id is string {
  if (typeof id !== 'string' || id.length > 180) return false
  if (id.startsWith('page:')) return knownPage(id)
  return /^(?:place:earth:|arabic-faq:|question:[a-z0-9_-]+:|[a-z]+:)[a-z0-9_-]+$/i.test(id)
}

function fresh(entries: RecentEntry[], now: number) {
  return entries
    .filter(
      (entry) =>
        validId(entry?.id) &&
        Number.isFinite(entry.at) &&
        entry.at <= now &&
        now - entry.at < lifetime,
    )
    .slice(0, maxEntries)
}

function save(entries: RecentEntry[]) {
  clearTimeout(expiry)
  recent.set(entries)
  if (entries.length) {
    const next = Math.min(...entries.map((entry) => entry.at)) + lifetime
    expiry = setTimeout(() => save(fresh(entries, Date.now())), Math.max(1, next - Date.now()))
  }
  try {
    if (entries.length) sessionStorage.setItem(key, JSON.stringify(entries))
    else sessionStorage.removeItem(key)
  } catch {
    /* Storage may be disabled. Keep the current tab's in-memory list. */
  }
}

function restore() {
  if (ready) return
  ready = true
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) ?? '[]')
    if (Array.isArray(stored)) save(fresh(stored, Date.now()))
  } catch {
    save([])
  }
}

export function startRecent() {
  restore()
  return () => {
    clearTimeout(expiry)
    ready = false
  }
}

export function clearRecent() {
  ready = true
  save([])
}

export function remember(id: string, searched = false) {
  if (!validId(id)) return
  restore()
  const now = Date.now()
  const others = fresh(get(recent), now).filter((entry) => entry.id !== id)
  save([{ id, at: now, ...(searched ? { searched: true } : {}) }, ...others].slice(0, maxEntries))
}

export function rememberVisit(nav: string) {
  const [id, deck, chapter] = validNavigation(nav).split('|')
  if (deck) remember('deck:' + deck)
  if (chapter) remember('chapter:' + chapter)
  if (id.includes(':') && !id.startsWith('chapter:')) remember(id)
}

function associations(item: SearchResult) {
  return [
    item.parentPlace,
    item.relatedId,
    item.deck && 'deck:' + item.deck,
    item.chapter !== null ? 'chapter:' + item.chapter : undefined,
  ]
}

// Combine compatible clues. A shared deck adds no information, while two
// different, incompatible chapter or area clues leave the original tie intact.
function supported(group: SearchResult[], ids: Set<string>, links?: Record<string, string[]>) {
  const direct = group.filter((item) => ids.has(item.id))
  if (direct.length) return direct.length === 1 ? [direct[0].id] : []
  const choices = links ?? Object.fromEntries(group.map((item) => [item.id, associations(item)]))
  let possible = Object.keys(choices)
  for (const id of ids) {
    const matches = Object.keys(choices).filter((key) => choices[key].includes(id))
    if (matches.length) possible = possible.filter((item) => matches.includes(item))
  }
  return possible
}

// A single broad clue can improve the order without proving intent. Keep
// the alternatives available unless the relationship is specific or corroborated.
function confident(item: SearchResult, ids: Set<string>, links?: Record<string, string[]>) {
  if (ids.has(item.id)) return true
  const sources = (links?.[item.id] ?? associations(item)).filter(
    (id): id is string => !!id && ids.has(id),
  )
  return (
    sources.length > 1 ||
    sources.some((id) => id === item.parentPlace || /^(event|ability):/.test(id))
  )
}

function hasCompetingVisit(response: SearchResponse, ids: Set<string>) {
  return response.otherChoiceIds?.some((id) => ids.has(id))
}

// A named owner or parent is a more specific link than membership of
// a wider group or proximity on the map. This only orders the alternatives.
function specificity(item: SearchResult, ids: Set<string>) {
  return Number(ids.has(item.relatedId ?? '') || ids.has(item.parentPlace ?? ''))
}

// A mixed session can accidentally match one deck, chapter or person.
// General navigation pages are not independent subjects. An explicit search
// remains a strong indication until the reader moves on to another subject.
function canReorder(item: SearchResult, entries: RecentEntry[], links?: Record<string, string[]>) {
  const subjects = entries.filter((entry) => !entry.id.startsWith('page:'))
  if (subjects.length < 2) return true
  const latest = subjects[0]
  const sources = links?.[item.id] ?? associations(item)
  return latest.searched && sources.includes(latest.id)
}

// Preserve alternatives when the history narrows the group without resolving it.
export function withRecent(response: SearchResponse | null, entries: RecentEntry[]) {
  if (!response || !entries.length) return response
  const count = response.ambiguousCount ?? 0
  if (count < 2) return response
  const group = response.results.slice(0, count)
  const active = fresh(entries, Date.now())
  const ids = new Set(active.map((entry) => entry.id))
  // The other pages may contain a competing visit. Never silently discard it.
  if (hasCompetingVisit(response, ids)) return response
  return rankGroup(response, group, { active, ids })
}

function rankGroup(
  response: SearchResponse,
  group: SearchResult[],
  history: { active: RecentEntry[]; ids: Set<string> },
) {
  const { active, ids } = history
  const matches = supported(group, ids, response.choiceLinks)
  // Keep the relative order and clickable choices for a partially narrowed group.
  const preferred = group.filter((item) => matches.includes(item.id))
  if (!preferred.length || preferred.length === group.length) return response
  preferred.sort((a, b) => specificity(b, ids) - specificity(a, ids))
  const strong = confident(preferred[0], ids, response.choiceLinks)
  if (!strong && !canReorder(preferred[0], active, response.choiceLinks)) return response
  const decisive = matches.length === 1 && strong
  return {
    ...response,
    historyUsed: true,
    ambiguousCount: decisive ? 0 : group.length,
    results: [...preferred, ...response.results.filter((item) => !preferred.includes(item))],
  }
}

export function rememberSearch(response: SearchResponse | null) {
  if (response?.identified && response.results[0]) remember(response.results[0].id, true)
}
