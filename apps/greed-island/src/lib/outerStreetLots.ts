import { aspect, type Point } from '@black-whale/island-kit/geography'
import { outerCities } from './outerCities'
import { outerCauseway, outerGroundAt, outerStreets } from './outerCityWorld'
import {
  crossStreetPosition,
  entrySquareAt,
  mainStreetWidth,
  outerSideStreets,
  sideStreetOffset,
  sideStreetWidth,
  sidewalkWidth,
  streetHalfSpan,
  streetPosition,
  type StreetLeg,
} from './outerStreetPlan'
import {
  insideUrbanLot,
  overlaps,
  urbanDoor,
  urbanFloorRise,
  urbanFootprintCoordinates,
  urbanPoint,
  type Area,
  type UrbanLot,
} from './urbanFootprints'
import { urbanWards, type UrbanWard } from './urbanPlans'

type Frontage = { ward: UrbanWard; leg: StreetLeg; index: number; last: boolean }
const uses = ['home', 'workshop', 'shop', 'inn', 'hall'] as const
const names = {
  '12': [
    'Maison du levant',
    'Atelier de menuiserie',
    'Épicerie du quai',
    'Auberge du levant',
    'Halle des marchands',
  ],
  '18': [
    'Maison à coupole',
    'Atelier des verres',
    'Papeterie des avenues',
    'Auberge des verriers',
    'Halle des enlumineurs',
  ],
}

function frontageLot({ ward, leg, index }: Frontage, along: number, row: number): UrbanLot {
  const span = streetHalfSpan(leg, along)
  const rear = Math.abs(row) > 1
  const side = Math.sign(row)
  const shallow = span < 15 || rear
  const width = shallow ? 4.7 : 6.7
  const depth = shallow ? 3.9 : 6
  const slot = (Math.floor(along / 9) + index + Number(side === 1)) % uses.length
  const floors = shallow || slot === 4 ? 2 : 3
  const [dx, dz] = leg.tangent
  const { walls, roofs } = ward.plan
  const setback = rear
    ? sideStreetOffset(leg, along) - sideStreetWidth / 2 - 0.8 - depth / 2
    : mainStreetWidth / 2 + sidewalkWidth + 0.4 + depth / 2
  return {
    ward,
    center: streetPosition(leg, along, side * setback),
    width,
    depth,
    floors,
    height: floors * urbanFloorRise + 0.12,
    angle: Math.atan2(-dz, dx),
    facing: rear ? side : -side,
    entry: `urban-avenue-${ward.town}-${index}-${Math.round(along)}-${row}`,
    name: names[ward.town as keyof typeof names][slot],
    use: uses[slot],
    color: walls[slot % walls.length],
    roof: roofs[slot % roofs.length],
    streetFront: true,
  }
}

function lotStaysOnStreet(lot: UrbanLot) {
  const door = urbanDoor(lot, 0.8)
  const corners = [-0.52, 0.52].flatMap((side) =>
    [-0.52, 0.52].map((end) => urbanPoint(lot, lot.width * side, lot.depth * end)),
  )
  return [door, ...corners].every((point) => {
    const ground = outerGroundAt(point)
    return ground?.city.town === lot.ward.town && !ground.local
  })
}

function legLots(frontage: Frontage) {
  const lots: UrbanLot[] = []
  const { leg } = frontage
  const cross = crossStreetPosition(leg)
  for (let along = 6.5; along < leg.length - 4.2; along += 8.6) {
    if (cross !== undefined && Math.abs(along - cross) < 6) continue
    if (frontage.last && Math.abs(along - entrySquareAt(leg)) < 6) continue
    for (const side of [-1, 1]) lots.push(frontageLot(frontage, along, side))
    if (streetHalfSpan(leg, along) >= 26) {
      for (const side of [-2, 2]) lots.push(frontageLot(frontage, along, side))
    }
  }
  return lots
}

function separatedByEdge(a: Area, b: Area) {
  const [x, z] = urbanFootprintCoordinates(a, b.center)
  const turn = (a.angle ?? 0) - (b.angle ?? 0)
  const cosine = Math.abs(Math.cos(turn))
  const sine = Math.abs(Math.sin(turn))
  return (
    Math.abs(x) > (a.width + b.width * cosine + b.depth * sine) / 2 + 0.35 ||
    Math.abs(z) > (a.depth + b.width * sine + b.depth * cosine) / 2 + 0.35
  )
}

function roadCenters(points: Point[]) {
  return points.slice(1).flatMap((to, i) => {
    const from = points[i]
    const length = Math.hypot(to.x - from.x, (to.y - from.y) / aspect)
    const steps = Math.max(1, Math.ceil(length / 0.7))
    return Array.from({ length: steps + 1 }, (_, step) => ({
      x: from.x + ((to.x - from.x) * step) / steps,
      y: from.y + ((to.y - from.y) * step) / steps,
    }))
  })
}

export function outerStreetLots(existing: UrbanLot[], reserved: Area[]) {
  const result: UrbanLot[] = []
  for (const city of outerCities) {
    const ward = urbanWards.find(({ id }) => id === city.town + '-0')!
    const legs = outerStreets(city)
    const boulevard = roadCenters(outerCauseway(city))
    const sideStreets = outerSideStreets(legs).flatMap(roadCenters)
    const candidates = legs.flatMap((leg, index) =>
      legLots({ ward, leg, index, last: index === legs.length - 1 }),
    )
    for (const lot of candidates) {
      if (!lotStaysOnStreet(lot)) continue
      if (boulevard.some((point) => insideUrbanLot(lot, point, mainStreetWidth / 2 + 0.3))) continue
      if (sideStreets.some((point) => insideUrbanLot(lot, point, sideStreetWidth / 2 + 0.3)))
        continue
      if ([...existing, ...reserved].some((other) => overlaps(lot, other))) continue
      if (result.some((other) => !separatedByEdge(lot, other) && !separatedByEdge(other, lot)))
        continue
      result.push(lot)
    }
  }
  return result
}
