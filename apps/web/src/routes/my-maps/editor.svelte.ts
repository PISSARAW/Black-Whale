import { moment, follows } from './investigation'
import { ruleKey, type Rule } from './properties'
import {
  firstDeck,
  initialLayer,
  maxDrawings,
  maxLayers,
  maxPins,
  maxVertices,
  minimum,
  newLayer,
  swap,
  type Plan,
  type Pin,
  type Deck,
  type Layer,
  type Tool,
  type Position,
  type Drawing,
  type Shape,
} from './atlas'
import type { Background } from './details'
import type { Point } from './camera'
import { Items } from './items.svelte'
import { accepts, emptyFilters, type Story } from './narrative'
import type { Match } from './places'

export function blank(chapter: number): Plan {
  return { name: '', chapter, layers: [newLayer()] }
}
type Snapshot = { plan: Plan; selected: number; deck: Deck; active: number; drawing: number }

// Focusing and panning are transient. A completed drawing, a drag or a typing
// session each produce exactly one immutable history entry.
export class Editor {
  plan = $state.raw<Plan>(blank(0))
  catalogue = $state.raw<Story>({ characters: [], factions: [], events: [], cap: 0, first: 0 })
  items = new Items(this)
  previewBase = $state<Background>()
  base = $derived(this.previewBase ?? this.plan.background ?? 'technical')
  time = $state<number | null>(null)
  playing = $state(false)
  follow = $state('')
  compare = $state<number | null>(null)
  stopReview() {
    this.playing = false
    this.follow = ''
    this.compare = null
    this.time = null
  }
  eventDates = $derived(new Map(this.catalogue.events.map((e) => [e.id, e.chapter])))
  dateOf(pin: Pin) {
    return (
      pin.storyChapter ?? this.eventDates.get(pin.event ?? '') ?? pin.chapter ?? this.plan.chapter
    )
  }
  merge = $state(false)
  condition = $state.raw<{ rule: Rule; key: string } | null>(null)
  matches(pin: Pin) {
    if (!follows(pin, this.follow)) return false
    if (this.condition && ruleKey(this.condition.rule, pin) !== this.condition.key) return false
    return accepts(pin, this.filters, this.dateOf(pin))
  }
  filters = $state(emptyFilters())
  filtering = $derived(
    !!this.condition || this.time !== null || Object.values(this.filters).some(Boolean),
  )
  table = $state(false)
  private livePositions = $derived.by(() => {
    if (this.time === null) return null
    const latest = new Map<string, Pin>()
    this.plan.layers.forEach((l, i) => {
      if (!this.visible(i)) return
      for (const pin of l.pins) {
        if (!pin.ship || !pin.character || !this.matches(pin)) continue
        const time = moment(pin, this.dateOf(pin))
        const previous = latest.get(pin.character)
        if (time <= this.time! && (!previous || moment(previous, this.dateOf(previous)) < time))
          latest.set(pin.character, pin)
      }
    })
    return new Set(latest.values())
  })
  allowed(pin: Pin) {
    if (this.livePositions && pin.ship) return this.livePositions.has(pin)
    return this.matches(pin) && (this.time === null || moment(pin, this.dateOf(pin)) <= this.time)
  }
  clearFilters() {
    this.condition = null
    this.stopReview()
    this.filters = emptyFilters()
  }
  setThreshold(chapter: number) {
    const protect = <T extends { chapter?: number }>(v: T) => ({
      ...v,
      chapter: v.chapter ?? this.plan.chapter,
    })
    const layers = this.plan.layers.map((l) => ({
      ...l,
      pins: l.pins.map(protect),
      drawings: l.drawings.map(protect),
    }))
    this.edit({ chapter, layers })
  }
  deck = $state<Deck>('tier-1')
  selected = $state(-1)
  active = $state(0)
  drawing = $state(-1)
  moving = $state(false)
  tool = $state<Tool>('pin')
  draft = $state.raw<Point[]>([])
  shape = $derived<Shape | null>(this.tool === 'select' || this.tool === 'pin' ? null : this.tool)
  canFinish = $derived(!!this.shape && this.draft.length >= minimum(this.shape))
  saved = $state.raw(this.plan)
  dirty = $derived(this.saved !== this.plan)
  layer = $derived(this.plan.layers[this.active])
  pin = $derived(this.layer.pins[this.selected])
  art = $derived(this.layer.drawings[this.drawing])
  past = $state.raw<Snapshot[]>([])
  future = $state.raw<Snapshot[]>([])
  viewing = $state(false)
  visibility = $state.raw<Record<number, boolean>>({})
  collapsed = $state(false)
  sheet = $state<'small' | 'medium' | 'large'>('medium')
  private field = ''
  focus = $state.raw<Position | null>(null)

  constructor(
    private cap: () => number,
    private changed: () => void,
  ) {}

  reset(plan: Plan, deck?: Deck) {
    this.items.clear()
    this.clearFilters()
    this.previewBase = undefined
    this.table = this.merge = false
    this.plan = this.saved = plan
    this.active = initialLayer(plan)
    this.selected = this.layer.visible && this.layer.pins.length ? 0 : -1
    this.drawing = -1
    this.deck = deck ?? firstDeck(this.layer) ?? 'tier-1'
    this.past = []
    this.future = []
    this.field = ''
    this.focus = null
    this.moving = this.viewing = this.collapsed = false
    this.sheet = 'medium'
    this.visibility = {}
    this.tool = 'pin'
    this.draft = []
  }
  markSaved(automatic = false) {
    this.saved = this.plan
    if (!automatic) this.field = ''
  }
  view(on: boolean) {
    this.previewBase = undefined
    this.viewing = on
    this.visibility = {}
    this.tool = on ? 'select' : 'pin'
    this.pick(-1)
    this.draft = []
    if (!this.layer.visible) this.active = initialLayer(this.plan)
  }
  visible(i: number) {
    return this.visibility[i] ?? this.plan.layers[i].visible
  }
  private snapshot() {
    return {
      plan: this.plan,
      deck: this.pin?.deck ?? this.deck,
      selected: this.selected,
      active: this.active,
      drawing: this.drawing,
    }
  }
  private restore(state: Snapshot) {
    this.items.clear()
    this.clearFilters()
    this.plan = state.plan
    this.active = state.active
    this.deck = state.deck
    this.selected = state.selected
    this.drawing = state.drawing
    this.focus = this.pin?.deck === this.deck ? { ...this.pin } : null
    this.moving = false
    this.field = ''
    this.draft = []
    this.changed()
  }
  undo() {
    if (this.viewing) return
    if (this.draft.length) {
      this.draft = this.draft.slice(0, -1)
      return
    }
    const last = this.past.at(-1)
    if (!last) return
    this.future = [...this.future, this.snapshot()]
    this.past = this.past.slice(0, -1)
    this.restore(last)
  }
  redo() {
    const next = this.future.at(-1)
    if (!next || this.viewing || this.draft.length) return
    this.past = [...this.past, this.snapshot()]
    this.future = this.future.slice(0, -1)
    this.restore(next)
  }
  endField = () => {
    this.field = ''
  }
  edit(patch: Partial<Plan>, field = '') {
    if (this.viewing) return
    if (!field || field !== this.field) this.past = [...this.past.slice(-79), this.snapshot()]
    this.field = field
    this.future = []
    const restricted =
      this.plan.chapter < this.cap() &&
      this.plan.layers.every((l) =>
        [...l.pins, ...l.drawings].every((p) => p.chapter !== undefined),
      )
    const chapter = restricted ? this.plan.chapter : Math.max(this.plan.chapter, this.cap())
    this.plan = { ...this.plan, chapter, ...patch }
    this.changed()
  }
  patchLayer(patch: Partial<Layer>, field = '') {
    if (this.condition && Object.hasOwn(patch, 'rule')) this.condition = null
    const layers = this.plan.layers.slice()
    layers[this.active] = { ...this.layer, ...patch }
    this.edit({ layers }, field)
  }
  restyle(patch: Partial<Pick<Layer, 'color' | 'icon'>>) {
    this.patchLayer({
      ...patch,
      pins: this.layer.pins.map((p) => ({ ...p, ...patch })),
      drawings: this.layer.drawings.map((d) => ({ ...d, color: patch.color ?? d.color })),
    })
  }
  activate(i: number) {
    if (!this.plan.layers[i]) return
    this.pick(-1, i)
    this.draft = []
  }
  toggle(i: number) {
    const visible = !this.visible(i)
    if (this.viewing) this.visibility = { ...this.visibility, [i]: visible }
    else this.edit({ layers: this.plan.layers.map((l, n) => (n === i ? { ...l, visible } : l)) })
    if (visible) this.activate(i)
    else if (this.active === i)
      this.activate(
        Math.max(
          0,
          this.plan.layers.findIndex((_, n) => this.visible(n)),
        ),
      )
  }
  addLayer(copy = false) {
    if (this.viewing || this.plan.layers.length >= maxLayers) return
    const next = copy
      ? {
          ...this.layer,
          tracking: undefined,
          visible: true,
          name: this.layer.name ? this.layer.name.slice(0, 56) + ' (2)' : '',
        }
      : newLayer(this.plan.layers.length)
    this.edit({ layers: [...this.plan.layers, next] })
    this.activate(this.plan.layers.length - 1)
    this.tool = 'pin'
  }
  moveLayer(delta: number) {
    const layers = swap(this.plan.layers, this.active, delta)
    if (this.viewing || layers === this.plan.layers) return
    this.edit({ layers })
    this.active += delta
  }
  deleteLayer() {
    if (this.viewing || this.plan.layers.length <= 1) return
    this.edit({ layers: this.plan.layers.filter((_, n) => n !== this.active) })
    this.activate(initialLayer(this.plan))
  }
  changePin(index: number, patch: Partial<Pin>, field = '') {
    const pins = this.layer.pins.slice()
    if (!pins[index]) return
    const locationChanged = [
      'x',
      'y',
      'deck',
      'space',
      'character',
      'storyChapter',
      'status',
      'source',
      'event',
      'faction',
    ].some((k) => Object.hasOwn(patch, k))
    const detach = pins[index].ship && locationChanged ? { ship: undefined, source: undefined } : {}
    pins[index] = { ...pins[index], ...detach, ...patch }
    this.patchLayer({ pins }, field)
  }
  update(patch: Partial<Pin>, field = '') {
    if (!this.pin) return
    this.changePin(this.selected, patch, field)
  }
  reveal() {
    this.collapsed = false
    if (this.sheet === 'small') this.sheet = 'medium'
  }
  pick(index: number, layer = this.active) {
    this.items.clear()
    this.field = ''
    this.moving = false
    this.drawing = -1
    this.active = layer
    this.selected = index
    if (!this.pin) {
      this.focus = null
      return
    }
    this.draft = []
    if (this.shape) this.tool = 'select'
    this.deck = this.pin.deck
    this.focus = { ...this.pin }
    this.reveal()
  }
  toggleMove() {
    if (this.moving) this.pick(this.selected)
    else this.moving = !!this.pin
  }
  browse(deck: Deck) {
    if (deck === this.deck || this.draft.length) return
    if (!this.items.multiple) this.items.clear()
    this.deck = deck
    if (!this.moving) this.selected = -1
    this.drawing = -1
    this.focus = null
    this.field = ''
  }
  add(at: Position, label = '', space?: string) {
    const { pins, color, icon } = this.layer
    if (this.viewing || pins.length >= maxPins) return false
    this.clearFilters()
    const pin = {
      ...at,
      chapter: this.cap(),
      label: label.slice(0, 60),
      note: '',
      color,
      icon,
      ...(space && { space }),
    }
    this.patchLayer({ pins: [...pins, pin], visible: true })
    this.pick(pins.length)
    this.focus = null
    return true
  }
  place(at: Position & { space?: string }) {
    if (this.viewing || (!this.moving && this.tool === 'select')) {
      this.pick(-1)
      return true
    }
    if (this.shape) return this.vertex(at)
    if (!this.moving || !this.pin) return this.add(at)
    this.update({ ...at, space: at.space })
    this.focus = null
    this.moving = false
    return true
  }
  locate(match: Match) {
    if (match.index >= 0) {
      this.pick(match.index, match.layer)
      return true
    }
    const { x, y, deck, label, space } = match
    if (!this.add({ x, y, deck }, label, space)) return false
    this.focus = { x, y, deck }
    return true
  }
  drag(index: number, at: Position & { space?: string }) {
    if (this.viewing || this.time !== null || !this.layer.pins[index]) return
    this.pick(index)
    this.update({ ...at, space: at.space })
    this.focus = null
  }
  shift(delta: number) {
    const pins = swap(this.layer.pins, this.selected, delta)
    if (pins === this.layer.pins) return
    this.patchLayer({ pins })
    this.pick(this.selected + delta)
  }
  erase() {
    if (!this.pin) return
    this.patchLayer({ pins: this.layer.pins.filter((_, i) => i !== this.selected) })
    this.pick(-1)
  }
  use(tool: Tool) {
    if (this.viewing) return
    this.pick(-1)
    this.draft = []
    this.tool = tool
  }
  vertex({ x, y, deck }: Position) {
    if (!this.draft.length) this.deck = deck
    if (this.deck !== deck) return false
    if (this.layer.drawings.length >= maxDrawings || this.draft.length >= maxVertices) return false
    const last = this.draft.at(-1)
    if (last?.x !== x || last?.y !== y) this.draft = [...this.draft, { x, y }]
    return true
  }
  finish() {
    if (!this.canFinish || !this.shape || this.viewing) return
    const drawing = {
      kind: this.shape,
      chapter: this.cap(),
      deck: this.deck,
      points: this.draft,
      color: this.layer.color,
      label: '',
    }
    this.patchLayer({ drawings: [...this.layer.drawings, drawing], visible: true })
    this.use('select')
    this.selectDrawing(this.layer.drawings.length - 1)
  }
  selectDrawing(i: number, layer = this.active) {
    this.activate(layer)
    this.drawing = i
    this.deck = this.art.deck
    this.focus = { ...this.art.points[0], deck: this.deck }
    this.reveal()
  }
  updateDrawing(patch: Partial<Drawing>, field = '') {
    const drawings = this.layer.drawings.slice()
    drawings[this.drawing] = { ...this.art, ...patch }
    this.patchLayer({ drawings }, field)
  }
  moveVertex(index: number, point: Point) {
    if (this.viewing || !this.art?.points[index]) return
    const points = this.art.points.slice()
    points[index] = point
    this.updateDrawing({ points })
    this.focus = null
  }
  removeDrawing() {
    this.patchLayer({ drawings: this.layer.drawings.filter((_, i) => i !== this.drawing) })
    this.drawing = -1
  }
}
