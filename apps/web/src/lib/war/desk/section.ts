import type { Plan, XY } from './model'

type Side = [XY, XY]
type Door = Plan['doors'][number]
const rad = Math.PI / 180
const round = (n: number) => +n.toFixed(2)
function sides(vertices: XY[]): Side[] {
  return vertices.map((a, i) => [a, vertices[(i + 1) % vertices.length]])
}
function opening([a, b]: Side, door: Door) {
  const x = b[0] - a[0],
    y = b[1] - a[1]
  const [dx, dy] = [door.at[0] - a[0], door.at[1] - a[1]]
  const l = Math.hypot(x, y)
  if (!l || Math.abs(dx * y - dy * x) > 0.02 * l) return []
  const t = (dx * x + dy * y) / (l * l)
  const r = door.width / (2 * l)
  return t > 1 || t < 0 ? [] : [{ start: Math.max(0, t - r), end: Math.min(t + r, 1) }]
}
function segments(side: Side, doors: Door[]) {
  const [a, b] = side
  const at = (t: number): XY => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
  const apertures = doors.flatMap((d) => opening(side, d)).sort((u, v) => u.start - v.start)
  let t = 0
  const walls: Side[] = []
  for (const gap of apertures) {
    if (gap.start > t) walls.push([at(t), at(gap.start)])
    t = Math.max(t, gap.end)
  }
  if (t < 1) walls.push([at(t), b])
  return walls
}
export function rails(plan: Plan) {
  const all = plan.rooms.flatMap((r) => sides(r.vertices))
  const unique = new Map<string, Side>()
  for (const side of all)
    unique.set(
      side
        .map((p) => p.join(','))
        .sort()
        .join(' '),
      side,
    )
  return [...unique.values()].flatMap((s) => segments(s, plan.doors))
}
export function camera(plan: Plan, angle: number) {
  const [x, y, w, h] = plan.view.split(' ').map(Number)
  const c = Math.cos(rad * angle),
    s = Math.sin(rad * angle)
  const pitch = 0.62
  const scale = Math.min(
    765 / (w * Math.abs(c) + h * Math.abs(s)),
    496 / (pitch * (h * Math.abs(c) + w * Math.abs(s))),
  )
  const a = scale * c,
    b = scale * s * pitch,
    d = scale * c * pitch,
    e = -scale * s
  const left = 500 - a * (x + w / 2) - e * (y + h / 2)
  const top = 357 - b * (x + w / 2) - d * (y + h / 2)
  function project([u, v]: XY, z = 0): XY {
    return [round(left + a * u + e * v), round(top + b * u + d * v - z)]
  }
  const points = (p: XY[], z = 0) => p.map((t) => project(t, z).join(',')).join(' ')
  const matrix = 'matrix(' + [a, b, e, d, left, top].join(' ') + ')'
  return { scale, project, points, matrix }
}
type Projection = ReturnType<typeof camera>
function quad(edge: Side, cam: Projection, levels: XY) {
  const [a, b] = edge
  const [lo, hi] = levels
  return [cam.project(a, lo), cam.project(b, lo), cam.project(b, hi), cam.project(a, hi)].join(' ')
}
function masonry(edge: Side, cam: Projection, height: number) {
  const [a, b] = edge
  const [ax, ay] = cam.project(a)
  const [bx, by] = cam.project(b)
  const cap = cam.points(edge, height)
  const tone = (bx - ax) * (by - ay) > 0
  return {
    depth: (ay + by) / 2,
    face: quad(edge, cam, [0, height]),
    tone,
    cap,
    base: cam.points(edge),
  }
}
function rectangle(f: Plan['fittings'][number], u: number, v: number) {
  const c = Math.cos(f.angle * rad),
    s = Math.sin(f.angle * rad)
  return [f.x + u * c - v * s, f.y + u * s + v * c] as XY
}
type Fitting = Plan['fittings'][number]
function footprint(f: Fitting) {
  const w = f.w / 2,
    h = f.h / 2
  if (f.kind === 'pillar' || f.kind === 'platform') {
    return Array.from({ length: 16 }, (_, i) =>
      rectangle(f, w * Math.cos((i * Math.PI) / 8), h * Math.sin((i * Math.PI) / 8)),
    )
  }
  return [rectangle(f, -w, -h), rectangle(f, w, -h), rectangle(f, w, h), rectangle(f, -w, h)]
}
function raised(f: Fitting) {
  if (f.kind === 'pillar') return 126
  if (f.kind === 'platform') return 16
  return 33
}
function fixture(f: Fitting, cam: Projection) {
  const w = f.w / 2,
    h = f.h / 2
  const box = footprint(f)
  const lift = Math.max(
    2,
    Math.min(raised(f), f.height * cam.scale * (f.kind === 'seat' ? 0.36 : 0.68)),
  )
  const panels = sides(box).filter(([a, b]) => cam.project(a)[0] > cam.project(b)[0])
  const faces = panels.map((s) => quad(s, cam, [0, lift]))
  const corners = box.map((p) => cam.project(p, lift))
  const dark = ['cabinet', 'counter', 'bars', 'telephone'].includes(f.kind)
  const detail = f.kind === 'bed' || f.kind === 'seat'
  return {
    depth: cam.project([f.x, f.y])[1] + (f.kind === 'pillar' ? 1 : 0),
    back: f.kind === 'seat' ? quad([box[0], box[1]], cam, [lift, lift * 1.94]) : '',
    kind: f.kind,
    dark,
    detail,
    shadow: cam.points(box),
    lid: corners.join(' '),
    faces,
    stripe: cam.points([rectangle(f, -w, -h * 0.48), rectangle(f, w, -h * 0.48)], lift),
  }
}
export function section(plan: Plan, angle: number) {
  const cam = camera(plan, angle)
  const wallHeight = Math.min(36, Math.max(8, cam.scale * 1.12))
  const ring = plan.hull
  const area = ring.reduce((sum, [x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return sum + x * v - y * u
  }, 0)
  const base = sides(area < 0 ? [...ring].reverse() : ring)
    .filter(([a, b]) => cam.project(a)[0] > cam.project(b)[0])
    .map((edge) => quad(edge, cam, [-17, 0]))
  const walls = rails(plan).map((edge) => masonry(edge, cam, wallHeight))
  const furniture = plan.fittings.filter((f) => f.kind !== 'painting').map((f) => fixture(f, cam))
  const layers = [...walls, ...furniture].sort((a, b) => a.depth - b.depth)
  const rooms = plan.rooms.map((r) => ({ ...r, center: cam.project([r.x, r.y]) }))
  return {
    ...cam,
    base,
    layers,
    rooms,
    outline: cam.points(plan.hull),
    shadow: cam.points(plan.hull, -18),
  }
}
