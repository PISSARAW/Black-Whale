import { aspect, type Point } from './geography'
import { offset } from './placeLayout'

export const goreinuRestaurant = {
  entry: '70',
  label: 'Restaurant du recrutement',
  center: { x: 118.1, y: 333 },
  width: 9.2,
  depth: 8.6,
  ceiling: 3.64,
  doorway: 1.86,
  arrival: 1.58,
  tables: [
    { x: -1.7, z: 0.18, main: true },
    { x: 2.55, z: 1.22, main: false },
    { x: 2.55, z: -2.04, main: false },
  ],
  divider: { x: -2.84, z: 2.59, width: 2.88, depth: 0.13, height: 0.92 },
} as const

export function restaurantTableSize(main: boolean) {
  return main ? { width: 2.43, depth: 1.61 } : { width: 1.58, depth: 0.96 }
}

export function restaurantFixtures() {
  const fixtures = goreinuRestaurant.tables.map(({ x, z, main }) => {
    const { width, depth } = restaurantTableSize(main)
    return { x, z, width, depth: depth + 1.05, height: 1.35 }
  })
  return [...fixtures, goreinuRestaurant.divider]
}

export const nickes = {
  entry: '40',
  center: { x: 177.2, y: 331.5 },
  arrival: 9.1,
  mouth: 4.65,
  chamber: -1.15,
  rear: -8.9,
  floor: -1.85,
  approach: 9.65,
} as const

// Sections are ordered from the path in the woods to the back of the chamber.
export const nickesSections = [
  { z: nickes.approach, x: 0, width: 1.75, level: 0, height: 0 },
  { z: 7.6, x: 0.08, width: 1.65, level: -0.38, height: 0 },
  { z: 5.85, x: 0.03, width: 1.55, level: -0.88, height: 0 },
  { z: nickes.mouth, x: -0.28, width: 1.31, level: -1.2, height: 2.58 },
  { z: 2.85, x: -0.62, width: 1.27, level: -1.51, height: 2.48 },
  { z: 0.82, x: -0.41, width: 1.34, level: -1.75, height: 2.57 },
  { z: nickes.chamber, x: 0.42, width: 2.18, level: -1.83, height: 3.35 },
  { z: -3.2, x: 0.88, width: 4.87, level: nickes.floor, height: 4.45 },
  { z: -5.8, x: 0.9, width: 5.24, level: nickes.floor, height: 4.64 },
  { z: -7.75, x: 0.84, width: 4.55, level: nickes.floor, height: 3.92 },
  { z: nickes.rear, x: 0.6, width: 3.25, level: nickes.floor, height: 3.12 },
]

export const nickesArrival = offset(nickes.center, 0, nickes.arrival)
export const nickesGrade = offset(nickes.center, 0, nickes.approach)

export const nickesDais = { x: 1.56, z: -6.31, width: 2.58, depth: 1.62, height: 0.2 }

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function nickesSection(point: Point, rearMargin = 0) {
  const x = point.x - nickes.center.x
  const z = (point.y - nickes.center.y) / aspect
  if (Math.abs(x) > 8.5 || z < nickes.rear - rearMargin || z > nickes.approach) return
  const next = nickesSections.findIndex((section) => section.z < z)
  const far = nickesSections[next < 0 ? nickesSections.length - 1 : next]
  const near = nickesSections[next < 0 ? nickesSections.length - 2 : next - 1]
  const t = (near.z - Math.max(z, nickes.rear)) / (near.z - far.z)
  const side = Math.abs(x - mix(near.x, far.x, t))
  return {
    x,
    z,
    side,
    gap: side - mix(near.width, far.width, t),
    level: mix(near.level, far.level, t),
  }
}

export function nickesVisit(point: Point) {
  const section = nickesSection(point)
  if (!section || section.gap > -0.17) return
  if (section.z > nickes.mouth) return { entry: nickes.entry }
  const name =
    section.z > nickes.chamber ? 'Conduit du repaire de Nickes' : 'Salle de l’alliance de Nickes'
  return { entry: nickes.entry, name }
}

export function nickesObstacle(point: Point) {
  const z = (point.y - nickes.center.y) / aspect
  if (z < nickes.rear && z >= nickes.rear - 0.55 && Math.abs(point.x - nickes.center.x - 0.6) < 3.7)
    return 3
  const section = nickesSection(point)
  if (!section) return 0
  if (section.z <= nickes.mouth + 2.1 && section.gap > -0.17 && section.gap < 1.18) return 3
  return 0
}

export function nickesDaisHeight(section: NonNullable<ReturnType<typeof nickesSection>>) {
  const x = (section.x - nickesDais.x) / nickesDais.width
  const z = (section.z - nickesDais.z) / nickesDais.depth
  const radius = Math.hypot(x, z)
  return Math.max(0, Math.min(1, (1 - radius) * 4)) * nickesDais.height
}
