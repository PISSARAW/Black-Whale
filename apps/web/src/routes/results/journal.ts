import type { Thread, Turn } from './dialogue'
import type { Locale } from '$lib/i18n/config'
const key = (locale: Locale, limit: number) => 'bw.sillage.v1.' + locale + '.' + limit
const path = (s: string) => typeof s === 'string' && /^\/(?![/\\])/.test(s)
function valid({ question, reply }: Turn, limit: number) {
  return (
    typeof question === 'string' &&
    typeof reply.text === 'string' &&
    Array.isArray(reply.prompts) &&
    Array.isArray(reply.evidence) &&
    reply.evidence.every(
      (c) => c.chapter <= limit && path(c.href) && (!c.sources || c.sources.every(path)),
    )
  )
}
export function recover(locale: Locale, limit: number): Thread[] {
  try {
    const rows: Thread[] = JSON.parse(localStorage.getItem(key(locale, limit)) ?? '[]')
    return rows.filter((r) => r.turns.length && r.turns.every((t) => valid(t, limit))).slice(0, 30)
  } catch {
    return []
  }
}
export function store(locale: Locale, limit: number, threads: Thread[]) {
  try {
    localStorage.setItem(key(locale, limit), JSON.stringify(threads))
    return true
  } catch {
    return false
  }
}
export function append(threads: Thread[], id: string, turn: Turn): Thread[] {
  const thread = threads.find((t) => t.id === id) ?? { id, turns: [], saved: false }
  const current = { ...thread, turns: [...thread.turns, turn].slice(-30) }
  return [current, ...threads.filter((t) => t !== thread)].slice(0, 30)
}
