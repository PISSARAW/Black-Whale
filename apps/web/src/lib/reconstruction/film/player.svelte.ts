import {
  clamp,
  interpolate,
  neutral,
  type Rig,
  type Shot,
  type Alternate,
  type Frame,
  type Camera,
  type Mode,
  type TimelineItem,
  subjects,
} from './model'
import { maxShots, nextBeat, parseShots, readCamera, readRig, type Allow } from './cuts'
import { stopAt } from './itinerary'
export type Panel =
  | 'timeline'
  | 'filters'
  | 'person'
  | 'event'
  | 'studio'
  | 'causes'
  | 'branch'
  | 'playback'
  | 'views'
type Setup = { index: number; query: URLSearchParams; allow: Allow; scope: string }
const modes: Mode[] = ['overview', 'scene', 'section', 'multi', 'walk']
const rates = [0.25, 0.5, 1, 1.5, 2, 4]
export class Player {
  readonly entries: TimelineItem[]
  readonly allow: Allow
  readonly key: string
  index = $state(0)
  observer = $state('canon')
  mode = $state<Mode>('overview')
  panel = $state<Panel | null>(null)
  camera = $state<Camera>('director')
  speed = $state(1)
  direction = $state<1 | -1>(1)
  loop = $state(false)
  first = $state(0)
  last = $state(0)
  progress = $state(0)
  running = $state(false)
  audio = $state(false)
  life = $state(true)
  atlas = $state(false)
  focus = $state('')
  active = $state(0)
  views = $state(4)
  picks = $state.raw<string[]>([])
  rig = $state.raw<Rig>(neutral())
  shots = $state.raw<Shot[]>([])
  take = $state(-1)
  branch = $state.raw<Alternate>()
  persistenceError = $state(false)
  incoming = $state(false)
  private lastTime = 0
  constructor(entries: TimelineItem[], setup: Setup) {
    this.entries = entries
    this.allow = setup.allow
    this.key = 'bw.reconstruction.edit.1.' + setup.scope
    this.last = Math.max(0, entries.length - 1)
    this.index = setup.index
    const p = setup.query
    this.observer = p.get('observer') || 'canon'
    this.mode = modes.find((k) => k === p.get('view')) ?? 'overview'
    this.camera = readCamera(p.get('camera'))
    this.views = [2, 3, 4].find((n) => n === Number(p.get('views'))) ?? 4
    this.picks = (p.get('cast') ?? '')
      .split(',')
      .filter((id) => this.allow.actors.has(id))
      .slice(0, 4)
    this.speed = rates.find((n) => n === Number(p.get('rate'))) ?? 1
    this.direction = p.get('reverse') === '1' ? -1 : 1
    this.restoreRoom(p)
    this.validateView()
    this.restoreRange(p)
    this.restoreRig(p.get('angle'))
  }
  private restoreRoom(p: URLSearchParams) {
    const space = p.get('room')
    if (
      space &&
      this.observer === 'canon' &&
      this.mode === 'scene' &&
      this.allow.spaces?.has(space)
    )
      this.focus = space
  }
  private validateView() {
    if (this.observer !== 'canon' && this.mode === 'walk') this.mode = 'scene'
    if (this.camera === 'eyes' && (this.observer === 'canon' || this.mode === 'multi'))
      this.camera = 'shoulder'
  }
  private restoreRange(p: URLSearchParams) {
    const first = this.entries.findIndex((i) => i.event.id === p.get('in'))
    const last = this.entries.findIndex((i) => i.event.id === p.get('out'))
    if (first >= 0 && last >= first) {
      this.first = first
      this.last = last
    }
    this.loop = p.get('loop') === '1'
  }
  private restoreRig(raw: string | null) {
    if (!raw || raw.length > 400) return
    try {
      this.rig = readRig(JSON.parse(raw))
    } catch {
      this.rig = neutral()
    }
  }
  get event() {
    return this.entries[this.index]?.event
  }
  get shot() {
    return this.shots[this.take]
  }
  get trip() {
    return this.mode === 'compare' ? this.branch?.trip : undefined
  }
  leg = $derived(this.trip ? stopAt(this.trip, this.progress) : -1)
  get duration() {
    return this.trip?.duration ?? this.shot?.duration ?? 4
  }
  get angle() {
    return this.shot ? interpolate(this.shot.rig, this.shot.end, this.progress) : this.rig
  }
  get range() {
    return { first: this.first, last: this.last, loop: this.loop }
  }
  get film() {
    return ['scene', 'multi', 'compare'].includes(this.mode)
  }
  query(original: string) {
    const q = new URLSearchParams(original)
    this.writeView(q)
    if (this.speed !== 1) q.set('rate', String(this.speed))
    if (this.direction === -1) q.set('reverse', '1')
    if (this.loop) q.set('loop', '1')
    if (this.first !== 0 || this.last !== this.entries.length - 1) {
      q.set('in', this.entries[this.first]?.event.id ?? '')
      q.set('out', this.entries[this.last]?.event.id ?? '')
    }
    return q.toString()
  }
  private writeView(q: URLSearchParams) {
    if (this.mode !== 'overview') q.set('view', this.mode === 'compare' ? 'scene' : this.mode)
    if (this.focus && this.observer === 'canon') q.set('room', this.focus)
    if (this.camera !== 'director') q.set('camera', this.camera)
    if (this.picks.length) q.set('cast', this.picks.join(','))
    if (this.views !== 4) q.set('views', String(this.views))
    if (JSON.stringify(this.rig) !== JSON.stringify(neutral()))
      q.set('angle', JSON.stringify(this.rig))
  }
  load() {
    const raw = new URLSearchParams(location.hash.slice(1)).get('cut')
    try {
      this.shots = parseShots(raw ?? localStorage.getItem(this.key), this.allow)
    } catch {
      this.persistenceError = true
      this.shots = parseShots(raw, this.allow)
    }
    if (raw && this.shots.length) {
      this.incoming = true
      this.openShot(0)
    }
  }
  save(next: Shot[]) {
    this.stopEdit()
    this.shots = next.slice(0, maxShots)
    if (this.incoming) return
    this.store()
  }
  store() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.shots))
      this.persistenceError = false
      this.incoming = false
    } catch {
      this.persistenceError = true
    }
  }
  capture(frame: Frame, duration: number) {
    const multi = this.mode === 'multi'
    const targets = multi ? subjects(frame.actors, this.picks, this.views) : this.picks.slice(0, 1)
    this.save([
      ...this.shots,
      {
        event: frame.id,
        space: this.focus || undefined,
        mode: multi ? 'multi' : this.mode === 'overview' ? 'overview' : 'scene',
        camera: this.camera,
        rig: this.rig,
        subjects: targets,
        duration,
        observer: this.observer,
      },
    ])
  }
  editShot(i: number, values: Partial<Shot>) {
    this.save(this.shots.map((s, n) => (n === i ? { ...s, ...values } : s)))
  }
  reorder(i: number, by: number) {
    const next = [...this.shots]
    const [s] = next.splice(i, 1)
    next.splice(i + by, 0, s)
    this.save(next)
  }
  openShot(i: number, play = false) {
    const s = this.shots[i]
    if (!s) return
    const index = this.entries.findIndex((e) => e.event.id === s.event)
    if (index < 0) return
    this.take = i
    this.index = index
    this.mode = s.mode
    this.focus = s.space ?? ''
    this.camera = s.camera
    this.rig = s.rig
    this.observer = s.observer
    this.validateView()
    this.picks = s.subjects
    this.active = 0
    if (s.mode === 'multi') this.views = clamp(s.subjects.length, 2, 4)
    this.running = play
    this.lastTime = 0
    this.progress = play && this.direction === -1 ? 1 : 0
  }
  stopEdit() {
    if (this.take >= 0) this.rig = this.angle
    this.take = -1
    this.running = false
  }
  chart() {
    if (this.observer !== 'canon' || this.trip || !this.allow.spaces?.size) return
    this.running = false
    this.panel = null
    this.atlas = true
  }
  enter(space: string, id?: string) {
    if (this.observer !== 'canon' || !this.allow.spaces?.has(space)) return
    this.show('scene')
    this.camera = id ? 'portrait' : 'free'
    this.focus = id ? '' : space
    this.picks = id ? [id] : []
    this.atlas = false
  }
  show(mode: Mode) {
    this.focus = ''
    if (this.take >= 0) this.stopEdit()
    if (this.mode === 'multi' && mode === 'scene') this.picks = this.picks.slice(0, 1)
    if (mode === 'multi' && this.camera === 'eyes') this.camera = 'shoulder'
    if (this.mode === 'compare' && mode !== 'compare') {
      this.progress = 0
      this.running = false
    }
    this.mode = mode
    this.active = 0
    this.panel = null
    this.rig = neutral()
    if (mode === 'compare') this.running = false
  }
  get ruler() {
    let length = 0
    const marks = this.shots.map(({ duration }) => {
      const i = length
      length += duration
      return { i }
    })
    return { length, marks }
  }
  step(by: number) {
    if (this.trip) {
      const stop = this.trip.stops[this.leg + by]
      if (stop) this.seek(stop.start)
      return
    }
    if (this.take >= 0) this.openShot(this.take + by)
    else this.choose(this.index + by)
  }
  seek(at: number) {
    if (this.trip) {
      this.progress = clamp(at / this.trip.duration, 0, 1)
      this.running = false
      return
    }
    if (this.take < 0) {
      this.choose(Math.min(this.entries.length - 1, Math.floor(at)))
      this.progress = clamp(at - this.index, 0, 1)
      return
    }
    const { marks } = this.ruler
    const i = Math.max(
      0,
      marks.findLastIndex((mark) => mark.i <= at),
    )
    if (i !== this.take) this.openShot(i)
    this.running = false
    this.progress = clamp((at - marks[i].i) / this.duration, 0, 1)
  }
  choose(index: number) {
    if (!this.entries[index]) return
    this.stopEdit()
    if (this.mode === 'compare') this.mode = 'scene'
    this.index = index
    this.progress = 0
  }
  private start() {
    if (
      this.mode !== 'compare' &&
      this.take < 0 &&
      (this.index < this.first || this.index > this.last)
    )
      this.index = this.direction > 0 ? this.first : this.last
    if (this.direction < 0 && this.progress === 0) this.progress = 1
    if (this.direction > 0 && this.progress === 1) this.progress = 0
  }
  toggle() {
    if (!this.running && this.take < 0 && this.mode === 'overview') this.mode = 'scene'
    if (!this.running) this.start()
    this.running = !this.running
    this.lastTime = 0
  }
  tick(now: number, waiting: boolean) {
    if (!this.running || waiting) {
      this.lastTime = 0
      return
    }
    const dt = this.lastTime ? Math.min(240, now - this.lastTime) : 0
    this.lastTime = now
    const next = this.progress + (dt * this.direction * this.speed) / (this.duration * 1000)
    this.progress = clamp(next, 0, 1)
    if (next > 1 || next < 0) this.advance()
  }
  private advance() {
    if (this.mode === 'compare') {
      if (this.loop) this.progress = this.direction > 0 ? 0 : 1
      else this.running = false
      return
    }
    const film = this.take >= 0
    const range = film ? { first: 0, last: this.shots.length - 1, loop: this.loop } : this.range
    const next = nextBeat(film ? this.take : this.index, this.direction, range)
    if (next === null) {
      this.running = false
      return
    }
    if (film) this.openShot(next, true)
    else {
      this.index = next
      this.progress = this.direction > 0 ? 0 : 1
    }
  }
  setAngle(change: Partial<Rig>) {
    if (this.take >= 0) this.stopEdit()
    this.rig = readRig({ ...this.rig, ...change })
  }
  pick(frame: Frame, id: string, slot = 0) {
    this.focus = ''
    const list = this.mode === 'multi' ? subjects(frame.actors, this.picks, this.views) : []
    const other = list.indexOf(id)
    if (other !== -1) list[other] = list[slot]
    list[slot] = id
    this.picks = list.filter(Boolean)
    this.active = slot
    this.rig = neutral()
  }
}
