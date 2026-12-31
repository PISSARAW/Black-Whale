import { aspect, rockyArea, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'

const plans = [
  [1.7, -5.35, 0.24, 3.65, 7.7],
  [7, -5.35, 0.38, 2.25, 4.7],
  [10, -6.6, 0.26, 3.25, 6.85],
  [12.4, -4.4, 0.31, 1.75, 3.95],
  [3.7, -9.6, 0.26, 2.15, 4.95],
  [5.35, -8.85, 0.25, 2.65, 5.8],
  [11.6, -9.45, 0.27, 2.3, 5.15],
] as const

const shelterTurns = [0.32, 0.49, 0.23, -0.14, -0.48, 0.12, 0.64]
export const shelterDoorFraction = 0.63
export const shelterDoorHalf = 0.43
export const shelterPlanks = [
  { x: -0.43, z: -0.22, width: 0.33, depth: 0.79, height: 0.18 },
  { x: 0.46, z: -0.31, width: 0.29, depth: 0.39, height: 0.31 },
]

export const shelterSites = plans.map(([x, z, scale, radius, height], index) => {
  const center = offset(rockyArea, x, z)
  const turn = shelterTurns[index]
  const outer = Math.max(1.02, radius * scale)
  const reach = outer + 0.73
  return {
    center,
    radius: outer,
    height: Math.max(3.43, height * scale),
    turn,
    index,
    approach: offset(center, Math.sin(turn) * reach, Math.cos(turn) * reach),
  }
})

export const shelterClearings = shelterSites.map(({ center, radius, turn }) => {
  const approach = 0.94
  const side = radius + 0.08
  return {
    center: offset(center, (Math.sin(turn) * approach) / 2, (Math.cos(turn) * approach) / 2),
    width: side * 2,
    depth: side * 2 + approach,
    angle: turn,
    footpath: true as const,
  }
})

export type ShelterSite = (typeof shelterSites)[number]

function shelterCoordinates(site: ShelterSite, point: Point) {
  const x = point.x - site.center.x
  const z = (point.y - site.center.y) / aspect
  const sin = Math.sin(site.turn)
  const cos = Math.cos(site.turn)
  return [x * cos - z * sin, x * sin + z * cos]
}

export function shelterRoomAt(point: Point) {
  return shelterSites.find((site) => {
    const [x, z] = shelterCoordinates(site, point)
    return Math.hypot(x, z) < site.radius * 0.81
  })
}

function shelterObstruction(site: ShelterSite, point: Point) {
  const reach = site.radius + 0.047
  if (
    Math.abs(point.x - site.center.x) > reach ||
    Math.abs(point.y - site.center.y) > reach * aspect
  )
    return 0
  const [x, z] = shelterCoordinates(site, point)
  const radius = Math.hypot(x, z)
  if (radius > reach) return 0
  if (z > 0 && Math.abs(x) < shelterDoorHalf - 0.025) return 0
  if (radius > site.radius * 0.81) return site.height
  const fixture = shelterPlanks.find(
    (piece) => Math.abs(x - piece.x) < piece.width / 2 && Math.abs(z - piece.z) < piece.depth / 2,
  )
  return fixture?.height ?? 0
}

export function shelterObstacle(point: Point) {
  return Math.max(...shelterSites.map((site) => shelterObstruction(site, point)))
}
