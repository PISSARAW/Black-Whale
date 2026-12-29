import type { GameId } from './library'
import {
  badges,
  badgeFor,
  timeValue,
  safeValue,
  type BadgeBook,
  type Stamp,
  type Metric,
} from './badges'
import { read, send } from './api'

const key = 'black-whale:games:journal:1'
const enabled = 'black-whale:games:collect:1'
type Journal = {
  stamps: Record<string, string>
  play: Partial<Record<GameId, { seconds: number; days: number; last: string }>>
}
function load(): Journal {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (
      raw &&
      raw.stamps &&
      typeof raw.stamps === 'object' &&
      typeof raw.play === 'object' &&
      raw.play
    )
      return raw
  } catch {
    /* Storage may be disabled. */
  }
  return { stamps: {}, play: {} }
}
function save(journal: Journal) {
  try {
    localStorage.setItem(key, JSON.stringify(journal))
  } catch {
    return false
  }
  return true
}
export function localTime(game: GameId, seconds: number) {
  if (seconds <= 0 || seconds > 30) return
  const journal = load()
  const date = new Date().toISOString().slice(0, 10)
  const row = journal.play[game]
  journal.play[game] = {
    seconds: safeValue(row?.seconds) + seconds,
    days: safeValue(row?.days) + Number(row?.last !== date),
    last: date,
  }
  save(journal)
}
export function observe(metrics: Metric, visible: GameId[]) {
  const journal = load()
  const added: Stamp[] = []
  for (const item of badges) {
    if (!visible.includes(item.game) || journal.stamps[item.key] || metrics[item.metric] === null)
      continue
    const value = item.timed
      ? timeValue(item, journal.play[item.game])
      : safeValue(metrics[item.metric])
    if (value < item.target) continue
    const earned = new Date().toISOString()
    journal.stamps[item.key] = earned
    added.push({ badge: item.key, game: item.game, earned })
  }
  if (added.length && save(journal))
    window.dispatchEvent(new CustomEvent('bw:achievement', { detail: added[0] }))
  return journal
}
export function localBook(journal: Journal = load()): BadgeBook {
  const awards = Object.entries(journal.stamps).flatMap(([badge, earned]) => {
    const item = badgeFor(badge)
    if (!item || !Number.isFinite(Date.parse(earned))) return []
    return [{ badge, game: item.game, earned }]
  })
  return { awards, totals: journal.play }
}
export function collects(id: string) {
  try {
    return localStorage.getItem(enabled) === id
  } catch {
    return false
  }
}
export function enable(id: string) {
  if (id) localStorage.setItem(enabled, id)
  else localStorage.removeItem(enabled)
}
export async function accountBook(id: string, local: BadgeBook, visible: GameId[]) {
  const pending = local.awards
    .filter((s) => visible.includes(s.game) && !badgeFor(s.badge)?.timed)
    .map((s) => s.badge)
  if (collects(id) && pending.length)
    return send<BadgeBook>(id, { action: 'record', badges: pending })
  return read<BadgeBook>('book', { id })
}
export function metricData(progress: object): Metric {
  return Object.fromEntries(Object.entries(progress).filter(([key]) => key !== 'resume'))
}
