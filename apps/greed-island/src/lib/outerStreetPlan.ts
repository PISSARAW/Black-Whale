import { aspect, type Point } from '@black-whale/island-kit/geography'

export type StreetLeg = {
  from: Point
  to: Point
  length: number
  tangent: [number, number]
  widths: [number, number]
}

export function outerStreetLegs(points: Point[], widths: number[]): StreetLeg[] {
  return points.slice(1).flatMap((to, i) => {
    const from = points[i]
    const dx = to.x - from.x
    const dz = (to.y - from.y) / aspect
    const length = Math.hypot(dx, dz)
    if (length < 0.001) return []
    return [
      { from, to, length, tangent: [dx / length, dz / length], widths: [widths[i], widths[i + 1]] },
    ]
  })
}

export function streetPosition(leg: StreetLeg, along: number, aside = 0): Point {
  const {
    from,
    tangent: [x, z],
  } = leg
  return { x: from.x + x * along - z * aside, y: from.y + (z * along + x * aside) * aspect }
}

export function streetHalfSpan(leg: StreetLeg, along: number) {
  return leg.widths[0] + ((leg.widths[1] - leg.widths[0]) * along) / leg.length
}

export function streetContains(leg: StreetLeg, world: Point) {
  const [x, z] = leg.tangent
  const along = Math.max(
    0,
    Math.min(leg.length, (world.x - leg.from.x) * x + ((world.y - leg.from.y) / aspect) * z),
  )
  const center = streetPosition(leg, along)
  return Math.hypot(world.x - center.x, (world.y - center.y) / aspect) < streetHalfSpan(leg, along)
}

export const mainStreetWidth = 9
export const sidewalkWidth = 2
export const sideStreetWidth = 4
export const sideStreetStart = 20

export function sideStreetOffset(leg: StreetLeg, along: number) {
  return streetHalfSpan(leg, along) - sideStreetWidth * 0.9
}

export function crossStreetPosition(leg: StreetLeg) {
  const along = leg.length / 2
  if (leg.length < 25 || streetHalfSpan(leg, along) < 14) return
  return along
}

export function crossStreetEnds(leg: StreetLeg, along: number) {
  const edge = sideStreetOffset(leg, along)
  return [streetPosition(leg, along, -edge), streetPosition(leg, along, edge)]
}

export function sideStreetStartAt(leg: StreetLeg) {
  if (leg.widths[1] <= sideStreetStart) return
  if (leg.widths[0] >= sideStreetStart) return 0
  return (leg.length * (sideStreetStart - leg.widths[0])) / (leg.widths[1] - leg.widths[0])
}

export function outerSideStreets(legs: StreetLeg[]) {
  const end = legs.at(-1)!
  const sides = [-1, 1].map((side) =>
    legs.flatMap((leg) => {
      const start = sideStreetStartAt(leg)
      if (start === undefined) return []
      const finish = leg === end ? entrySquareAt(end) : leg.length
      return [start, finish].map((along) =>
        streetPosition(leg, along, side * sideStreetOffset(leg, along)),
      )
    }),
  )
  const cross = legs.flatMap((leg) => {
    const along = crossStreetPosition(leg)
    return along === undefined ? [] : [crossStreetEnds(leg, along)]
  })
  return [...sides, ...cross, crossStreetEnds(end, entrySquareAt(end))].filter(
    (points) => points.length > 1,
  )
}

export function entrySquareAt(leg: StreetLeg) {
  return leg.length - 12
}
