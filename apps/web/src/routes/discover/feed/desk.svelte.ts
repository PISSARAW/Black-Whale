import { foldSearch } from '@black-whale/archive/search/text'
import { toggleFavorite } from '../../theories/favorites'
import {
  library,
  libraryKey,
  preferences,
  storageKey,
  rank,
  type Article,
  type Mode,
  type Kind,
  type Layout,
  type Story,
} from './feed'

type Source = { stories: Story[]; favorites: string[]; fr: boolean }
type View = { mode: Mode; filter: Kind | 'all'; query: string; count: number; slide: number }
export const batch = 12

export class Desk {
  view = $state<View>({ mode: 'personal', filter: 'all', query: '', count: batch, slide: 0 })
  prefs = $state(preferences(null))
  books = $state(library(null))
  ready = $state(false)
  temporary = $state(false)
  active = $state<string>()
  notice = $state('')
  undo = $state<string>()
  private timer?: ReturnType<typeof setTimeout>
  private source: () => Source

  constructor(source: () => Source) {
    this.source = source
  }
  get fr() {
    return this.data.fr
  }
  private get data() {
    return this.source()
  }
  get mode() {
    return this.view.mode
  }
  get query() {
    return this.view.query.trim()
  }
  private options = $derived({
    ...this.prefs,
    favorites: this.data.favorites,
    bookmarks: this.books.paths,
    topics: this.books.topics,
    mode: this.view.mode,
    query: this.view.query,
    filter: this.view.filter,
  })
  rows = $derived(rank(this.data.stories, this.options))
  hidden = $derived(this.data.stories.filter((row) => this.prefs.hidden.includes(row.path)))
  selected = $derived(this.rows.find((row) => row.path === this.active))
  featured = $derived(
    this.mode === 'personal' && !this.query && this.view.filter === 'all' && this.rows.length >= 4,
  )
  lead = $derived(this.featured ? this.rows[this.view.slide] : undefined)
  side = $derived(this.rows.slice(0, 4).filter((row) => row !== this.lead))
  stream = $derived(this.rows.slice(this.featured ? 4 : 0, this.view.count))
  connect() {
    const load = () => {
      try {
        this.prefs = preferences(localStorage.getItem(storageKey))
        this.books = library(localStorage.getItem(libraryKey))
      } catch {
        this.temporary = true
      }
    }
    const sync = (event: StorageEvent) => {
      if (!event.key || event.key === storageKey || event.key === libraryKey) load()
    }
    load()
    this.ready = true
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('storage', sync)
      clearTimeout(this.timer)
    }
  }
  private store(key: string) {
    try {
      localStorage.setItem(key, JSON.stringify(key === storageKey ? this.prefs : this.books))
    } catch {
      this.temporary = true
    }
  }
  layout(layout: Layout) {
    this.books.layout = layout
    this.store(libraryKey)
  }
  notify(text: string, undo?: string) {
    this.notice = text
    this.undo = undo
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.dismiss(), undo ? 9000 : 3500)
  }
  dismiss() {
    this.notice = ''
    this.undo = undefined
  }
  switchTo(mode: Mode) {
    this.view = { mode, filter: 'all', count: batch, slide: 0, query: '' }
  }
  search(query: string) {
    this.view.query = query
    this.view.slide = 0
    this.view.count = batch
  }
  filter(kind: Kind | 'all') {
    this.view.filter = kind
    this.view.slide = 0
    this.view.count = batch
  }
  topic = $derived(foldSearch(this.query))
  following = $derived(this.books.topics.some((t) => foldSearch(t) === this.topic))
  follow(query: string) {
    const topics = this.books.topics
    const others = topics.filter((t) => foldSearch(t) !== foldSearch(query))
    if (topics.length === others.length && topics.length >= 50) {
      this.notify(
        this.fr
          ? 'Retire un sujet pour en suivre un autre.'
          : 'Unfollow a topic to add another one.',
      )
      return
    }
    this.books.topics = topics.length === others.length ? [query, ...topics] : others
    this.store(libraryKey)
  }
  prefer(kind: Kind) {
    const list = this.prefs.interests
    this.prefs.interests = list.includes(kind) ? list.filter((k) => k !== kind) : [...list, kind]
    this.view.slide = 0
    this.store(storageKey)
  }
  bookmark(item: Article) {
    const saved = item.favorite
    if (item.kind === 'theory') toggleFavorite(item.id)
    else {
      this.books.paths = saved
        ? this.books.paths.filter((path) => path !== item.path)
        : [item.path, ...this.books.paths].slice(0, 500)
      this.store(libraryKey)
    }
    if (saved) this.notify(this.fr ? 'Retiré des favoris' : 'Removed from favorites')
    else this.notify(this.fr ? 'Ajouté aux favoris' : 'Added to favorites')
  }
  hide(path: string) {
    this.prefs.hidden = [...this.prefs.hidden, path].slice(-500)
    this.store(storageKey)
    this.notify(this.fr ? 'Contenu masqué' : 'Story hidden', path)
  }
  restore(path?: string) {
    this.prefs.hidden = this.prefs.hidden.filter((p) =>
      path ? p !== path : !this.hidden.some((r) => r.path === p),
    )
    this.store(storageKey)
    this.dismiss()
  }
}
