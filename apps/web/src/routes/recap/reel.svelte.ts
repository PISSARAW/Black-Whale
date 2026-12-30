import type { PageData } from './$types'
import { facets } from '../timeline/parallel/score'
import {
  selected,
  montage,
  moments,
  seconds,
  type Scene,
  type Format,
  type Film,
  type Page,
} from './reading'

export class Reel {
  data!: PageData
  fr: boolean
  lang: number
  filter = $state('')
  since = $state(339)
  mode = $state<Format>('quick')
  id = $state('')
  panel = $state<Page>()
  preview = undefined
  ready = $state(false)
  playing = $state(false)
  inspect = $state(false)
  expanded = $state(false)
  sound = $state(false)
  audioError = $state(false)
  elapsed = $state(0)
  speed = $state(1)
  size = $state(18)
  serif = $state(true)
  day = $state(false)
  film = $state.raw<Film>()
  baseline = $state(339)
  constructor(data: PageData) {
    this.data = data
    this.fr = data.fr
    this.lang = data.fr ? 0 : 1
    this.filter = data.active
    this.since = data.since ?? 339
    this.baseline = data.since ?? Math.max(339, data.chapter - 5)
    if (data.active || data.since !== null) this.mode = 'archive'
  }
  cast = $derived(facets(this.data.scenes, 'actor'))
  groups = $derived(facets(this.data.scenes, 'group'))
  decks = $derived(facets(this.data.scenes, 'deck'))
  topic = $derived(this.data.topics.find((t) => t.id === this.filter))
  label = $derived(
    this.topic?.title ??
      [...this.cast, ...this.groups, ...this.decks].find((f) => f.id === this.filter)?.name,
  )
  items = $derived(selected(this.data.scenes, this.filter, this.since))
  list = $derived(montage(this.items, this.mode))
  focus = $derived(this.items.find((s) => s.id === this.id))
  current = $derived(this.focus ?? this.list[0])
  position = $derived(this.current ? this.list.indexOf(this.current) : -1)
  duration = $derived(seconds(this.mode, this.list.length))
  interval = $derived(this.duration / Math.max(1, this.list.length))
  intro = $derived(!this.focus && !this.filter && this.since === 339)
  screen = $derived(this.intro ? undefined : this.current)
  caption = $derived(
    this.current ? (this.mode === 'quick' ? this.current.line : this.current.text) : '',
  )
  stills = $derived.by(() => {
    if (!this.intro) return this.list
    return moments(this.items)
  })
  get story() {
    return this.topic?.id ?? ''
  }
  open(page?: Page) {
    this.playing = false
    this.inspect = false
    this.panel = page
  }
  choose(filter: string, since = 339) {
    this.open()
    this.since = since
    this.filter = filter
    this.mode = filter || since !== 339 ? 'archive' : 'quick'
    this.elapsed = 0
    this.id = ''
    this.top()
  }
  format(mode: Format) {
    this.open()
    this.mode = mode
    this.elapsed = 0
    this.id = this.list[0]?.id ?? ''
  }
  top() {
    if (!this.expanded) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  jump(s: Scene, keep = false) {
    if (!this.items.includes(s)) {
      this.filter = ''
      this.since = 339
    }
    if (!this.list.includes(s)) this.mode = 'archive'
    this.inspect = false
    this.elapsed = 0
    this.id = s.id
    this.playing = false
    if (!keep) {
      this.panel = undefined
      this.top()
    }
  }
  step(n: number) {
    const shot = this.list[this.intro ? 0 : this.position + n]
    if (shot) this.jump(shot)
  }
  toggle() {
    if (!this.current) return
    if (this.playing) {
      this.playing = false
      return
    }
    this.inspect = false
    this.panel = undefined
    if (this.elapsed >= this.interval) this.format(this.mode)
    this.id = this.current.id
    this.playing = true
    this.top()
  }
  advance() {
    const next = this.list[this.position + 1]
    if (!next) {
      this.elapsed = this.interval
      this.playing = false
      return
    }
    this.elapsed = 0
    this.id = next.id
  }
  narration() {
    if (this.sound && this.playing) {
      this.playing = false
      this.sound = false
      return
    }
    this.audioError = false
    this.sound = true
    if (!this.playing) this.toggle()
  }
  start() {
    const d = this.data
    try {
      if (d.since === null) this.restoreBaseline()
      this.loadPreferences()
      if (d.resume || d.active) this.loadMark()
    } catch {
      /* Storage may be disabled. */
    }
    this.ready = true
  }
  private restoreBaseline() {
    const saved = Number(localStorage.getItem('bw:recap:last'))
    const previous = Number(localStorage.getItem('bw:recap:previous'))
    const from = saved === this.data.chapter ? previous : saved
    if (Number.isInteger(from) && from >= 340 && from < this.data.chapter) this.baseline = from
  }
  private loadPreferences() {
    const size = Number(localStorage.getItem('bw:recap:size'))
    if (size >= 15 && size <= 28) this.size = size
    this.serif = localStorage.getItem('bw:recap:font') !== 'sans'
    this.day = localStorage.getItem('bw:recap:paper') === 'day'
  }
  private loadMark() {
    const key = 'bw:recap:mark:' + (this.filter || 'all')
    const [chapter, code, mode] = localStorage.getItem(key)?.split('/') ?? []
    const mark = this.items.find((s) => s.code === code)
    if (!mark || Number(chapter) !== this.data.chapter) return
    if (mode === 'archive' || mode === 'long' || mode === 'quick') this.mode = mode
    if (this.list.includes(mark)) this.id = mark.id
  }
  private get saveScene() {
    return !this.filter || !!this.story
  }
  remember() {
    if (!this.ready || this.since !== 339) return
    const { chapter, explicit } = this.data
    const shot = this.screen
    if (!explicit && !shot && !this.data.resume) return
    const key = this.story || 'all'
    try {
      document.cookie =
        'bwRecap=' + chapter + '.' + key + '; Path=/; Max-Age=31536000; SameSite=Lax'
      localStorage.setItem('bw:recap:previous', String(this.baseline))
      localStorage.setItem('bw:recap:last', String(chapter))
      if (shot && this.saveScene)
        localStorage.setItem('bw:recap:mark:' + key, [chapter, shot.code, this.mode].join('/'))
    } catch {
      /* The current session still works. */
    }
  }
  preferences() {
    if (!this.ready) return
    try {
      localStorage.setItem('bw:recap:size', String(this.size))
      localStorage.setItem('bw:recap:font', this.serif ? 'serif' : 'sans')
      localStorage.setItem('bw:recap:paper', this.day ? 'day' : 'night')
    } catch {
      /* Optional reading settings. */
    }
  }
}
