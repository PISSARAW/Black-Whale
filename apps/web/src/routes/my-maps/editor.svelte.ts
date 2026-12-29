import { colors, maxPins, swap, type Plan, type Pin, type Deck } from './atlas'
import type { Match } from './places'

export function blank(chapter: number): Plan {
  return { name: '', chapter, route: true, pins: [] }
}

type Snapshot = { plan: Plan; selected: number; deck: Deck }
type Position = Pick<Pin, 'x' | 'y' | 'deck'>

// The history stores immutable plans. Focusing a marker and moving around the
// chart do not create edits, but undo returns to the deck that was edited.
export class Editor {
  plan = $state.raw<Plan>(blank(0))
  deck = $state<Deck>('tier-1')
  selected = $state(-1)
  moving = $state(false)
  saved = $state.raw(this.plan)
  dirty = $derived(this.saved !== this.plan)
  pin = $derived(this.plan.pins[this.selected])
  past = $state.raw<Snapshot[]>([])
  future = $state.raw<Snapshot[]>([])
  private field = ''
  focus = $state.raw<Position | null>(null)

  constructor(
    private cap: () => number,
    private changed: () => void,
  ) {}

  reset(plan: Plan, deck?: Deck) {
    this.plan = this.saved = plan
    this.selected = plan.pins.length ? 0 : -1
    this.deck = deck ?? plan.pins[0]?.deck ?? 'tier-1'
    this.past = []
    this.future = []
    this.field = ''
    this.focus = null
    this.moving = false
  }

  markSaved() {
    this.saved = this.plan
    this.field = ''
  }

  private snapshot() {
    return { plan: this.plan, deck: this.pin?.deck ?? this.deck, selected: this.selected }
  }
  private restore(state: Snapshot) {
    this.plan = state.plan
    this.deck = state.deck
    this.selected = state.selected
    this.focus = this.pin?.deck === this.deck ? { ...this.pin } : null
    this.moving = false
    this.field = ''
    this.changed()
  }
  undo() {
    const last = this.past.at(-1)
    if (!last) return
    this.future = [...this.future, this.snapshot()]
    this.past = this.past.slice(0, -1)
    this.restore(last)
  }
  redo() {
    const next = this.future.at(-1)
    if (!next) return
    this.past = [...this.past, this.snapshot()]
    this.future = this.future.slice(0, -1)
    this.restore(next)
  }
  endField = () => {
    this.field = ''
  }
  edit(patch: Partial<Plan>, field = '') {
    if (!field || field !== this.field) this.past = [...this.past.slice(-79), this.snapshot()]
    this.field = field
    this.future = []
    this.plan = { ...this.plan, ...patch, chapter: Math.max(this.plan.chapter, this.cap()) }
    this.changed()
  }
  update(patch: Partial<Pin>, field = '') {
    if (!this.pin) return
    const pins = this.plan.pins.slice()
    pins[this.selected] = { ...this.pin, ...patch }
    this.edit({ pins }, field)
  }
  pick(index: number) {
    this.field = ''
    this.moving = false
    this.selected = index
    if (!this.pin) {
      this.focus = null
      return
    }
    this.deck = this.pin.deck
    this.focus = { ...this.pin }
  }
  toggleMove() {
    if (this.moving) this.pick(this.selected)
    else this.moving = !!this.pin
  }
  browse(deck: Deck) {
    if (deck === this.deck) return
    this.deck = deck
    if (!this.moving) this.selected = -1
    this.focus = null
    this.field = ''
  }
  add(at: Position, label = '') {
    const pins = this.plan.pins
    if (pins.length >= maxPins) return false
    const pin = { ...at, label: label.slice(0, 60), note: '', color: pins.length % colors.length }
    this.edit({ pins: [...pins, pin] })
    this.selected = pins.length
    this.focus = null
    this.deck = at.deck
    this.moving = false
    return true
  }
  place(at: Position) {
    if (!this.moving || !this.pin) return this.add(at)
    this.update(at)
    this.focus = null
    this.moving = false
    return true
  }
  locate(match: Match) {
    if (match.index >= 0) {
      this.pick(match.index)
      return true
    }
    const { x, y, deck, label } = match
    if (!this.add({ x, y, deck }, label)) return false
    this.focus = { x, y, deck }
    return true
  }
  drag(index: number, at: Position) {
    if (!this.plan.pins[index]) return
    this.selected = index
    this.update(at)
    this.focus = null
    this.moving = false
  }
  shift(delta: number) {
    const pins = swap(this.plan.pins, this.selected, delta)
    if (pins === this.plan.pins) return
    this.edit({ pins })
    this.pick(this.selected + delta)
  }
  erase() {
    if (!this.pin) return
    this.edit({ pins: this.plan.pins.filter((_, i) => i !== this.selected) })
    this.pick(-1)
  }
}
