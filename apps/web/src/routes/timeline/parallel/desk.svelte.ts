import type { PageData } from './$types'
import {
  byTime,
  facets,
  has,
  initialTracks,
  opener,
  options,
  scoreLayout,
  connectors,
  simultaneous,
  type Edge,
  type Shot,
  type Kind,
  type Scale,
  type Mode,
} from './score'

export type Pane = 'tracks' | 'filters' | 'links' | 'detail' | 'modes'
export class Desk {
  data!: PageData
  fr!: boolean
  lang: number
  id = $state('')
  ready = $state(false)
  mode = $state<Mode>('stories')
  scale = $state<Scale>('chapter')
  selected = $state<string[]>([])
  solo = $state('')
  filters = $state<string[]>([])
  panel = $state<Pane>()
  playing = $state(false)
  speed = $state(1)
  zoom = $state(1)
  expanded = $state(false)
  inspect = $state(false)
  preview = $state.raw<Shot>()
  revision = $state(0)
  edgeFocus = $state('')
  constructor(data: PageData) {
    this.data = data
    this.fr = data.fr
    this.lang = data.fr ? 0 : 1
    this.reset()
  }
  reset() {
    const scene = opener(this.data.scenes)
    this.id = scene?.id ?? ''
    this.selected = initialTracks(scene, this.data.topics)
    this.solo = ''
    this.mode = 'stories'
    this.scale = 'chapter'
    this.filters = []
    this.zoom = 1
    this.edgeFocus = ''
    this.stop()
  }
  stop() {
    this.playing = false
    this.preview = undefined
    this.inspect = false
    this.revision++
  }
  open(p?: Pane) {
    this.stop()
    this.panel = this.panel === p ? undefined : p
  }
  byId = $derived(new Map(this.data.scenes.map((s) => [s.id, s])))
  catalog = $derived(options(this.data, this.mode))
  lanes = $derived(
    this.selected
      .flatMap((id) => this.catalog.find((l) => l.id === id) ?? [])
      .filter((l) => !this.solo || l.id === this.solo),
  )
  kind = $derived(this.mode === 'cause' ? 'cause' : 'cross')
  edges = $derived(this.data.edges.filter((e) => e.kind === this.kind))
  constrained = $derived(this.mode === 'cross' || this.mode === 'cause')
  targets = $derived(new Set(this.edges.flatMap((e) => [e.from, e.to])))
  items = $derived.by(() => {
    const list = this.data.scenes.filter((s) => this.visible(s))
    return this.scale === 'chapter' ? list : list.sort(byTime)
  })
  active = $derived(this.items.find((s) => s.id === this.id) ?? this.items[0])
  cursor = $derived(this.active ? this.items.indexOf(this.active) : -1)
  layout = $derived(scoreLayout(this.items, this.lanes, { scale: this.scale, fr: this.fr }))
  paths = $derived(connectors(this.layout.clips, this.edges))
  related = $derived(
    this.data.edges.filter((e) => e.from === this.active?.id || e.to === this.active?.id),
  )
  simultaneous = $derived(
    this.active ? this.data.scenes.filter((s) => simultaneous(s, this.active!)) : [],
  )
  private visible(s: Shot) {
    if (this.constrained && !this.targets.has(s.id)) return false
    return this.lanes.some((l) => has(s, l.id)) && this.filters.every((id) => has(s, id))
  }
  setScale(value: Scale) {
    this.id = this.active?.id ?? this.id
    this.scale = value
    this.stop()
  }
  select(id: string) {
    const next = this.selected.includes(id)
      ? this.selected.filter((x) => x !== id)
      : [...this.selected, id]
    if (!next.length) return
    this.id = this.active?.id ?? this.id
    this.solo = ''
    this.selected = next
    this.stop()
  }
  isolate(id: string) {
    this.solo = this.solo === id ? '' : id
    this.stop()
  }
  filter(kind: Kind, id: string) {
    const keep = this.filters.filter((t) => !t.startsWith(kind + ':'))
    this.filters = id ? [...keep, id] : keep
    this.stop()
  }
  private cast(s?: Shot) {
    const present = s?.facets.filter((t) => t.id.startsWith('actor:')).map((t) => t.id) ?? []
    const all = facets(this.data.scenes, 'actor')
    return [...new Set([...present, 'actor:kurapika', 'actor:hisoka', ...all.map((a) => a.id)])]
      .filter((id) => all.some((a) => a.id === id))
      .slice(0, 3)
  }
  changeMode(value: Mode) {
    const s = this.active
    this.reset()
    this.mode = value
    this.panel = undefined
    this.id = s?.id ?? this.id
    if (value === 'people') this.selected = this.cast(s)
    else if (value === 'decks') this.selected = options(this.data, value).map((l) => l.id)
    else if (value === 'cross' || value === 'cause') this.linked(value)
    else if (value === 'play') {
      this.selected = this.data.topics.map((l) => l.id)
      this.scale = 'day'
      this.playing = true
    } else if (s) this.selected = initialTracks(s, this.data.topics)
  }
  private linked(value: 'cross' | 'cause') {
    const edges = this.data.edges.filter((e) => e.kind === value)
    const ids = new Set(edges.flatMap((e) => [e.from, e.to]))
    const chosen = this.data.scenes.filter((s) => ids.has(s.id))
    this.selected = [...new Set(chosen.flatMap((s) => s.tracks))]
    if (!ids.has(this.id)) this.id = chosen[0]?.id ?? ''
  }
  go(e: Shot) {
    this.stop()
    this.id = e.id
    this.panel = undefined
    this.edgeFocus = ''
    if (!this.visible(e)) {
      this.mode = 'stories'
      this.filters = []
      this.solo = ''
      this.selected = initialTracks(e, this.data.topics)
    }
  }
  step(n: number) {
    const item = this.items[this.cursor + n]
    if (item) this.go(item)
  }
  toggle() {
    if (this.playing) return this.stop()
    if (this.items.length < 2) return
    if (this.cursor === this.items.length - 1) this.id = this.items[0]!.id
    this.inspect = false
    this.panel = undefined
    this.preview = undefined
    this.playing = true
  }
  advance() {
    const s = this.items[this.cursor + 1]
    if (!s) return this.stop()
    this.id = s.id
  }
  edge(e: Edge) {
    this.changeMode(e.kind)
    this.id = e.to
    this.edgeFocus = e.from
    this.revision++
  }
  moveLink(n: number) {
    const i = this.edges.findIndex(
      (e) => e.to === this.active?.id && (!this.edgeFocus || this.edgeFocus === e.from),
    )
    const target = this.edges[(Math.max(0, i) + n + this.edges.length) % this.edges.length]
    if (target) this.edge(target)
  }
}
