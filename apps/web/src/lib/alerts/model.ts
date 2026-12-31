import { foldSearch } from '@black-whale/archive/search/text'
import { kinds, type Kind, type Story } from '../../routes/discover/feed/feed'
export type Item = Omit<Story, 'id' | 'creator' | 'image' | 'kind'> & {
  token: string
  kind: Kind | 'movement'
  passenger?: { id: string; name: string; order: number; deck?: number }
}
export type Scope = Item['kind'] | 'all' | 'following'
export const scopes = ['all', ...kinds, 'movement', 'following'] as const
export type Filter = {
  query: string
  scope: Scope
  exclude?: string
  deck?: number
  chapter?: number
}
export type Rule = Filter & { paused: boolean; read: string[]; priority?: boolean }
export type Frequency = 'live' | 'hourly' | 'daily'
export type Settings = {
  rules: Rule[]
  desktop: boolean
  notified: string[]
  frequency: Frequency
  priorityOnly: boolean
  lastNotice: number
}
export const storageKey = 'black-whale.alerts.v1'
export const maxRules = 25
export function key(rule: Filter) {
  return JSON.stringify([
    rule.scope,
    foldSearch(rule.query),
    excludeTerms(rule),
    rule.deck,
    rule.chapter,
  ])
}
function excludeTerms(rule: Filter) {
  return [...new Set((rule.exclude ?? '').split(',').map(foldSearch).filter(Boolean))].sort()
}
function tokens(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  return input.filter((t) => typeof t === 'string' && /^[a-f0-9]{24}$/.test(t)).slice(-2000)
}
function positive(value: number | undefined, max: number) {
  return value === undefined || (Number.isInteger(value) && value >= 1 && value <= max)
}
function options(rule: Filter) {
  const skip = rule.exclude ?? ''
  return (
    typeof skip === 'string' &&
    skip.length <= 120 &&
    positive(rule.deck, 5) &&
    positive(rule.chapter, 99999)
  )
}
export function valid(rule: Filter) {
  if (
    typeof rule.query !== 'string' ||
    rule.query.length > 80 ||
    !scopes.includes(rule.scope) ||
    !options(rule)
  )
    return false
  if (rule.query.trim()) return !!foldSearch(rule.query)
  return rule.scope !== 'all' || !!rule.deck || !!rule.chapter
}
function cleanRules(input: unknown): Rule[] {
  if (!Array.isArray(input)) return []
  const unique = new Map<string, Rule>()
  for (const rule of input.slice(0, maxRules)) {
    if (!rule || !valid(rule)) continue
    unique.set(key(rule), {
      scope: rule.scope,
      query: rule.query.trim(),
      exclude: rule.exclude?.trim() || undefined,
      chapter: rule.chapter,
      deck: rule.deck,
      priority: rule.priority === true,
      paused: rule.paused === true,
      read: tokens(rule.read),
    })
  }
  return [...unique.values()]
}
export function parse(raw: string | null): Settings {
  try {
    const obj = JSON.parse(raw ?? '{}')
    return {
      rules: cleanRules(obj.rules),
      desktop: obj.desktop === true,
      notified: tokens(obj.notified),
      priorityOnly: obj.priorityOnly === true,
      frequency: obj.frequency === 'hourly' || obj.frequency === 'daily' ? obj.frequency : 'live',
      lastNotice: Number.isFinite(obj.lastNotice) ? obj.lastNotice : 0,
    }
  } catch {
    return {
      rules: [],
      desktop: false,
      notified: [],
      frequency: 'live',
      priorityOnly: false,
      lastNotice: 0,
    }
  }
}
// Only explicit mentions in the visible publication can light up a deck.
export function mentions(item: Item, deck: number) {
  if (item.passenger) return item.passenger.deck === deck
  const words = foldSearch(item.title + ' ' + item.text)
  return new RegExp(
    '\\b(?:pont|niveau|etage|tier|deck|level) 0?' +
      deck +
      '\\b|\\b' +
      deck +
      '(?:st|nd|rd|th|e|er|eme) (?:pont|niveau|etage|tier|deck|level)\\b',
  ).test(words)
}
function includesSource(item: Item, rule: Filter) {
  if (rule.scope === 'following' && !item.followed) return false
  if (rule.scope !== 'following' && rule.scope !== 'all' && rule.scope !== item.kind) return false
  if (rule.chapter && rule.chapter !== item.chapter) return false
  if (rule.deck && !mentions(item, rule.deck)) return false
  return true
}
export function matches(item: Item, rule: Filter) {
  if (!includesSource(item, rule)) return false
  const haystack = foldSearch([item.title, item.text, item.author].join(' '))
  if (rule.exclude && excludeTerms(rule).some((term) => haystack.includes(term))) return false
  return foldSearch(rule.query)
    .split(' ')
    .every((term) => haystack.includes(term))
}
export function inbox(items: Item[], rules: Rule[]) {
  const active = rules.filter((r) => !r.paused)
  return items
    .flatMap((item) => {
      const reasons = active.filter((r) => matches(item, r))
      if (!reasons.length) return []
      const unread = reasons.some((r) => !r.read.includes(item.token))
      const priority = reasons.some((r) => r.priority)
      return [{ ...item, unread, reasons, priority }]
    })
    .sort(
      (a, b) =>
        Number(b.unread) - Number(a.unread) ||
        Number(b.priority) - Number(a.priority) ||
        (Date.parse(b.date ?? '') || 0) - (Date.parse(a.date ?? '') || 0) ||
        (b.chapter ?? 0) - (a.chapter ?? 0),
    )
}
export type Message = ReturnType<typeof inbox>[number]
export function remember(previous: string[], extra: string[]) {
  return [...new Set([...previous, ...extra])].slice(-2000)
}
export function markRead(rules: Rule[], items: Item[]) {
  return rules.map((rule) =>
    rule.paused
      ? rule
      : {
          ...rule,
          read: remember(
            rule.read,
            items.filter((i) => matches(i, rule)).map((i) => i.token),
          ),
        },
  )
}

export function due(state: Settings, now: Date) {
  if (state.frequency === 'live') return true
  if (state.frequency === 'hourly') return now.getTime() - state.lastNotice >= 3600000
  const start = new Date(now)
  start.setHours(9, 0, 0, 0)
  return now >= start && state.lastNotice < start.getTime()
}
