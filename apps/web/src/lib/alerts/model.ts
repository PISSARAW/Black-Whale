import { foldSearch } from '$lib/search/text'
import { kinds, type Kind, type Story } from '../../routes/discover/feed/feed'
export type Item = Omit<Story, 'id' | 'creator' | 'image'> & { token: string }
export type Scope = Kind | 'all' | 'following'
export const scopes = ['all', ...kinds, 'following'] as const
export type Filter = { query: string; scope: Scope }
export type Rule = Filter & { paused: boolean; read: string[] }
export type Settings = { rules: Rule[]; desktop: boolean; notified: string[] }
export const storageKey = 'black-whale.alerts.v1'
export const maxRules = 25
export function key(rule: Filter) {
  return rule.scope + ':' + foldSearch(rule.query)
}
function tokens(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  return input.filter((t) => typeof t === 'string' && /^[a-f0-9]{24}$/.test(t)).slice(-2000)
}
export function valid(rule: Filter) {
  if (typeof rule.query !== 'string' || rule.query.length > 80 || !scopes.includes(rule.scope))
    return false
  return !!foldSearch(rule.query) || (!rule.query.trim() && rule.scope !== 'all')
}
function cleanRules(input: unknown): Rule[] {
  if (!Array.isArray(input)) return []
  const unique = new Map<string, Rule>()
  for (const rule of input.slice(0, maxRules)) {
    if (!rule || !valid(rule)) continue
    unique.set(key(rule), {
      scope: rule.scope,
      query: rule.query.trim(),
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
    }
  } catch {
    return { rules: [], desktop: false, notified: [] }
  }
}
export function matches(item: Item, rule: Filter) {
  if (rule.scope === 'following' && !item.followed) return false
  if (rule.scope !== 'following' && rule.scope !== 'all' && rule.scope !== item.kind) return false
  const haystack = foldSearch([item.title, item.text, item.author].join(' '))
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
      return [{ ...item, unread, reasons }]
    })
    .sort(
      (a, b) =>
        Number(b.unread) - Number(a.unread) ||
        (Date.parse(b.date ?? '') || 0) - (Date.parse(a.date ?? '') || 0) ||
        (b.chapter ?? 0) - (a.chapter ?? 0),
    )
}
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
