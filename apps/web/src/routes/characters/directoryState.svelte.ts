import { getContext } from 'svelte'
import { localizePath, type Locale } from '$lib/i18n/config'
import { publicText } from '$lib/i18n/publicText'
import {
  blankFilters,
  chapterOf,
  bySelection,
  first,
  groupId,
  groupName,
  matchFilters,
  nenName,
  normalize,
  orderCards,
  type Registry,
  type Card,
  type Filters,
} from './directory'

type View = {
  directory: Registry
  lang: Locale
  id: string
  dictionary: Record<string, string> | undefined
}
const prefKey = 'black-whale:directory:v1'
export const directoryContext = Symbol('characters')
export const useDirectory = () => getContext<DirectoryState>(directoryContext)
export const perPage = 9

export class DirectoryState {
  read: () => View
  text = $state('')
  filters = $state(blankFilters())
  collection = $state('all')
  sort = $state('selection')
  page = $state(0)
  grid = $state(false)
  night = $state(false)
  slim = $state(false)
  drawer = $state(false)
  detail = $state(false)
  followList = $state(false)
  popup = $state('')
  favorites = $state<string[]>([])
  recent = $state<string[]>([])
  ready = $state(false)
  constructor(read: () => View, url: URL, direct: boolean) {
    this.read = read
    this.detail = direct
    this.readSearch(url.searchParams)
    // Render the selected character's page on the server as well as after hydration.
    this.page = this.selectedPage
  }
  get data() {
    return this.read().directory
  }
  get lang() {
    return this.read().lang
  }
  get fr() {
    return this.lang === 'fr'
  }
  get id() {
    return this.read().id
  }
  get people() {
    return this.data.characters
  }
  get limit() {
    return this.data.spoilerLimit
  }
  get wide() {
    return !this.data.restricted
  }
  get suffix() {
    return this.limit == null ? '' : '?chapter=' + this.limit
  }
  get hasFilters() {
    return Object.values(this.filters).some(Boolean)
  }
  get groups() {
    return [...new Set(this.people.map(groupId))].sort((a, b) =>
      this.label(a).localeCompare(this.label(b), this.lang),
    )
  }
  get lineages() {
    const types = ['confirmed', 'suspected'].filter((k) =>
      this.people.some((c) => c.beyondLineage?.status === k),
    )
    return types.length ? ['any', ...types] : []
  }
  label(id: string) {
    return groupName(id, this.lang)
  }
  lineage(id: string) {
    if (id === 'any') return this.fr ? 'Enfants de Beyond' : 'Children of Beyond'
    if (id === 'confirmed') return this.fr ? 'Marque confirmée' : 'Confirmed mark'
    return this.fr ? 'Filiation suspectée' : 'Suspected lineage'
  }
  countLine(id: string) {
    return this.people.filter((p) => matchFilters(p, { ...blankFilters(), lineage: id })).length
  }
  floor(tier: string) {
    if (tier === '0') return this.fr ? 'Non localisé' : 'Unlocated'
    return (this.fr ? 'Niveau ' : 'Tier ') + tier
  }
  readSearch(query: URLSearchParams) {
    const value = (k: string) => query.get(k) ?? ''
    this.text = value('q').slice(0, 120)
    this.collection = value('list') || 'all'
    this.sort = value('sort') || 'selection'
    for (const key of Object.keys(this.filters) as (keyof Filters)[]) this.filters[key] = value(key)
    if (!this.wide) {
      this.filters.group = this.filters.nen = ''
      if (this.sort === 'group') this.sort = 'selection'
    }
    if (!this.lineages.includes(this.filters.lineage)) this.filters.lineage = ''
  }
  href(id?: string, keep = true) {
    const q = new URLSearchParams()
    if (this.limit != null) q.set('chapter', String(this.limit))
    if (keep) this.includeFilters(q)
    const path = '/characters' + (id ? '/' + encodeURIComponent(id) : '')
    return localizePath(path, this.lang) + (q.size ? '?' + q : '')
  }
  private includeFilters(q: URLSearchParams) {
    if (this.text) q.set('q', this.text)
    if (this.sort !== 'selection') q.set('sort', this.sort)
    if (this.collection !== 'all') q.set('list', this.collection)
    for (const [k, v] of Object.entries(this.filters)) if (v) q.set(k, v)
  }
  groupLink(group: string) {
    const path = this.href(undefined, false)
    return path + (this.limit != null ? '&' : '?') + 'group=' + encodeURIComponent(group)
  }
  get saved() {
    return this.people.filter((p) => this.favorites.includes(p.id))
  }
  get visited() {
    return this.recent.flatMap((id) => this.people.filter((p) => p.id === id))
  }
  get pool() {
    if (this.collection === 'recent') return this.visited
    return (this.collection === 'fav' ? this.saved : [...this.people]).sort(bySelection)
  }
  private searchable(p: Card) {
    const raw = [
      p.canonicalName,
      ...(p.aliases ?? []),
      p.description,
      first(p),
      p.position,
      p.role,
      ...(p.powers ?? []),
    ]
    if (p.tier) raw.push(this.floor(String(p.tier)))
    if (this.wide)
      raw.push(p.factionId ?? '', this.label(groupId(p)), nenName(p.nenType, this.lang))
    if (p.beyondLineage) raw.push(this.lineage(p.beyondLineage.status))
    const dictionary = this.read().dictionary
    return normalize(
      [...raw, ...raw.map((v) => publicText(String(v ?? ''), this.lang, dictionary))].join(' '),
    )
  }
  results = $derived.by(() => {
    const terms = normalize(this.text).split(/\s+/).filter(Boolean)
    const list = this.pool.filter((p) => {
      if (!matchFilters(p, this.filters)) return false
      if (!terms.length) return true
      const haystack = this.searchable(p)
      return terms.every((t) => haystack.includes(t))
    })
    return orderCards(list, this.sort, this.lang)
  })
  get pages() {
    return Math.ceil(this.results.length / perPage)
  }
  get current() {
    return Math.min(this.page, Math.max(0, this.pages - 1))
  }
  get index() {
    return this.results.findIndex((p) => p.id === this.id)
  }
  private get selectedPage() {
    return Math.floor(Math.max(0, this.index) / perPage)
  }
  get rows() {
    return this.results.slice(this.current * perPage, (this.current + 1) * perPage)
  }
  openLimit() {
    this.drawer = false
    this.popup = ''
    const trigger = document.querySelector<HTMLElement>('.app-header .spoiler-filter > summary')
    trigger?.focus()
    if (!trigger?.parentElement?.hasAttribute('open')) trigger?.click()
  }

  // A new reading limit replaces the link's old chapter. Drop the slug if its
  // identity would no longer be readable, so the form never returns to a 404.
  readingReturn(form: FormData, url: URL) {
    const target = this.people.find((p) => p.id === this.id)
    const minimum = Math.max(
      chapterOf(target?.firstAppearanceChapterId),
      chapterOf(target?.identityRevealedInChapterId),
    )
    if (form.get('intent') === 'apply' && Number(form.get('chapter')) < minimum)
      return localizePath('/characters', this.lang)
    const params = new URLSearchParams(url.search)
    params.delete('chapter')
    return url.pathname + (params.size ? '?' + params : '') + url.hash
  }

  showList(page = 0) {
    this.detail = false
    this.followList = true
    this.drawer = false
    this.popup = ''
    this.page = page
  }
  select(collection = 'all', filters = blankFilters()) {
    this.collection = collection
    this.text = ''
    this.filters = filters
    this.sort = 'selection'
    this.showList()
  }
  toggleFavorite(id: string) {
    this.favorites = this.favorites.includes(id)
      ? this.favorites.filter((v) => v !== id)
      : [...this.favorites, id]
    if (this.collection === 'fav' && id === this.id) this.showList(this.current)
  }
  visit() {
    if (this.id) this.recent = [this.id, ...this.recent.filter((x) => x !== this.id)].slice(0, 30)
    this.page = this.selectedPage
  }
  restore() {
    try {
      const data = JSON.parse(localStorage.getItem(prefKey) ?? '{}')
      if (Array.isArray(data.favorites))
        this.favorites = data.favorites.filter((i: unknown) => typeof i === 'string')
      if (Array.isArray(data.recent))
        this.recent = data.recent.filter((i: unknown) => typeof i === 'string')
      this.grid = data.grid === true
      this.night = data.night === true
      this.slim = data.slim === true
    } catch {
      /* The directory is usable without storage. */
    }
    this.ready = true
  }
  persist() {
    if (!this.ready) return
    const { grid, night, slim, favorites, recent } = this
    try {
      localStorage.setItem(prefKey, JSON.stringify({ grid, night, slim, favorites, recent }))
    } catch {
      /* session only */
    }
  }
}
