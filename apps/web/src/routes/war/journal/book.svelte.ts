import { indexOfTags, journalEntries, tags, type Entry, type Panel, type Tag } from './entries'
import type { Range } from '$lib/war/knowledge/types'
const key = 'black-whale.journal.v1'
function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
}
function folders(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(
    Object.entries(value).filter(
      ([id, name]) =>
        (id.startsWith('/events/') || id.startsWith('/chapters/')) && typeof name === 'string',
    ),
  )
}
function toggle(values: string[], value: string) {
  return values.includes(value) ? values.filter((id) => id !== value) : [...values, value]
}
export class Log {
  fr: boolean
  panel: Panel
  range: Range
  entries!: Entry[]
  subjects: Map<string, Tag>
  ready = $state(false)
  saved = $state<string[]>([])
  folders = $state<Record<string, string>>({})
  follows = $state<string[]>([])
  seen = $state<string[]>([])
  last = $state('')
  night = $state(false)
  earth = $state(false)
  folded = $state(false)
  temporary = $state(false)
  alerts = $state(false)
  previous = $state(0)
  high = $state(0)
  immersive = $state(false)
  hidden = $state(false)
  constructor(panel: Panel, range: Range, fr: boolean) {
    this.fr = fr
    this.panel = panel
    this.range = range
    this.entries = journalEntries(panel, fr)
    this.subjects = indexOfTags(this.entries, fr)
  }
  load(article?: Entry) {
    try {
      const prefs = JSON.parse(localStorage.getItem(key) ?? '{}') ?? {}
      this.saved = strings(prefs.saved)
      this.folders = folders(prefs.folders)
      this.follows = strings(prefs.follows)
      this.seen = strings(prefs.seen)
      this.last = typeof prefs.last === 'string' ? prefs.last : ''
      this.night = prefs.night === true
      this.earth = prefs.earth === true
      this.folded = prefs.folded === true
      this.alerts = prefs.alerts === true
      this.high = Number.isInteger(prefs.high) ? prefs.high : 0
      this.previous = Number.isInteger(prefs.previous) ? prefs.previous : 0
    } catch {
      this.temporary = true
    }
    this.ready = true
    if (article) this.read(article)
    else this.notify()
  }
  save() {
    const { saved, folders, follows, seen, last, night, earth, folded, alerts, previous, high } =
      this
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          saved,
          folders,
          follows,
          seen,
          last,
          night,
          earth,
          folded,
          alerts,
          previous,
          high,
        }),
      )
      this.temporary = false
    } catch {
      this.temporary = true
    }
  }
  read(e: Entry) {
    this.last = e.href
    if (!this.seen.includes(e.href)) this.seen.push(e.href)
    if (e.issue > this.previous) this.previous = e.issue
    this.notify()
    this.save()
  }
  toggle(option: 'night' | 'earth' | 'folded' | 'alerts') {
    this[option] = !this[option]
    if (option === 'alerts') this.high = this.range.chapter
    this.save()
  }
  bookmark(e: Entry) {
    this.saved = toggle(this.saved, e.href)
    if (!this.saved.includes(e.href)) delete this.folders[e.href]
    this.save()
  }
  file(e: Entry, name: string) {
    this.folders[e.href] = name.trim().slice(0, 40)
    this.save()
  }
  follow(id: string) {
    this.follows = toggle(this.follows, id)
    this.save()
  }
  resume = $derived(this.entries.find((e) => e.href === this.last))
  followed = $derived(this.follows.flatMap((id) => this.subjects.get(id) ?? []))
  feed = $derived(
    this.entries.filter((e) => tags(e, this.fr).some((t) => this.follows.includes(t.id))),
  )
  unread = $derived(this.feed.filter((e) => !this.seen.includes(e.href)))
  savedEntries = $derived(this.entries.filter((e) => this.saved.includes(e.href)))
  names = $derived([...new Set(this.savedEntries.map((e) => this.folders[e.href]).filter(Boolean))])
  latest = $derived(
    this.entries.filter((e) => e.issue > this.previous && !this.seen.includes(e.href)),
  )
  private notify() {
    if (!this.alerts || this.high >= this.range.chapter) return
    const count = this.unread.filter((e) => e.issue > this.high).length
    this.high = this.range.chapter
    this.save()
    if (!count || !('Notification' in window) || Notification.permission !== 'granted') return
    // Do not expose identities, places, titles or chapter numbers on a lock screen.
    try {
      new Notification('Black Whale', {
        body: this.fr ? 'Du nouveau dans votre journal.' : 'New stories in your log.',
        tag: key,
      })
    } catch {
      /* The in-app unread count is still available. */
    }
  }
}
