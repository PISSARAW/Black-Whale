import { SvelteURLSearchParams } from 'svelte/reactivity'
import { lookup } from './search'
import {
  observer,
  unique,
  type Archive,
  type Evidence,
  type Range,
  type Shelf,
  type View,
  type Witness,
} from './types'

type Drawer = 'archive' | 'trail' | 'filters' | 'search' | 'subjects' | 'source' | ''
function roster(data: Archive, fr: boolean) {
  const list = data.actors.slice().sort((a, b) => a.name.localeCompare(b.name, fr ? 'fr' : 'en'))
  const principal = [
    'kurapika',
    'queen-oito',
    'bill',
    'prince-benjamin',
    'prince-tserriednich',
    'theta',
    'borksen',
    'morena-prudo',
  ]
  const rank = (w: Witness) => (principal.includes(w.id) ? principal.indexOf(w.id) : 99)
  list.sort((a, b) => rank(a) - rank(b))
  if (data.reader.length)
    list.push({ id: 'reader', name: fr ? 'Lecteur' : 'Reader', group: 'reader', collective: true })
  return list
}
function matchShelf(rows: Evidence[], shelf: Shelf) {
  if (shelf === 'secrets') return rows.filter((e) => e.secret)
  if (shelf === 'reader') return rows.filter((e) => !e.actor)
  if (shelf !== 'shared') return rows
  const pairs = rows.filter((e) => e.actor)
  return pairs.filter((e) => pairs.some((x) => x.topic === e.topic && observer(e) !== observer(x)))
}
export class Inquiry {
  data!: Archive
  range: Range
  fr: boolean
  lang: 0 | 1
  everyone: Witness[]
  records!: Evidence[]
  focus = $state('')
  key = $state('')
  shelf = $state<Shelf>('all')
  mode = $state<View>('pov')
  drawer = $state<Drawer>('')
  side = $state.raw<Evidence>()
  cohort = $state<string[]>([])
  theme = $state('')
  group = $state('')
  nature = $state('')
  query = $state('')
  search = $state('')
  full = $state(false)
  since = $state(340)
  sharedOnly = $state(false)
  constructor(data: Archive, range: Range, url: URL) {
    this.data = data
    this.range = range
    this.fr = url.pathname.startsWith('/fr/')
    this.lang = this.fr ? 1 : 0
    this.everyone = roster(data, this.fr)
    this.records = [...data.facts.flatMap((f) => f.edges), ...data.reader].sort(
      (a, b) => b.revealed - a.revealed,
    )
    this.since = range.since
    this.query = range.query
    this.read(url.searchParams)
  }
  read(p: URLSearchParams) {
    this.focus = p.get('actor')?.trim() || p.get('focus') || ''
    this.key = p.get('entry') ?? ''
    const mode = p.get('mode')
    if (mode === 'matrix' || mode === 'compare') this.mode = mode
    const shelf = p.get('shelf')
    if (shelf === 'secrets' || shelf === 'reader' || shelf === 'shared') this.shelf = shelf
    this.readFilters(p)
  }
  readFilters(p: URLSearchParams) {
    this.theme = p.get('theme') ?? ''
    this.group = p.get('faction') ?? ''
    this.nature = p.get('state') ?? ''
    this.cohort = this.everyone
      .filter((w) => p.get('who')?.split(',').includes(w.id))
      .map((w) => w.id)
      .slice(0, 4)
    this.sharedOnly = p.has('common')
    this.full = p.has('full')
  }
  get min() {
    return Math.min(this.range.chapter, 340)
  }
  get people() {
    return this.everyone
  }
  window = $derived(this.records.filter((e) => e.revealed >= this.since))
  filtered = $derived.by(() => {
    const scope = matchShelf(this.window, this.shelf).filter((e) => this.matches(e))
    return this.query ? lookup(this.query, scope, this.people).hits : scope
  })
  available = $derived(this.people.filter((w) => this.filtered.some((e) => observer(e) === w.id)))
  unavailable = $derived(!!this.focus && !this.people.some((w) => w.id === this.focus))
  person = $derived(
    this.unavailable
      ? undefined
      : (this.available.find((w) => w.id === this.focus) ?? this.available[0]),
  )
  history = $derived(this.filtered.filter((e) => observer(e) === this.person?.id))
  current = $derived(this.history.find((e) => e.id === this.key) ?? this.history[0])
  result = $derived(lookup(this.search, this.window, this.people))
  filters = $derived(
    [this.theme, this.group, this.nature, this.since > this.min].filter(Boolean).length,
  )
  peers = $derived.by(() => {
    const chosen = this.cohort
      .map((id) => this.available.find((w) => id === w.id))
      .filter((w): w is Witness => !!w)
    if (chosen.length) return chosen
    if (!this.person) return []
    const shared = this.filtered.find(
      (e) => e.topic === this.current?.topic && observer(e) !== this.person?.id,
    )
    const next =
      this.available.find((w) => shared && w.id === observer(shared)) ??
      this.available.find((w) => w.id !== this.person?.id)
    return next ? [this.person, next] : [this.person]
  })
  selection = $derived(
    this.mode === 'compare'
      ? this.filtered.filter((e) => this.peers.some((w) => w.id === observer(e)))
      : this.filtered,
  )
  matches(e: Evidence) {
    if (this.theme && e.story !== this.theme) return false
    if (this.group && e.actor?.group !== this.group) return false
    return !this.nature || e.state === this.nature
  }
  choose(id: string) {
    this.focus = id
    this.key = ''
    this.cohort = []
    this.drawer = ''
  }
  jump(e: Evidence) {
    this.mode = 'pov'
    this.choose(observer(e))
    this.key = e.id
  }
  inspect(e: Evidence, drawer: 'trail' | 'source' = 'trail') {
    this.side = e
    this.drawer = drawer
  }
  turn(direction: number) {
    const n = this.history.length
    if (n) this.key = this.history[(this.history.indexOf(this.current) + direction + n) % n].id
  }
  setMode(mode: View) {
    this.mode = mode
    this.drawer = ''
    this.sharedOnly = false
  }
  toggle(id: string) {
    const ids = this.peers.map((w) => w.id)
    if (ids.includes(id)) {
      if (ids.length > 1) this.cohort = ids.filter((k) => k !== id)
    } else if (ids.length < 4) this.cohort = [...ids, id]
  }
  reset(keepWindow = false) {
    this.query = ''
    this.theme = ''
    this.group = ''
    this.nature = ''
    this.shelf = 'all'
    if (!keepWindow) this.since = this.min
    this.sharedOnly = false
  }
  url(chapter: number) {
    const p = new SvelteURLSearchParams({ chapter: String(chapter) })
    if (this.sharedOnly) p.set('common', '1')
    if (this.mode !== 'pov') p.set('mode', this.mode)
    if (this.since > this.min) p.set('since', String(Math.min(this.since, chapter)))
    if (this.full) p.set('full', '1')
    const values = {
      focus: this.focus,
      entry: this.current && this.current.revealed <= chapter ? this.key : '',
      q: this.query,
      shelf: this.shelf,
      theme: this.theme,
      faction: this.group,
      state: this.nature,
      who: this.cohort.join(','),
    }
    for (const [key, value] of Object.entries(values)) if (value) p.set(key, value)
    return '/war/who-knows-what?' + p
  }
  get themes() {
    return unique(this.records.map((e) => e.story))
  }
}
