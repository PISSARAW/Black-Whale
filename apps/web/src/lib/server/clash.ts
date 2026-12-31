import { error } from '@sveltejs/kit'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { movesetFor } from '@black-whale/clash/movesets'
import type { FighterId } from '@black-whale/clash/types'
import type { Locale } from '$lib/i18n/config'

type Visibility = readonly FighterId[] | null

export function clashRoster(visible: Visibility, locale: Locale) {
  return FIGHTING_ROSTER.filter((f) => visible === null || visible.includes(f.id)).map((f) => ({
    id: f.id,
    name: f.name,
    special: visible === null ? (locale === 'fr' ? f.specialFr : f.specialEn) : null,
  }))
}

export function clashProfile(id: string, visible: Visibility, locale: Locale) {
  const fighter = clashRoster(visible, locale).find((f) => f.id === id)
  if (!fighter) error(404, 'Unknown fighter')
  const set = movesetFor(fighter.id)
  if (!set) error(404, 'Unknown moveset')
  const fr = locale === 'fr'
  // A character may be known before their abilities are revealed.
  const moves = set.moves
    .filter((m) => visible === null || m.category === 'normal')
    .map((m) => ({
      slot: m.slot,
      name: visible === null ? (fr ? m.nameFr : m.nameEn) : m.input,
      input: m.input,
      startup: m.tuning.startup,
      recovery: m.tuning.recovery,
      damage: m.tuning.damage,
      aura: m.auraCost,
    }))
  return {
    ...fighter,
    moves,
    mechanic: visible === null ? (fr ? set.mechanicFr : set.mechanicEn) : null,
    finisher: visible === null ? (fr ? set.finisherConditionFr : set.finisherConditionEn) : null,
  }
}

export function duelData(params: URLSearchParams, visible: Visibility, locale: Locale) {
  const roster = clashRoster(visible, locale)
  const pick = (key: string) => roster.find((f) => f.id === params.get(key))
  const left = pick('fighter') ?? roster[0]
  const right = pick('enemy') ?? roster.find((f) => f.id !== left?.id)
  const pair =
    left && right
      ? {
          left: clashProfile(left.id, visible, locale),
          right: clashProfile(right.id, visible, locale),
        }
      : null
  return { roster, pair }
}
