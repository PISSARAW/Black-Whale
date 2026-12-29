import {
  blank,
  bounds,
  evidence,
  merge,
  piece,
  uid,
  validDocument,
  type Drawing,
  type Peer,
  type Piece,
  type Snapshot,
  type Tool,
} from './document'
import type { RecordNode } from '../atlas/graph'
import type { Point } from '../model'
import { library, send, incoming, type Reply } from './storage'
type Status =
  | 'ready'
  | 'saving'
  | 'offline'
  | 'large'
  | 'capacity'
  | 'readonly'
  | 'denied'
  | 'local'
  | 'loading'
  | 'invalid'
  | 'full'
const clone = <T>(d: T): T => JSON.parse(JSON.stringify(d))
const limit = 40
export class Editor {
  boards = $state.raw<Snapshot[]>([])
  active = $state.raw<Snapshot>()
  selected = $state.raw<string[]>([])
  tool = $state<Tool>('move')
  multi = $state(false)
  color = $state(1)
  status = $state<Status>('loading')
  past = $state.raw<Drawing[]>([])
  future = $state.raw<Drawing[]>([])
  busy = $state(false)
  dragging = false
  peers = $state.raw<Peer[]>([])
  private client = ''
  private pending = false
  private epoch = 0
  private name: string
  private limit: number
  private disposed = false
  private localFailed = false
  constructor(name: string, chapter: number) {
    this.name = name
    this.limit = chapter
  }
  get doc() {
    return this.active?.doc
  }
  get items() {
    return this.doc?.items ?? []
  }
  get readOnly() {
    return this.active?.access?.role === 'viewer' || this.status === 'denied'
  }
  get picked() {
    return this.items.filter((i) => this.selected.includes(i.id))
  }
  get editable() {
    return this.picked.filter((i) => !i.locked)
  }
  get shared() {
    return !!this.active?.access
  }
  async start(pins: RecordNode[]) {
    const access = incoming()
    try {
      this.boards = (await library('list'))
        .filter((x) => x.doc.chapter <= this.limit)
        .sort((a, b) => b.updated - a.updated)
    } catch {
      this.localFailed = true
    }
    if (this.disposed) return
    if (access) {
      try {
        const reply = await send('pull', { access })
        if (!reply.doc || reply.doc.chapter > this.limit) throw Error('403')
        this.open({
          id: uid(),
          doc: reply.doc,
          base: reply.doc,
          rev: reply.rev,
          access: { ...access, role: reply.role },
          updated: Date.now(),
        })
      } catch {
        this.status = 'denied'
      }
      return
    }
    const last = this.boards.find((b) => b.doc.chapter === this.limit)
    if (last && !pins.length) this.open(last)
    else this.create(pins.length ? pins[0].name.slice(0, 90) : this.name, pins)
  }
  stop() {
    this.disposed = true
  }
  open(item: Snapshot) {
    this.epoch++
    this.peers = []
    this.client = uid()
    this.active = item
    this.tool = 'move'
    this.selected = []
    this.past = []
    this.future = []
    this.pending = !!item.access && JSON.stringify(item.doc) !== JSON.stringify(item.base)
    this.status = this.localFailed ? 'local' : 'ready'
    void this.sync()
  }
  create(name: string, pins: RecordNode[] = []) {
    const next = blank(name, this.limit)
    const columns = window.innerWidth >= 940 ? 3 : window.innerWidth >= 650 ? 2 : 1
    next.doc.items = evidence(pins, { x: 0, y: 0 }, columns)
    this.open(next)
    this.persist()
  }
  duplicate() {
    if (!this.doc) return
    const next = blank(this.doc.name.slice(0, 85) + ' (2)', this.doc.chapter)
    next.doc.items = clone(this.items)
    this.open(next)
    this.persist()
  }
  async remove() {
    const item = this.active
    if (!item || item.access) return
    await library('delete', item).catch(() => (this.localFailed = true))
    this.boards = this.boards.filter((b) => b.id !== item.id)
    if (this.boards[0]) this.open(this.boards[0])
    else this.create(this.name)
  }
  private persist() {
    const item = this.active
    if (!item || (item.access && item.access.role !== 'owner')) return
    this.boards = [item, ...this.boards.filter((b) => b.id !== item.id)]
    void library('save', item).catch(() => {
      this.localFailed = true
      this.status = 'local'
    })
  }
  private replace(doc: Drawing) {
    if (!this.active) return
    this.active = { ...this.active, updated: Date.now(), doc }
    this.selected = this.selected.filter((id) => doc.items.some((i) => i.id === id))
    this.pending = this.shared
    this.status = this.pending ? 'saving' : this.localFailed ? 'local' : 'ready'
    this.persist()
    if (this.pending) void this.sync()
  }
  commit(items: Piece[], name = this.doc?.name) {
    if (this.readOnly || !this.doc || !name) return false
    const doc = { ...this.doc, items, name }
    if (!validDocument(doc)) {
      this.status = 'full'
      return false
    }
    this.past = [...this.past.slice(-limit + 1), this.doc]
    this.future = []
    this.replace(doc)
    return true
  }
  undo(redo = false) {
    if (!this.doc || this.readOnly) return
    const source = redo ? this.future : this.past
    const previous = source.at(-1)
    if (!previous) return
    if (redo) {
      this.future = source.slice(0, -1)
      this.past = [...this.past, this.doc]
    } else {
      this.past = source.slice(0, -1)
      this.future = [...this.future, this.doc]
    }
    this.replace(previous)
  }
  select(id: string, add = false) {
    const group = this.items.find((i) => i.id === id)?.group
    const batch = this.items
      .filter((i) => i.id === id || (group && i.group === group))
      .map((i) => i.id)
    if (!add) this.selected = batch
    else if (this.selected.includes(id))
      this.selected = this.selected.filter((k) => !batch.includes(k))
    else this.selected = [...new Set([...this.selected, ...batch])]
  }
  add(items: Piece[]) {
    if (this.commit([...this.items, ...items])) this.selected = items.map((i) => i.id)
    this.tool = 'move'
  }
  insert(kind: Piece['kind'], center: Point, props: Partial<Piece>) {
    const item = piece(kind, center, props)
    this.add([{ ...item, x: center.x - item.w / 2, y: center.y - item.h / 2 }])
  }
  update(fn: (p: Piece) => Piece, includeLocked = false) {
    const ids = new Set((includeLocked ? this.picked : this.editable).map((i) => i.id))
    this.commit(this.items.map((i) => (ids.has(i.id) ? fn(i) : i)))
  }
  align(vertical: boolean) {
    if (!this.editable.length) return
    const b = bounds(this.editable)
    this.update((i) =>
      vertical ? { ...i, x: b.x + (b.w - i.w) / 2 } : { ...i, y: b.y + (b.h - i.h) / 2 },
    )
  }
  group() {
    const id =
      this.picked[0]?.group && this.picked.every((i) => i.group === this.picked[0].group)
        ? undefined
        : uid()
    this.update((i) => ({ ...i, group: id }))
  }
  layer(front: boolean) {
    const other = this.items.filter((i) => !this.editable.includes(i))
    this.commit(front ? [...other, ...this.editable] : [...this.editable, ...other])
  }
  erase() {
    this.commit(this.items.filter((i) => !this.editable.includes(i)))
  }
  copy() {
    const group = this.picked.length > 1 ? uid() : undefined
    this.add(
      this.picked.map((i) => ({ ...i, id: uid(), x: i.x + 26, y: i.y + 26, locked: false, group })),
    )
  }
  private fail(e: unknown) {
    this.peers = []
    const code = e instanceof Error ? e.message : ''
    if (code === '507') this.status = 'capacity'
    else if (code === '413') this.status = 'large'
    else if (code === '403' || code === '404') this.status = 'denied'
    else this.status = 'offline'
  }
  private markPublished(item: Snapshot, r: Reply, revoke: boolean) {
    if (this.active?.id !== item.id) return
    this.active = {
      ...this.active,
      access: r.access,
      base: revoke ? undefined : item.doc,
      rev: r.rev,
    }
    if (revoke) this.peers = []
    this.pending = !revoke && this.doc !== item.doc
    this.status = 'ready'
    this.persist()
  }
  async publish(revoke = false) {
    const item = this.active
    if (!item || this.busy || this.readOnly) return
    this.busy = true
    try {
      const r = await send(
        revoke ? 'revoke' : 'create',
        revoke ? { access: item.access } : { doc: item.doc },
      )
      this.markPublished(item, r, revoke)
    } catch (e) {
      this.fail(e)
    } finally {
      this.busy = false
    }
  }
  private receive(doc: Drawing, rev: number, base: Drawing) {
    if (!this.active || !this.doc) return
    const next = merge(base, this.doc, doc)
    this.pending = JSON.stringify(next) !== JSON.stringify(doc)
    this.active = { ...this.active, base: doc, doc: next, rev }
    this.selected = this.selected.filter((id) => next.items.some((i) => i.id === id))
    this.past = this.past.map((p) => merge(base, p, doc))
    this.future = this.future.map((p) => merge(base, p, doc))
    this.persist()
  }
  private accept(reply: Reply, item: Snapshot, push: boolean) {
    this.peers = reply.peers ?? []
    if (reply.doc && push && !reply.conflict && this.active) {
      this.active = { ...this.active, rev: reply.rev, base: item.doc }
      this.pending = this.active.doc !== item.doc
      this.persist()
    } else if (reply.doc) this.receive(reply.doc, reply.rev, item.base ?? item.doc)
    this.status = this.pending ? 'saving' : this.localFailed ? 'local' : 'ready'
  }
  private unavailable() {
    return this.busy || this.dragging || this.disposed || this.status === 'denied'
  }
  private stale(epoch: number) {
    return epoch !== this.epoch || this.dragging || this.disposed
  }
  private session() {
    return { client: this.client, selection: this.readOnly ? undefined : this.selected[0] }
  }
  async sync() {
    const item = this.active
    if (!item?.access || this.unavailable()) return
    const epoch = this.epoch
    this.busy = true
    const push = this.pending && !this.readOnly
    try {
      const reply = await send(push ? 'push' : 'pull', {
        access: item.access,
        rev: item.rev,
        ...this.session(),
        doc: push ? item.doc : undefined,
      })
      if (this.stale(epoch)) return
      this.accept(reply, item, push)
    } catch (e) {
      if (epoch === this.epoch) this.fail(e)
    } finally {
      this.busy = false
    }
  }
}
