import { SvelteURLSearchParams } from 'svelte/reactivity'
import {
  adjacent,
  changes,
  findActors,
  kinds,
  other,
  pair,
  pathBetween,
  snapshot,
  touches,
  type Actor,
  type Edge,
  type Graph,
  type Kind,
  type Mode,
  type Point,
  type Range,
} from './model'

function bounded(raw: string | null, [min, max]: [number, number], fallback = 0) {
  const n = Number(raw)
  return raw && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}
function initial(graph: Graph, params: URLSearchParams) {
  const match =
    graph.focus ||
    (params.get('q') && findActors(graph.actors, params.get('q')!, graph.edges)[0]?.id)
  const active = snapshot(graph.edges, Infinity)
  if (match) return match
  return adjacent(active, 'kurapika').length ? 'kurapika' : (active[0]?.a ?? '')
}
function readPoints(raw: string | null, actors: Actor[]) {
  const points: Record<string, Point> = {}
  for (const entry of raw?.split('~').slice(0, 60) ?? []) {
    const [id, x, y] = entry.split(':')
    if (actors.some((a) => a.id === id))
      points[id] = { x: bounded(x, [-2000, 2000]), y: bounded(y, [-2000, 2000]) }
  }
  return points
}
export class Atlas {
  graph!: Graph
  range!: Range
  focus = $state('')
  target = $state('')
  mode = $state<Mode>('map')
  saved = $state(false)
  indexOpen = $state(false)
  pin = $state.raw<Edge>()
  full = $state(false)
  depth = $state(false)
  before = $state(340)
  types = $state<Kind[]>([...kinds])
  selected = $state<Edge>()
  hovered = $state('')
  points = $state<Record<string, Point>>({})
  zoom = $state(1)
  pan = $state<Point>({ x: 0, y: 0 })
  trail = $state<string[]>([])
  ready = $state(false)
  constructor(graph: Graph, range: Range, url: URL) {
    this.graph = graph
    this.range = range
    const params = url.searchParams
    this.focus = initial(graph, params)
    this.target =
      graph.actors.find((a) => a.id === params.get('to') && a.id !== this.focus)?.id ?? ''
    this.before = Math.floor(
      bounded(
        params.get('compare'),
        [range.since, range.chapter],
        Math.max(range.since, range.chapter - 20),
      ),
    )
    if (params.has('compare')) this.mode = 'compare'
    else if (params.has('to')) this.mode = 'path'
    const types = kinds.filter((k) => params.get('types')?.split(',').includes(k))
    if (types.length) this.types = types
    this.depth = params.get('depth') === '2'
    this.selected = graph.edges.find(
      (e) => e.id === params.get('edge') && this.types.includes(e.type),
    )
    this.points = readPoints(params.get('move'), graph.actors)
    this.zoom = bounded(params.get('zoom'), [0.45, 3], 1)
    this.pan = {
      x: bounded(params.get('x'), [-3000, 3000]),
      y: bounded(params.get('y'), [-3000, 3000]),
    }
    this.full = params.get('full') === '1'
  }
  people = $derived(new Map(this.graph.actors.map((p) => [p.id, p])))
  actor = $derived(this.people.get(this.focus))
  all = $derived(snapshot(this.graph.edges, this.range.chapter))
  active = $derived(this.all.filter((e) => this.types.includes(e.type)))
  direct = $derived(adjacent(this.active, this.focus))
  path = $derived(this.target ? pathBetween(this.active, this.focus, this.target) : [])
  diff = $derived(changes(this.graph.edges, this.before, this.types))
  history = $derived(
    this.selected ? this.graph.edges.filter((e) => pair(e) === pair(this.selected!)) : [],
  )
  comparison = $derived(
    this.diff.find((d) => d.edge.id === this.selected?.id) ??
      this.diff.find((d) => d.previous) ??
      this.diff[0],
  )
  current = $derived(
    this.mode === 'compare'
      ? this.comparison?.edge
      : (this.selected ?? (this.mode === 'path' ? this.path[0] : this.direct[0])),
  )
  visible = $derived.by(() => {
    if (this.mode === 'path' && this.target) return this.path
    const neighbors = new Set(this.direct.map((e) => other(e, this.focus)))
    neighbors.add(this.focus)
    const include = (id: string) => neighbors.has(id)
    return this.active.filter((e) =>
      this.depth ? include(e.a) || include(e.b) : include(e.a) && include(e.b),
    )
  })
  preview = $derived(
    this.pin ??
      (this.hovered
        ? (this.visible.find((e) => touches(e, this.hovered) && touches(e, this.focus)) ??
          this.visible.find((e) => touches(e, this.hovered)))
        : undefined) ??
      this.current,
  )
  reset() {
    this.pin = undefined
    this.hovered = ''
    this.points = {}
    this.pan = { x: 0, y: 0 }
    this.zoom = 1
  }
  center(id: string, remember = true) {
    if (remember && this.focus && id !== this.focus)
      this.trail = [...this.trail, this.focus].slice(-30)
    this.indexOpen = false
    this.focus = id
    this.selected = undefined
    this.saved = false
    this.hovered = ''
    if (this.mode === 'path' && this.target === id) this.target = ''
    this.reset()
  }
  visit(id: string) {
    this.mode = 'map'
    this.center(id)
  }
  open(mode: Mode) {
    this.saved = false
    this.indexOpen = false
    this.mode = mode
    this.selected = undefined
    this.reset()
  }
  showIndex() {
    this.indexOpen = !!this.selected || !this.indexOpen
    this.selected = undefined
    this.hovered = ''
    this.pin = undefined
  }
  inspect(edge: Edge) {
    this.pin = undefined
    this.hovered = ''
    this.selected = edge
    this.saved = false
  }
  toggle(kind: Kind) {
    const keep = this.types.filter((k) => k !== kind)
    this.types = this.types.includes(kind)
      ? keep.length
        ? keep
        : [...kinds]
      : [...this.types, kind]
    this.selected = undefined
    this.reset()
  }
  query(chapter = this.range.chapter) {
    const p = new SvelteURLSearchParams({ chapter: String(chapter), actor: this.focus })
    if (this.range.since > 340) p.set('since', String(Math.min(chapter, this.range.since)))
    if (this.mode === 'path') p.set('to', this.target)
    if (this.mode === 'compare') p.set('compare', String(Math.min(chapter, this.before)))
    if (this.types.length < kinds.length) p.set('types', this.types.join(','))
    if (this.depth) p.set('depth', '2')
    if (this.full) p.set('full', '1')
    if (chapter === this.range.chapter) this.writePosition(p)
    return '?' + p.toString()
  }
  writePosition(p: URLSearchParams) {
    if (this.selected) p.set('edge', this.selected.id)
    if (this.zoom !== 1) p.set('zoom', this.zoom.toFixed(2))
    if (this.pan.x) p.set('x', String(Math.round(this.pan.x)))
    if (this.pan.y) p.set('y', String(Math.round(this.pan.y)))
    const moves = Object.entries(this.points).map(([id, v]) =>
      [id, Math.round(v.x), Math.round(v.y)].join(':'),
    )
    if (moves.length) p.set('move', moves.join('~'))
  }
}
