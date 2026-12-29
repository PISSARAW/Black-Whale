import { toggle, type File, type Mode, type Point } from './model'
import type { Site } from '../hideout'
type Note = { id: number; text: string; chapter: number; refs: number[]; theory: number | null }
type Work = {
  draft: string
  choice: number | null
  ignored: number[]
  struck: string[]
  wires: string[]
  positions: Record<string, Point>
  notes: Note[]
}
function blank(): Work {
  return { draft: '', choice: null, ignored: [], struck: [], wires: [], positions: {}, notes: [] }
}
const name = (id: string) => 'bw.mysteries.v1.' + id
type Shelf = { layouts: Record<string, Omit<Work, 'notes'>>; notes: Note[] }
function readShelf(key: string): Shelf {
  const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
  if (!saved?.layouts || !Array.isArray(saved.notes)) return { layouts: {}, notes: [] }
  return saved
}
// Notes are shared across chapters. A note or layout from a later chapter stays hidden.
function snapshot(file: File, chapter: number) {
  const shelf = readShelf(name(file.key))
  const latest = Math.max(
    ...Object.keys(shelf.layouts)
      .map(Number)
      .filter((n) => n <= chapter),
  )
  const work = shelf.layouts[latest]
  const notes = shelf.notes.filter((note) => note.chapter <= chapter)
  return { ...blank(), ...work, notes }
}
export class Investigation {
  work = $state<Work>(blank())
  mode = $state<Mode>('board')
  stored = $state(true)
  selected = $state('')
  room = $state('')
  focus = $state<number | null>(null)
  suspects = $state(false)
  linking = $state(false)
  from = $state('')
  site = $state<Site>('centre')
  editing = $state<number | null>(null)
  ready = $state(false)
  active = $derived.by(() =>
    this.file.clues.flatMap((_, i) => (this.work.ignored.includes(i) ? [] : [i])),
  )
  clues = $derived(this.active.map((i) => this.file.clues[i]))
  constructor(
    readonly file: File,
    readonly chapter: number,
  ) {}
  load() {
    try {
      this.work = snapshot(this.file, this.chapter)
    } catch {
      this.stored = false
    }
    this.ready = true
  }
  save() {
    try {
      const key = name(this.file.key)
      const shelf = readShelf(key)
      const { notes, ...layout } = this.work
      shelf.layouts[this.chapter] = layout
      shelf.notes = [...shelf.notes.filter((note) => note.chapter > this.chapter), ...notes]
      localStorage.setItem(key, JSON.stringify(shelf))
      this.stored = true
    } catch {
      this.stored = false
    }
  }
  open(mode: Mode) {
    this.mode = mode
    this.selected = ''
    this.linking = false
    this.from = ''
    this.focus = null
  }
  mark(i: number) {
    this.work.ignored = toggle(this.work.ignored, i)
  }
  flipAll() {
    this.work.ignored = this.work.ignored.length ? [] : this.file.clues.map((_, i) => i)
  }
  inspect(key: string) {
    if (this.linking) {
      if (!this.from) {
        this.from = key
        return
      }
      if (key !== this.from)
        this.work.wires = toggle(this.work.wires, [key, this.from].sort().join(':'))
      this.from = ''
      this.linking = false
      return
    }
    this.focus = null
    this.selected = this.selected === key ? '' : key
  }
  pinNote() {
    const text = this.work.draft.trim()
    if (!text) return
    const id = this.editing ?? Date.now()
    const note = {
      text,
      id,
      chapter: this.chapter,
      refs: [...this.active],
      theory: this.work.choice,
    }
    this.work.notes = [note, ...this.work.notes.filter((n) => n.id !== id)]
    this.work.draft = ''
    this.editing = null
  }
  loadNote(n: Note) {
    this.work.draft = n.text
    this.work.choice = n.theory
    this.editing = n.id
    this.work.ignored = this.file.clues.flatMap((_, i) => (n.refs.includes(i) ? [] : [i]))
  }
}
