import type { Scope, Filter, Rule } from '$lib/alerts/model'
export type Deck = { number: number; elevation: number; hull: (readonly [number, number])[] }
export type Stats = {
  fr: boolean
  unread: number
  active: number
  chapter: number | null
  prioritized: number
  decks: number[]
  selected: number
  offline: boolean
}
export type Station = 'journal' | 'rules' | 'settings'
export const scopesText = (fr: boolean): Record<Scope, string> =>
  fr
    ? {
        all: 'Tout',
        chapter: 'Chapitres',
        film: 'Cinéma',
        theory: 'Théories',
        movement: 'Déplacements',
        following: 'Abonnements',
      }
    : {
        all: 'Everything',
        chapter: 'Chapters',
        film: 'Cinema',
        theory: 'Theories',
        movement: 'Movements',
        following: 'Following',
      }
export function title(rule: Filter, fr: boolean) {
  const values = [
    rule.query,
    rule.scope !== 'all' ? scopesText(fr)[rule.scope] : '',
    rule.deck ? (fr ? 'Pont ' : 'Deck ') + rule.deck : '',
    rule.chapter ? 'Ch. ' + rule.chapter : '',
  ]
  return values.filter(Boolean).join(' · ')
}
export type Draft = Filter & { priority?: boolean }
export function blank(): Draft {
  return { scope: 'all', query: '', exclude: '', priority: false }
}
export function createRule(draft: Draft, read: string[], previous?: Rule): Rule {
  return {
    ...draft,
    query: draft.query.trim(),
    exclude: draft.exclude?.trim(),
    paused: previous?.paused ?? false,
    read,
  }
}
