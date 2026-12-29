import { other, type Point } from './model'
import type { Atlas } from './atlas.svelte'

export type Position = Point & { id: string; level: number }
export type Size = { width: number; height: number }
const angular = (rank: number, count: number) => (rank / count - 0.25) * Math.PI * 2
const anchors = [
  'queen-oito',
  'prince-woble',
  'prince-tubeppa',
  'longhi',
  'class-envoys',
  'bill',
  'melody',
  'mizaistom-nana',
  'prince-zhanglei',
]
function primary(atlas: Atlas) {
  const first = atlas.direct.map((e) => other(e, atlas.focus))
  if (atlas.focus === 'kurapika') first.sort((a, b) => anchors.indexOf(a) - anchors.indexOf(b))
  return first
}
function outer(atlas: Atlas, first: string[]) {
  const seen = new Set([atlas.focus, ...first])
  return first.flatMap((id, parent) => {
    const children: string[] = []
    for (const edge of atlas.visible) {
      if (edge.a !== id && edge.b !== id) continue
      const next = other(edge, id)
      if (!seen.has(next)) {
        children.push(next)
        seen.add(next)
      }
    }
    return children.map((id, i) => ({ id, parent, offset: i - (children.length - 1) / 2 }))
  })
}
function arc(size: Size, angle: number, scale: number) {
  return { x: Math.cos(angle) * size.width * scale, y: Math.sin(angle) * size.height * scale }
}
function rim(size: Size) {
  const small = size.width < 580
  return {
    width: Math.max(120, size.width / 2 - (small ? 54 : 78)),
    height: Math.max(130, size.height / 2 - (small ? 91 : Math.max(104, size.height * 0.18))),
  }
}
const seats = [
  [-0.235, -0.221],
  [-0.101, -0.29],
  [0.145, -0.259],
  [0.325, -0.115],
  [0.334, 0.134],
  [0.121, 0.25],
  [-0.115, 0.262],
  [-0.298, 0.162],
  [-0.366, -0.054],
]
const smallSeats = [
  [-0.265, -0.235],
  [-0.032, -0.258],
  [0.245, -0.226],
  [0.336, -0.035],
  [0.341, 0.132],
  [0.115, 0.279],
  [-0.122, 0.276],
  [-0.345, 0.144],
  [-0.344, -0.045],
]
function seating(id: string, radii: Size, i: number) {
  const [x, y] = (radii.width < 580 ? smallSeats : seats)[anchors.indexOf(id)] ?? seats[i % 9]
  return { x: x * radii.width, y: y * radii.height }
}
function singleLayer(atlas: Atlas, direct: string[], size: Size) {
  const points: Position[] = [{ id: atlas.focus, x: 0, y: 0, level: 0 }]
  if (direct.length === 1) {
    const shift = size.width * 0.198
    points[0].x = -shift
    points.push({ id: direct[0], level: 1, x: shift, y: 0 })
    return points
  }
  const align = atlas.focus === 'kurapika' && direct.length >= 5
  const radii = {
    width: size.width * (size.width < 580 ? 0.315 : 0.335),
    height: size.height * 0.258,
  }
  for (const [i, id] of direct.entries()) {
    const angle =
      direct.length < 3
        ? i * Math.PI + 0.095
        : angular(i + (direct.length % 2 === 0 ? 0.5 : 0.23), direct.length)
    const p = align ? seating(id, size, i) : arc(radii, angle, 1)
    points.push({ id, level: 1, ...p })
  }
  return points
}
// Keep each branch of the royal deck in the same sector as the
// reader moves through chapters. A tall table seats the groups in rows.
const court: Record<string, number[][]> = {
  'queen-oito': [
    [-0.084, -0.219],
    [-0.115, -0.13],
  ],
  'prince-woble': [
    [0.047, -0.266],
    [0.034, -0.286],
  ],
  'prince-tubeppa': [
    [0.183, -0.192],
    [0.158, -0.126],
  ],
  longhi: [
    [0.231, 0.022],
    [0.352, -0.133],
  ],
  'class-envoys': [
    [0.157, 0.205],
    [0.145, 0.12],
  ],
  bill: [
    [0.039, 0.266],
    [0.204, 0.295],
  ],
  melody: [
    [-0.104, 0.219],
    [-0.121, 0.161],
  ],
  'mizaistom-nana': [
    [-0.228, 0.066],
    [-0.211, -0.009],
  ],
  'prince-zhanglei': [
    [-0.225, -0.139],
    [-0.32, -0.139],
  ],
  'prince-benjamin': [
    [0.324, -0.174],
    [0.298, -0.274],
  ],
  'beyond-netero': [
    [0.362, 0.086],
    [0.34, 0.005],
  ],
  'woble-guard': [
    [0.292, 0.242],
    [0.361, 0.161],
  ],
  'prince-kacho': [
    [-0.218, 0.286],
    [-0.023, 0.285],
  ],
  'prince-fugetsu': [
    [-0.287, 0.226],
    [-0.23, 0.299],
  ],
  'kakin-royal-army': [
    [-0.388, 0.043],
    [-0.355, 0.134],
  ],
  saiyu: [
    [-0.352, -0.096],
    [-0.397, -0.004],
  ],
  'onior-longbao': [
    [-0.328, -0.263],
    [-0.322, -0.276],
  ],
  babimyna: [
    [-0.159, -0.294],
    [-0.124, -0.278],
  ],
}
function orbit(atlas: Atlas, size: Size) {
  const direct = primary(atlas)
  const outside = outer(atlas, direct)
  if (!outside.length) return singleLayer(atlas, direct, size)
  const radii = rim(size)
  const angle = (i: number) =>
    direct.length < 3
      ? (i + 0.03) * Math.PI
      : angular(i + (direct.length % 2 === 0 ? 0.5 : 0.25), direct.length)
  const positions: Position[] = [{ id: atlas.focus, x: 0, y: 0, level: 0 }]
  direct.forEach((id, i) => positions.push({ id, level: 1, ...arc(radii, angle(i), 0.59) }))
  outside.forEach(({ id, parent, offset }) => {
    const distance = Math.min(0.59, (2 * Math.PI) / Math.max(9, outside.length))
    positions.push({ id, level: 2, ...arc(radii, angle(parent) + offset * distance, 1) })
  })
  if (
    atlas.focus === 'kurapika' &&
    direct.length >= 5 &&
    positions.every((p) => !p.level || court[p.id])
  ) {
    return positions.map((p) => {
      if (!p.level) return p
      const [x, y] = court[p.id][Number(size.width < 760)]
      return { ...p, x: x * size.width, y: y * size.height }
    })
  }
  return separate(positions, size)
}
function nudge(a: Position, b: Position, gap: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const x = gap.x - Math.abs(dx),
    y = gap.y - Math.abs(dy)
  if (x <= 0 || y <= 0) return
  const axis = x < y ? 'x' : 'y'
  const shift = Math.sign(b[axis] - a[axis] || 1) * Math.min(x, y) * 0.52
  if (a.level) a[axis] -= shift
  if (b.level) b[axis] += shift
}
function separate(points: Position[], size: Size) {
  const gap =
    size.width < 760
      ? { x: Math.min(93, size.width * 0.22), y: 86 }
      : { x: Math.min(140, size.width * 0.13), y: Math.min(174, size.height * 0.222) }
  for (let i = 0; i < 24; i++) {
    for (let n = 0; n < points.length; n++) {
      for (const b of points.slice(n + 1)) nudge(points[n], b, gap)
    }
  }
  return points
}
function chain(atlas: Atlas, size: Size) {
  const ids = [atlas.focus]
  for (const e of atlas.path) ids.push(other(e, ids[ids.length - 1]))
  if (!atlas.path.length) ids.push(atlas.target)
  const fit = Math.max(2, Math.floor(size.width / 230))
  const cols = ids.length <= fit ? ids.length : Math.ceil(ids.length / Math.ceil(ids.length / fit))
  const rows = Math.ceil(ids.length / cols)
  const dx = Math.min(345, (size.width - (size.width < 580 ? size.width * 0.46 : 214)) / (cols - 1))
  const dy = Math.min(248, (size.height * 0.49) / Math.max(1, rows - 1))
  return ids.map((id, i) => {
    const row = Math.floor(i / cols)
    const col = row % 2 === 0 ? i % cols : cols - 1 - (i % cols)
    return {
      id,
      x: (col - (cols - 1) / 2) * dx,
      y: (row - (rows - 1) / 2) * dy,
      level: i === 0 ? 0 : 1,
    }
  })
}
export function geometry(atlas: Atlas, size: Size) {
  const points = atlas.mode === 'path' && atlas.target ? chain(atlas, size) : orbit(atlas, size)
  const entries = points.map((p) => ({
    ...p,
    x: p.x + (atlas.points[p.id]?.x ?? 0),
    y: p.y + (atlas.points[p.id]?.y ?? 0),
  }))
  return entries
}
