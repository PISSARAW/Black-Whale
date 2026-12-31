import { aspect, type Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { insideUrbanLot, overlaps, urbanDoor, type Area, type UrbanLot } from './urbanFootprints'
import { urbanWards, type UrbanWard } from './urbanPlans'

export type CityAvenue = {
  town: string
  name: string
  square: string
  gate: Point
  approach: Point
  direction: readonly [number, number]
  span: number
  yard: Point
  ward: UrbanWard
  lots: UrbanLot[]
}

const names: Record<string, readonly [string, string, string]> = {
  '12': ['Rue des Marchands', 'Place des Halles', 'Épicerie des Halles'],
  '13': ['Rue des Terrasses', 'Place des Balcons', 'Auberge des Terrasses'],
  '18': ['Rue des Enlumineurs', 'Place des Ateliers', 'Atelier des Enlumineurs'],
  '19': ['Rue du Bassin', 'Place des Capitaines', 'Auberge du Bassin'],
  '20': ['Rue de la Porte', 'Place de la Porte', 'Relais de la Porte'],
  '21': ['Boulevard des Tourelles', 'Place des Galeries', 'Galerie des Tourelles'],
  '22': ['Rue du Rivage', 'Place des Marins', 'Maison des Marins'],
  '23': ['Rue des Lanternes', 'Place des Lanternes', 'Atelier des Lanternes'],
  '24': ['Rue du Bourg', 'Place du Bourg', 'Auberge du Bourg'],
}

type AvenueSite = Pick<CityAvenue, 'gate' | 'direction'>

export function avenuePoint({ gate, direction: [dx, dz] }: AvenueSite, along: number, across = 0) {
  return offset(gate, along * dx - across * dz, along * dz + across * dx)
}

function avenueCoordinates({ gate, direction: [dx, dz] }: AvenueSite, point: Point) {
  const x = point.x - gate.x
  const z = (point.y - gate.y) / aspect
  return [x * dx + z * dz, -x * dz + z * dx] as const
}

const avenues: CityAvenue[] = []

export function cityAvenues() {
  return avenues
}

export function cityAvenueAt(point: Point) {
  return avenues.find((avenue) => {
    const [along, across] = avenueCoordinates(avenue, point)
    return along >= -0.5 && along <= avenue.span + 2.45 && Math.abs(across) <= 5.25
  })
}

type Fit = {
  terrain: (point: Point) => boolean
  building: (point: Point) => boolean
  reserved: Area[]
}

type Draft = Omit<CityAvenue, 'lots'>

function avenueLots(avenue: Draft, fit: Fit) {
  const lots: UrbanLot[] = []
  const [dx, dz] = avenue.direction
  const { plan } = avenue.ward
  const angle = Math.atan2(-dz, dx)
  for (let row = 0; row * 4 + 2.4 < avenue.span - 2.3; row++) {
    for (const side of [-1, 1]) {
      const index = row * 2 + Number(side === 1)
      const floors = 2 + Number(index % 3 === 1)
      const lot: UrbanLot = {
        ward: avenue.ward,
        entry: `urban-arrival-${avenue.town}-${index}`,
        center: avenuePoint(avenue, row * 4 + 2.4, side * 4.05),
        name: 'Maison · ' + avenue.name,
        width: 3.42,
        depth: 2.85,
        floors,
        height: floors * 2.38 + 0.12,
        shell: plan.roof,
        facing: -side,
        angle,
        color: plan.walls[index % plan.walls.length],
        roof: plan.roofs[index % plan.roofs.length],
        use: 'home',
      }
      if (!fitsAvenueLot(lot, { ...fit, reserved: [...fit.reserved, ...lots] })) continue
      lots.push(lot)
    }
  }
  const shop = lots.at(-1)
  if (shop) {
    shop.name = names[avenue.town][2]
    shop.use = avenue.town === '18' || avenue.town === '23' ? 'workshop' : 'shop'
    shop.shop = true
  }
  return lots
}

function fitsAvenueLot(lot: UrbanLot, { terrain, building, reserved }: Fit) {
  if (reserved.some((area) => overlaps(area, lot))) return false
  const edge = [-0.46, 0, 0.46]
  if (
    !edge.every((x) =>
      edge.every((z) => {
        const angle = lot.angle ?? 0
        return building(
          offset(
            lot.center,
            x * lot.width * Math.cos(angle) + z * lot.depth * Math.sin(angle),
            z * lot.depth * Math.cos(angle) - x * lot.width * Math.sin(angle),
          ),
        )
      }),
    )
  )
    return false
  const door = urbanDoor(lot, 0.46)
  return (
    terrain(door) && !reserved.some((area) => !area.footpath && insideUrbanLot(area, door, 0.18))
  )
}

function streetClear(avenue: Draft, fit: Fit) {
  const road = Array.from({ length: Math.ceil(avenue.span) + 1 }, (_, step) => step)
  return road.every((step) =>
    (step < 2 ? [0] : [-0.73, 0, 0.73]).every((across) => {
      const point = avenuePoint(avenue, Math.min(step, avenue.span), across)
      return (
        fit.terrain(point) &&
        !fit.reserved.some((area) => !area.footpath && insideUrbanLot(area, point, 0.2))
      )
    }),
  )
}

// Coordinates are offsets from the existing entrance, with the avenue heading in radians.
const layouts: Record<string, readonly [number, number, number, number]> = {
  '12': [22, -16, (13 * Math.PI) / 8, 18],
  '13': [4.86884, -1.13771, 0.29405, 14],
  '18': [-5.81302, -12.73612, -3.04617, 18],
  '19': [-1.76541, -4.67796, -1.93166, 18],
  '20': [0, 0, 1.42478, 18],
  '21': [-10.38447, 9.3895, 0.31207, 18],
  '22': [3.10031, 3.92276, 1.94917, 18],
  '23': [-12.92789, -5.37305, -1.7005, 18],
  '24': [4.80171, 1.39411, 1.85336, 18],
}

function fitAvenue(ward: UrbanWard, approach: Point, fit: Fit) {
  const [name, square] = names[ward.town]
  const [x, z, angle, span] = layouts[ward.town]
  const gate = offset(approach, x, z)
  const direction = [Math.cos(angle), Math.sin(angle)] as const
  const draft = {
    town: ward.town,
    name,
    square,
    gate,
    approach,
    direction,
    span,
    ward,
    yard: avenuePoint({ gate, direction }, span),
  }
  if (!streetClear(draft, fit)) return
  return { ...draft, lots: avenueLots(draft, fit) }
}

export function fitCityAvenues(gates: Map<string, Point>, fit: Fit) {
  const towns = new Set<string>()
  for (const ward of urbanWards) {
    if (towns.has(ward.town)) continue
    const gate = gates.get(ward.town)
    if (!gate) continue
    towns.add(ward.town)
    const result = fitAvenue(ward, gate, {
      ...fit,
      reserved: [...fit.reserved, ...avenues.flatMap(({ lots }) => lots)],
    })
    if (result) avenues.push(result)
  }
  return avenues.flatMap(({ lots }) => lots)
}
