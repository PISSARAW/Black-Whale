import { aspect, type Point } from './geography'
import { offset } from './placeLayout'
import { worldSites } from './worldPassages'

type PlanPoint = readonly [x: number, z: number]

type DistrictPlan = {
  shift: PlanPoint
  scale: number
  turn?: number
  extent: PlanPoint
  stops: readonly PlanPoint[]
  approach?: readonly PlanPoint[]
}

const plans = {
  '12': {
    shift: [18, 0],
    scale: 0.37,
    extent: [32, 27],
    approach: [
      [1.6, 16.35],
      [9.6, 16.35],
    ],
    stops: [
      [0, 25],
      [0, 7],
    ],
  },
  '18': {
    shift: [7.2, 8.5],
    scale: 0.45,
    extent: [19, 20],
    approach: [
      [0.3, 7.1],
      [4.3, 7.1],
      [6.3, 11.1],
    ],
    stops: [
      [0, 14],
      [0, 3.8],
    ],
  },
  '20': {
    shift: [0.8, -16.3],
    scale: 0.64,
    extent: [15, 22],
    stops: [
      [-1.3, 17],
      [-0.3, 0],
    ],
  },
  '21': {
    shift: [-10, 17],
    scale: 0.53,
    turn: Math.PI,
    extent: [23, 24],
    stops: [
      [-1.2, 20],
      [0.1, 0],
    ],
  },
  '22': {
    shift: [9.5, -17.25],
    scale: 0.65,
    turn: Math.PI / 2,
    extent: [22, 16],
    stops: [
      [-19, -2.85],
      [-10.2, -2.35],
      [-10.2, -4.1],
      [-10.2, -5.9],
    ],
  },
  '23': {
    shift: [17.6, -1.5],
    scale: 0.59,
    extent: [23, 23],
    approach: [[5.2, 11.6]],
    stops: [
      [0, 23],
      [0, 7],
    ],
  },
  '24': {
    shift: [21.5, 5],
    scale: 0.62,
    turn: -Math.PI / 2,
    extent: [30.5, 29],
    stops: [
      [-1, 28.5],
      [0, 17],
      [-4, 7],
    ],
  },
  '48': {
    shift: [12, -1.7],
    scale: 0.39,
    turn: -Math.PI / 2,
    extent: [24, 34],
    approach: [
      [0, 0.86],
      [4.75, 0.86],
      [6.75, -3.35],
    ],
    stops: [
      [-6, 1],
      [-6.6, -16],
    ],
  },
} satisfies Record<string, DistrictPlan>

export type AtlasDistrict = DistrictPlan & {
  entry: string
  center: Point
  cosine: number
  sine: number
  halfWidth: number
  halfDepth: number
}

export const atlasDistricts: AtlasDistrict[] = Object.entries<DistrictPlan>(plans).map(
  ([entry, plan]) => {
    const cosine = Math.cos(plan.turn ?? 0)
    const sine = Math.sin(plan.turn ?? 0)
    const [width, depth] = plan.extent
    return {
      ...plan,
      entry,
      center: offset(worldSites.get(entry)!, ...plan.shift),
      cosine,
      sine,
      halfWidth: plan.scale * (width * Math.abs(cosine) + depth * Math.abs(sine)),
      halfDepth: plan.scale * (depth * Math.abs(cosine) + width * Math.abs(sine)),
    }
  },
)

export function districtPoint(district: AtlasDistrict, [x, z]: PlanPoint) {
  const { center, scale, cosine, sine } = district
  return offset(center, scale * (x * cosine + z * sine), scale * (z * cosine - x * sine))
}

export function districtCoordinates(district: AtlasDistrict, point: Point): PlanPoint {
  const { center, scale, cosine, sine } = district
  const x = (point.x - center.x) / scale
  const z = (point.y - center.y) / (scale * aspect)
  return [x * cosine - z * sine, z * cosine + x * sine]
}

export function districtGap(district: AtlasDistrict, point: Point) {
  const { center, halfWidth, halfDepth, extent, scale } = district
  const gap = Math.max(
    Math.abs(point.x - center.x) - halfWidth,
    Math.abs(point.y - center.y) / aspect - halfDepth,
  )
  if (gap > 3) return gap
  const [x, z] = districtCoordinates(district, point)
  return Math.max(Math.abs(x) - extent[0], Math.abs(z) - extent[1]) * scale
}

export const soufrabiShore = [
  [-22, 6],
  [-17, 3.5],
  [-12, 0.8],
  [-7, -0.5],
  [-2, -0.4],
  [3, 0.7],
  [8, 2.4],
  [12, 4.7],
  [17, 7.7],
  [22, 8.5],
] as const

export function soufrabiShoreZ(x: number) {
  for (let index = 1; index < soufrabiShore.length; index++) {
    const [left, near] = soufrabiShore[index - 1]
    const [right, far] = soufrabiShore[index]
    if (x <= right) return near + (far - near) * Math.max(0, (x - left) / (right - left))
  }
  return soufrabiShore[soufrabiShore.length - 1][1]
}

export function approachShoreX(z: number) {
  return -3.2 + 5.7 * Math.exp(-((z + 2.8) ** 2) / 57) + 0.4 * Math.sin(z * 0.47)
}

function onQuaySpur(x: number, z: number) {
  return x > 11.1 && x < 20.8 && z > -3.1 && z < 5.9
}

export function soufrabiStreetHeight(x: number, z: number) {
  const levels = [
    { top: 3.25, next: 1.82, back: -13.1, front: -8.7, minX: -16.5, maxX: 9.5 },
    { top: 1.82, next: 0.5, back: -9.1, front: -5, minX: -19, maxX: 11 },
    { top: 0.5, next: 0.055, back: -5.2, front: -1.5, minX: -17.5, maxX: 12.5 },
  ]
  for (const { top, next, back, front, minX, maxX } of levels) {
    if (x < minX || x > maxX || z < back) continue
    if (z <= front) return top
    const stairs = [-10.2, -0.95, 7.7].some((axis) => Math.abs(x - axis) < 0.78)
    if (stairs && z < front + 1.93) return top + (next - top) * ((z - front) / 1.93)
  }
  if (onQuaySpur(x, z)) return 1.3
  return undefined
}

const lakeApproach = atlasDistricts.find(({ entry }) => entry === '48')!

export function inDistrictWater(point: Point) {
  if (districtGap(lakeApproach, point) > 0) return false
  const [x, z] = districtCoordinates(lakeApproach, point)
  return Math.abs(z) < 12.5 && x > approachShoreX(z) && x < 11.5
}
