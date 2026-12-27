import type { Area, Point } from './walking'
import type { children } from './players'

export type ChildId = (typeof children)[number][0]
type Stop = [number, number, Area?]
interface Walk {
  speed: number
  start: number
  stops: Stop[]
}

// Shared street coordinates. Consecutive stops with different floors are
// opposite sides of the same doorway. Each child retraces their own route.
export const walks: Record<ChildId, Walk> = {
  'chrollo-lucilfer': {
    speed: 1.04,
    start: 1,
    stops: [
      [1.3, 12],
      [0.65, 6.6],
      [0.45, -4],
      [0.45, -21],
      [0.4, -32],
      [0.35, -39],
      [-3.3, -39],
      [-2, 2.52, 'audiovisuel'],
      [-2, 1.3, 'audiovisuel'],
      [0.45, 1.3, 'audiovisuel'],
    ],
  },
  pakunoda: {
    speed: 0.91,
    start: 2,
    stops: [
      [-2.8, -39],
      [-0.45, -39],
      [-0.45, -20],
      [-6, -21],
      [-15, -21],
      [-26, -21],
    ],
  },
  shalnark: {
    speed: 1.18,
    start: 1,
    stops: [
      [-1.2, -6],
      [-1.15, 4],
      [-0.8, 15],
      [-1, 27],
      [-0.65, 39],
    ],
  },
  uvogin: {
    speed: 1.25,
    start: 1,
    stops: [
      [0.75, 38],
      [0.8, 18.3],
      [1.35, 12],
      [1.75, 2],
    ],
  },
  'franklin-bordeau': {
    speed: 0.83,
    start: 1,
    stops: [
      [-0.65, 16],
      [-0.75, 23],
      [-0.5, 35],
      [-0.72, 47],
      [-0.45, 59],
    ],
  },
  'nobunaga-hazama': {
    speed: 1.15,
    start: 1,
    stops: [
      [-0.42, -43],
      [0.34, -39],
      [3.3, -39],
      [7.42, 13.47, 'auditorium'],
      [7.42, 12.55, 'auditorium'],
      [0, 12.55, 'auditorium'],
      [0, 2, 'auditorium'],
      [0, 12.55, 'auditorium'],
      [-7.42, 12.55, 'auditorium'],
      [-7.42, 13.47, 'auditorium'],
      [2.12, 3.8, 'repetition'],
      [2.12, 3, 'repetition'],
      [-2, 3, 'repetition'],
    ],
  },
  'machi-komacine': {
    speed: 1.05,
    start: 1,
    stops: [
      [0.55, 43],
      [0.6, 50.5],
      [0.82, 62],
      [0.2, 75],
      [0.74, 89],
      [0.3, 105],
    ],
  },
  'phinks-magcub': {
    speed: 1.36,
    start: 1,
    stops: [
      [21, -21],
      [13, -21],
      [6, -20],
      [0, -21],
      [-1.5, -12],
      [-1.65, -3],
    ],
  },
  'feitan-portor': {
    speed: 1.1,
    start: 1,
    stops: [
      [-0.54, 78],
      [-0.45, 99],
      [-0.65, 118],
      [0.34, 135],
      [1.3, 146],
    ],
  },
}
export function createWalk(id: ChildId) {
  const { stops, speed, start } = walks[id]
  let index = start,
    step = 1,
    wait = 0
  const p = { x: stops[start][0], z: stops[start][1], area: stops[start][2] ?? ('city' as Area) }
  function advance(dt: number) {
    if (wait > 0) {
      wait -= dt
      return 0
    }
    const [x, z, area = 'city'] = stops[index + step]
    const distance = Math.hypot(x - p.x, z - p.z)
    const crossing = p.area !== area
    const travel = Math.min(speed * dt, distance)
    if (!crossing && travel < distance) {
      p.x += ((x - p.x) * travel) / distance
      p.z += ((z - p.z) * travel) / distance
      return travel
    }
    Object.assign(p, { x, z, area })
    index += step
    if (index === 0 || index === stops.length - 1) {
      step = -step
      wait = 2.4 + speed
    }
    return crossing ? 0 : travel
  }
  return { id, p, advance }
}

export function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.z - b.z)
}
