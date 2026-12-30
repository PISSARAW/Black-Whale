import { hunt, troupe, type Model, type Row, type Tie } from '$lib/scenarios/model'
import type { Person } from './people'

export type Space = { width: number; height: number; detail: boolean }
type Point = { x: number; y: number }
type Position = Point & { d: number }
type Positions = Record<string, Position>
export type Scene = { positions: Positions; gaps: Record<string, number> }
type Inputs = { model: Model; rows: Row[]; people: Person[]; ties: Tie[] }
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
const mobile = (space: Space) => space.width <= 649
const xi = 'mafia-xiyu',
  cha = 'mafia-char',
  hei = 'mafia-heilly'

function scale(space: Space) {
  return mobile(space) ? clamp(space.width * 0.142, 42, 55) : clamp(space.width * 0.056, 47, 67)
}

function syndicates(s: Space) {
  const { width: w, detail } = s
  const compact = w <= 845
  const left = w <= 770 ? 283 : w <= 920 ? 302 : 350
  return {
    [cha]: [Math.max(0.381, left / w), compact ? 0.21 : 0.194, 0.93],
    [troupe]: [compact ? 0.545 : 0.54, compact ? 0.401 : 0.361, 1.14],
    [xi]: [detail ? 0.756 : 0.795, detail ? 0.11 : 0.282, 0.99],
    [hei]: [0.311, 0.72, 1.105],
  }
}
function anchors(s: Space, rows: Row[]): Record<string, number[]> {
  const small = mobile(s)
  if (rows.some((a) => a.id === troupe))
    return small
      ? {
          [cha]: [0.164, 0.224, 0.89],
          [troupe]: [0.482, 0.378, 1.04],
          [xi]: [0.821, 0.228, 0.91],
          [hei]: [0.368, 0.768, 1.08],
        }
      : syndicates(s)
  return court(s, rows)
}

function court(s: Space, rows: Row[]): Record<string, number[]> {
  const small = mobile(s)
  if (rows.length === 3)
    return {
      [rows[0].id]: [small ? 0.355 : 0.507, small ? 0.348 : 0.382, 1.13],
      [rows[1].id]: [small ? 0.764 : 0.745, s.detail && !small ? 0.105 : 0.223, 1],
      [rows[2].id]: [small ? 0.584 : 0.329, 0.712, 1.04],
    }
  return {
    [rows[0].id]: [small ? 0.31 : 0.563, 0.28, 1.12],
    [rows[1].id]: [small ? 0.673 : 0.354, 0.677, 1.07],
  }
}

// A change in alignment moves the camp along its axis to the initiator, independent of the globe.
function displace(node: Position, origin: Position, movement: number) {
  const length = Math.max(1, Math.hypot(origin.x - node.x, origin.y - node.y))
  node.x += ((origin.x - node.x) * movement) / length
  node.y += ((origin.y - node.y) * movement) / length
}
function panelEdge(space: Space) {
  const w = space.width
  const detail = w <= 765 ? 239 : w <= 920 ? 264 : 302
  const standard = w <= 765 ? 218 : w <= 920 ? 240 : clamp(w * 0.278, 264, 312)
  return w - (space.detail ? detail : standard) - (w > 920 ? 17 : 13)
}
function keepClear(p: Positions, s: Space) {
  const { width: w, height: h } = s
  if (mobile(s)) {
    p[cha].x = clamp(p[cha].x, 47, 0.23 * w)
    p[xi].x = clamp(p[xi].x, 0.76 * w, w - 47)
    return
  }
  p[troupe].x = clamp(p[troupe].x, w <= 770 ? 317 : 335, panelEdge(s) - (w < 765 ? 67 : 82))
  p[cha].x = Math.max(p[cha].x, w <= 770 ? 281 : w <= 920 ? 302 : 347)
  p[cha].y = Math.max(p[cha].y, 101)
  p[xi].x = Math.min(p[xi].x, w - 124)
  p[xi].y = s.detail ? clamp(h - 552, 50, 82) : clamp(p[xi].y, 115, 0.302 * h)
}
function offsets(s: Space, p: Positions): Record<string, number[]> {
  const { width: w, height: h } = s
  if (mobile(s))
    return {
      'keni-wang': [w * 0.135, -0.128 * h, 0.545],
      'hinrigh-biganduffno': [-0.124 * w, -0.127 * h, 0.56],
      'nobunaga-hazama': [-0.038 * w, -0.205 * h, 0.59],
      'phinks-magcub': [0.106 * w, -0.15 * h, 0.53],
      dogman: [-0.209 * w, 0.082 * h, 0.62],
      yokotani: [0.202 * w, 0.093 * h, 0.54],
    }
  const compact = w <= 845,
    d = scale(s)
  const nobu = Math.max(-d * 0.395, p[cha].x + 68 - p[troupe].x)
  const phinks = Math.min(d * 1.11, panelEdge(s) - p[troupe].x - 25)
  const narrow = phinks - nobu < 48
  return {
    'keni-wang': [compact ? 34 : -0.034 * w, -0.111 * h, 0.59],
    'hinrigh-biganduffno': [d * 1.54, s.detail ? 0.51 * d : 0.78 * d, 0.625],
    'nobunaga-hazama': [nobu, -d * 1.62 - (compact ? 15 : 0) - (narrow ? 19 : 0), 0.604],
    'phinks-magcub': [phinks, -d * 1.38 + (narrow ? 7 : 0), 0.55],
    dogman: [-d * 1.79, -d * 0.13, 0.647],
    yokotani: [d * 1.72, d * 0.856, 0.565],
  }
}
function addMembers(s: Space, p: Positions, people: Person[]) {
  const relative = offsets(s, p)
  const margin = mobile(s) ? 23 : 27
  for (const person of people.filter((a) => a.minor)) {
    const [dx, dy, size] = relative[person.id]
    const camp = p[person.camp]
    p[person.id] = {
      x: clamp(camp.x + dx, margin, s.width - margin),
      y: clamp(camp.y + dy, margin, s.height - (mobile(s) ? 41 : 89)),
      d: Math.round(clamp(scale(s) * size, 25, 40)),
    }
  }
}
export function layout(s: Space, input: Inputs): Scene {
  const { model, rows, ties, people } = input
  const centers = anchors(s, rows),
    p: Positions = {}
  for (const a of rows) {
    const [x, y, size] = centers[a.id]
    p[a.id] = {
      x: x * s.width,
      y: y * s.height,
      d: Math.round(scale(s) * size + (a.id === model.source ? 7 : 0)),
    }
  }
  for (const r of rows) {
    const delta = r.values[model.steps] - r.baseline[model.steps]
    displace(
      p[r.id],
      p[model.source],
      clamp(0.95 * delta * Math.sign(model.stance), -31, 31) * (mobile(s) ? 0.55 : 1),
    )
  }
  if (p[troupe]) {
    keepClear(p, s)
    addMembers(s, p, people)
  }
  const gaps = Object.fromEntries(ties.map((t) => [t.id, Number(t.id === model.omitted)]))
  return { positions: p, gaps }
}

const mix = (p: Point, q: Point, t: number) => ({
  x: p.x + (q.x - p.x) * t,
  y: p.y + (q.y - p.y) * t,
})
const fmt = (p: Point) => p.x.toFixed(2) + ' ' + p.y.toFixed(2)
const arc = (a: Point, c: Point, b: Point) => 'M' + fmt(a) + ' Q' + fmt(c) + ' ' + fmt(b)
function bend(a: Point, b: Point, n: number) {
  return { x: (a.x + b.x) * 0.5 + (a.y - b.y) * n, y: (a.y + b.y) * 0.5 + (b.x - a.x) * n }
}
export function thread(a: Point, b: Point) {
  return arc(a, bend(a, b, b.x > a.x ? -0.17 : 0.15), b)
}
function control(t: Tie, space: Space, { a, b }: { a: Point; b: Point }) {
  const { width: w, height: h, detail } = space
  const small = mobile(space)
  if (t.id === 'char-heilly-war' && !small) return { x: Math.max(a.x - 26, b.x + 18), y: h * 0.584 }
  if (t.id === 'xiyu-heilly-war')
    return small
      ? { x: w * 0.83, y: h * 0.68 }
      : { x: w * (detail ? 0.568 : 0.631), y: h * (detail ? 0.645 : 0.667) }
  if (t.id === hunt && small) return { x: w * 0.42, y: h * 0.525 }
  const bends: Record<string, number> = {
    'mafia-spiders-proxy-war': -0.23,
    'xiyu-spiders-hunt': 0.15,
    [hunt]: 0.05,
    'char-heilly-war': 0.27,
    'benjamin-tserriednich-rivalry': -0.28,
    'benjamin-luzurus-martial-law': 0.18,
  }
  return bend(a, b, bends[t.id] ?? -0.24)
}
export function wire(t: Tie, scene: Scene, space: Space) {
  const a = scene.positions[t.from],
    b = scene.positions[t.to],
    c = control(t, space, { a, b })
  const at = (v: number) => mix(mix(a, c, v), mix(c, b, v), v)
  const center = t.id === hunt ? 0.571 : 0.5
  const gap = clamp(23 / Math.hypot(a.x - b.x, a.y - b.y), 0.052, 0.178) * scene.gaps[t.id]
  const l = center - gap,
    r = center + gap,
    full = arc(a, c, b)
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  return {
    full,
    mark: at(center),
    angle,
    path: gap < 0.002 ? full : arc(a, mix(a, c, l), at(l)) + arc(at(r), mix(c, b, r), b),
  }
}
