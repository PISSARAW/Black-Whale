import { derived, get, writable } from 'svelte/store'
import { localizePath, type Locale } from '$lib/i18n/config'
import { due, inbox, parse, remember, storageKey, type Item, type Settings } from './model'

export const settings = writable(parse(null))
export const temporary = writable(false)
export const loading = writable(false)
export const unavailable = writable(false)
export const results = writable<Item[]>([])
export const checked = writable<number | null>(null)
export const chapter = writable<number | null>(null)
export const messages = derived([results, settings], ([$items, $prefs]) =>
  inbox($items, $prefs.rules),
)
export const unread = derived(messages, (rows) => rows.filter((r) => r.unread))
export function save(value: Settings) {
  settings.set(value)
  try {
    localStorage.setItem(storageKey, JSON.stringify(value))
    temporary.set(false)
  } catch {
    temporary.set(true)
  }
}
export function restore() {
  try {
    settings.set(parse(localStorage.getItem(storageKey)))
  } catch {
    temporary.set(true)
  }
}
function notify(locale: Locale) {
  const state = get(settings)
  if (!state.desktop || !('Notification' in window) || Notification.permission !== 'granted') return
  const now = new Date()
  if (!due(state, now)) return
  const pending = get(unread).filter(
    (i) => !state.notified.includes(i.token) && (!state.priorityOnly || i.priority),
  )
  if (!pending.length) return
  try {
    const body =
      locale === 'fr' ? 'De nouveaux contenus sont disponibles.' : 'New items are available.'
    const notice = new Notification('Hunter Alerts', { body, tag: 'hunter-alerts' })
    notice.onclick = () => {
      window.focus()
      window.location.assign(localizePath('/alerts', locale))
      notice.close()
    }
    save({
      ...state,
      lastNotice: now.getTime(),
      notified: remember(
        state.notified,
        pending.map((i) => i.token),
      ),
    })
  } catch {
    save({ ...state, desktop: false })
  }
}
let sequence = 0
export async function refresh(locale: Locale, clear = false) {
  const revision = ++sequence
  if (clear) {
    results.set([])
    chapter.set(null)
  }
  loading.set(true)
  try {
    const response = await fetch(localizePath('/alerts/items', locale), { cache: 'no-store' })
    if (!response.ok) throw Error()
    const data = await response.json()
    if (sequence !== revision) return
    results.set(data.items)
    chapter.set(data.chapter)
    checked.set(Date.now())
    unavailable.set(data.offline)
    notify(locale)
  } catch {
    if (sequence !== revision) return
    results.set([])
    chapter.set(null)
    unavailable.set(true)
  } finally {
    if (sequence === revision) loading.set(false)
  }
}
