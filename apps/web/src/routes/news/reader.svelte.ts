import { initialView, prefs, key, findBriefs, route } from './journal'
import { editions, type Brief } from './editions'
import type { Locale } from '$lib/i18n/config'
import { localizePath } from '$lib/i18n/config'
import type { Mode } from './journal'

function toggle<T>(list: T[], id: T) {
  return list.includes(id) ? list.filter((value) => value !== id) : [...list, id]
}
export class Reader {
  view = $state(initialView())
  library = $state(prefs(null))
  ready = $state(false)
  temporary = $state(false)
  notice = $state('')
  fallback = $state('')
  private timer?: ReturnType<typeof setTimeout>
  private language: () => Locale

  constructor(language: () => Locale) {
    this.language = language
  }
  get lang() {
    return this.language()
  }
  get fr() {
    return this.lang === 'fr'
  }
  get hasFollows() {
    return !!(this.library.sources.length || this.library.topics.length)
  }
  get narrowed() {
    return !!this.view.query.trim() || this.view.unread || this.view.filter !== 'all'
  }
  get featured() {
    return this.view.mode === 'home' && !this.narrowed
  }
  results = $derived(findBriefs({ ...this.view, ...this.library }, this.lang))
  items = $derived(this.featured ? this.results.slice(1) : this.results)
  connect() {
    const load = () => {
      try {
        this.library = prefs(localStorage.getItem(key))
      } catch {
        this.temporary = true
      }
    }
    const sync = (e: StorageEvent) => {
      if (!e.key || e.key === key) load()
    }
    load()
    this.ready = true
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('storage', sync)
      clearTimeout(this.timer)
    }
  }
  private save() {
    try {
      localStorage.setItem(key, JSON.stringify(this.library))
    } catch {
      this.temporary = true
    }
  }
  private message(text: string) {
    clearTimeout(this.timer)
    this.notice = text
    this.timer = setTimeout(() => (this.notice = ''), 3200)
  }
  switchTo(mode: Mode) {
    this.view = { ...initialView(), mode }
  }
  markRead(slug: string) {
    if (this.library.read.includes(slug)) return
    this.library.read = [...this.library.read, slug]
    this.save()
  }
  toggleRead(slug: string) {
    this.library.read = toggle(this.library.read, slug)
    this.save()
  }
  bookmark(item: Brief) {
    this.library.saved = toggle(this.library.saved, item.slug)
    this.save()
    this.message(
      this.library.saved.includes(item.slug)
        ? this.fr
          ? 'Brève ajoutée aux favoris'
          : 'Story saved to favorites'
        : this.fr
          ? 'Brève retirée des favoris'
          : 'Story removed from favorites',
    )
  }
  followTopic(section: Brief['section']) {
    this.library.topics = toggle(this.library.topics, section)
    this.save()
  }
  followSource(name: string) {
    this.library.sources = toggle(this.library.sources, name)
    this.save()
  }
  async share(item: Brief) {
    const url = new URL(localizePath(route(item), this.lang), location.origin).href
    if (navigator.share) {
      try {
        await navigator.share({ title: item[this.lang].title, url })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      this.message(this.fr ? 'Lien copié' : 'Link copied')
    } catch {
      this.fallback = url
    }
  }
}

export const cover = editions[0]
