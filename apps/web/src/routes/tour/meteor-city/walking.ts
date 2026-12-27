import { memorialStart } from './memorial'
// Metres in the shared street frame. North is -Z. The three rooms have local floors.
export type Point = { x: number; z: number }
export type Area = 'city' | 'auditorium' | 'audiovisuel' | 'repetition'
export type Rect = [number, number, number, number]
export interface Placement {
  x: number
  z: number
  turn: number
  bounds: Rect
}

export const placements: Record<string, Placement> = {
  abords: { x: 0, z: -28, turn: 0, bounds: [-9, 9, -65, -14] },
  quartier: { x: 0, z: 0, turn: 0, bounds: [-20, 20, -14, 14] },
  decharge: { x: 0, z: 30, turn: 2, bounds: [-48, 48, 14, 46] },
  foret: { x: 0, z: 66, turn: 2, bounds: [-31, 31, 46, 100] },
  'vallee-brumeuse': { x: -5.9, z: 120, turn: 2, bounds: [-44, 44, 100, 140] },
  decombres: { x: 1.3, z: 146, turn: 2, bounds: [-16, 17, 140, 165] },
  cimetiere: { x: -21, z: -21, turn: 1, bounds: [-40, -9, -39, -14] },
  usine: { x: 25, z: -21, turn: -1, bounds: [9, 45, -43, -14] },
}

export function areaFor(id: string): Area {
  if (id === 'auditorium' || id === 'repetition' || id === 'audiovisuel') return id
  return 'city'
}

export function district(area: Area, p: Point) {
  if (area !== 'city') return area
  if (p.z < -36.73 && Math.abs(p.x) < 5) return 'eglise'
  return Object.keys(placements).find((id) => inside(p, placements[id].bounds)) ?? 'quartier'
}

export function inside(p: Point, [left, right, north, south]: Rect) {
  return p.x >= left && p.x <= right && p.z >= north && p.z <= south
}

// Guidance only. Manual walking uses the surfaces of the rendered models.
export const lanes: Record<Area, Rect[]> = {
  city: [
    [-2.85, 2.85, -23, 14],
    [-1.85, 1.85, 13, 46],
    [-1.22, 1.22, 45, 100],
    [-1.25, 1.25, 99, 140],
    [-2, 3, 139, 149],
    [-34, 10, -21.95, -20.05],
    [-19.05, -18.43, -24, -20.9],
    [-8.95, 9, -22.6, -18.5],
    [8.9, 24.5, -30.8, -15.2],
    [23, 31, -30.6, -27.5],
    [-1.12, 1.12, -40, -21],
    [-4.7, 4.7, -35.6, -25.5],
    [-4.38, 4.38, -39.8, -38.1],
    [-0.88, 0.88, -51.3, -38.5],
  ],
  auditorium: [
    [-8.3, 8.3, 12.32, 12.8],
    [-8.2, -6.9, 12.32, 14.06],
    [6.9, 8.2, 12.32, 14.06],
    [-0.64, 0.64, -6.8, 13],
    [-6, 6, -6.8, -6],
  ],
  audiovisuel: [
    [-2.44, -1.45, 0, 3],
    [-2.44, 1.25, 0.6, 2.6],
  ],
  repetition: [
    [-5.8, 5.8, 2.6, 4.42],
    [-1.5, 2.6, -1.8, 3.8],
  ],
}

export function eyeHeight(area: Area, z: number) {
  if (area !== 'auditorium') return 1.62
  return 1.62 + Math.max(0, Math.min(3.024, ((z + 5.88) * 0.252) / 1.49))
}

export type Start = [number, number, number]
export const starts: Record<string, Start> = {
  quartier: [0, 9, 0],
  abords: [0, -17, 0],
  eglise: [0, -38.7, 0],
  decharge: [0, 16, 2],
  foret: [0, 48, 2],
  'vallee-brumeuse': [0, 102, 2],
  decombres: [1.3, 141, 2],
  cimetiere: memorialStart,
  usine: [11, -21, -1],
  audiovisuel: [-2, 2, 0],
  auditorium: [0, 12.55, 0],
  repetition: [2.12, 3.5, 0],
}

export interface Exit extends Point {
  to: string
  arrival?: Start
}
export const exits: Record<string, Exit[]> = {
  quartier: [
    { to: 'abords', x: 0, z: -14 },
    { to: 'decharge', x: 0, z: 14 },
  ],
  abords: [
    { to: 'eglise', x: 0, z: -36.73 },
    { to: 'cimetiere', x: -9, z: -21 },
    { to: 'usine', x: 9, z: -21 },
    { to: 'quartier', x: 0, z: -14 },
  ],
  eglise: [
    { to: 'audiovisuel', x: -4.3, z: -39, arrival: starts.audiovisuel },
    { to: 'auditorium', x: 4.3, z: -39, arrival: [7.42, 13, 1] },
    { to: 'abords', x: 0, z: -36.73 },
  ],
  audiovisuel: [{ to: 'eglise', x: -2.02, z: 3.05, arrival: [-2.85, -39, -1] }],
  auditorium: [
    { to: 'eglise', x: 7.42, z: 14.17, arrival: [2.85, -39, 1] },
    { to: 'repetition', x: -7.42, z: 14.17, arrival: starts.repetition },
  ],
  repetition: [{ to: 'auditorium', x: 2.12, z: 4.55, arrival: [-7.42, 13, -1] }],
  cimetiere: [{ to: 'abords', x: -9, z: -21 }],
  usine: [{ to: 'abords', x: 9, z: -21 }],
  decharge: [
    { to: 'foret', x: 0, z: 46 },
    { to: 'quartier', x: 0, z: 14 },
  ],
  foret: [
    { to: 'vallee-brumeuse', x: 0, z: 100 },
    { to: 'decharge', x: 0, z: 46 },
  ],
  'vallee-brumeuse': [
    { to: 'decombres', x: 1.3, z: 140 },
    { to: 'foret', x: 0, z: 100 },
  ],
  decombres: [{ to: 'vallee-brumeuse', x: 1.3, z: 140 }],
}

export function doorway(id: string, p: Point) {
  return exits[id].find((e) => e.arrival && Math.hypot(p.x - e.x, p.z - e.z) < 0.65)
}

// Route to the other side of a boundary, so stopping on the seam never leaves
// a pedestrian in the old district. Doors trigger just before their surface.
function destination(id: string, exit: Exit): Point {
  const { x, z, to } = exit
  if (exit.arrival) return { x, z: z - 0.18 }
  if (to === 'eglise') return { x: 0, z: -37.2 }
  if (id === 'eglise') return { x: 0, z: -36.2 }
  const [left, right, north, south] = placements[to].bounds
  return {
    x: Math.min(right - 0.5, Math.max(left + 0.5, x)),
    z: Math.min(south - 0.5, Math.max(north + 0.5, z)),
  }
}

function overlap(a: Rect, b: Rect) {
  const left = Math.max(a[0], b[0]),
    right = Math.min(a[1], b[1])
  const north = Math.max(a[2], b[2]),
    south = Math.min(a[3], b[3])
  if (left > right || north > south) return
  return { x: (left + right) / 2, z: (north + south) / 2 }
}

// A straight segment inside a lane is always walkable. Join adjacent lanes
// through the centre of their overlap, using the fewest turns possible.
export function route(id: string, position: Point, exit: Exit): Point[] {
  const paths = lanes[areaFor(id)]
  const goal = destination(id, exit)
  if (!paths.some((rect) => inside(position, rect))) {
    const distance = (p: Point) => Math.hypot(p.x - position.x, p.z - position.z)
    const nearest = paths
      .map(([l, r, n, s]) => ({
        x: Math.min(r, Math.max(l, position.x)),
        z: Math.min(s, Math.max(n, position.z)),
      }))
      .sort((a, b) => distance(a) - distance(b))[0]
    return [nearest, ...route(id, nearest, exit)]
  }
  const queue = paths
    .filter((rect) => inside(position, rect))
    .map((rect) => ({ rect, via: [] as Point[] }))
  const seen = new Set(queue.map((step) => step.rect))
  for (const { rect, via } of queue) {
    if (inside(goal, rect)) return [...via, goal]
    for (const next of paths) {
      if (seen.has(next)) continue
      const point = overlap(rect, next)
      if (!point) continue
      seen.add(next)
      queue.push({ rect: next, via: [...via, point] })
    }
  }
  return []
}
