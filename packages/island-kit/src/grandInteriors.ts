type Footprint = { x: number; z: number; width: number; depth: number }
type Fixture = Footprint & { height: number }
type Doorway = { axis: 'x' | 'z'; x: number; z: number; opening: number; height: number }

export const doriasCasino = {
  entry: '57',
  width: 9.2,
  depth: 12.6,
  ceiling: 4.65,
  doorway: 2.08,
  doorHeight: 2.75,
  lobby: { axis: 'z', x: 0, z: 3.62, opening: 2.56, height: 3.05 },
  salon: { axis: 'z', x: 0, z: -3.43, opening: 2.09, height: 2.8 },
  machineX: 3.73,
  stoolX: 2.67,
  rows: [-2.83, -2.05, -1.27, -0.49, 0.29, 1.07, 1.85, 2.63, 3.32],
  poker: { x: 0, z: -5.08, width: 2.05, depth: 0.99, height: 0.84 },
  pokerSeats: [-1.46, 1.46],
} as const

export const limeiroCastle = {
  entry: '85',
  width: 18.4,
  depth: 13.2,
  ceiling: 6.35,
  doorway: 2.9,
  doorHeight: 3.88,
  study: { axis: 'x', x: -3.1, z: 1.8, opening: 1.94, height: 2.63 },
  banquet: { axis: 'x', x: 3.1, z: 2.45, opening: 2.67, height: 3.52 },
  choice: { axis: 'z', x: 0, z: -2.15, opening: 2.1, height: 2.83 },
  studyBack: -2.53,
  table: { x: 6.08, z: -0.73, width: 1.43, depth: 5.34, height: 0.81 },
  bed: { x: -1.66, z: -5.15, width: 1.76, depth: 2.42, height: 1.5 },
  case: { x: 1.13, z: -4.18, width: 1.02, depth: 0.64, height: 0.79 },
  shelf: { x: -6.08, z: -2.07, width: 5.03, depth: 0.58, height: 2.9 },
  desk: { x: -8.46, z: 0.91, width: 0.91, depth: 2.66, height: 0.99 },
  stacks: [
    { x: -7.58, z: -0.98, width: 0.75, depth: 0.65, height: 0.84 },
    { x: -6.97, z: 0.02, width: 0.73, depth: 0.73, height: 0.48 },
    { x: -6.13, z: 3.75, width: 0.82, depth: 0.69, height: 0.92 },
    { x: -7.34, z: 4.48, width: 1.02, depth: 0.8, height: 0.73 },
    { x: -6.14, z: 0.64, width: 0.65, depth: 0.6, height: 0.46 },
    { x: -5.24, z: -1.21, width: 0.63, depth: 0.58, height: 0.6 },
    { x: -6.5, z: 4.92, width: 0.69, depth: 0.65, height: 0.71 },
    { x: -7.52, z: 5.57, width: 0.61, depth: 0.56, height: 0.38 },
  ],
  bags: [
    [-8.34, -1.34],
    [-8.66, -0.67],
    [-7.87, 2.65],
    [-8.51, 2.79],
    [-8.58, 4.11],
    [-8.45, 5.12],
    [-7.24, 5.92],
    [-6.26, 5.98],
    [-5.57, 5.6],
    [-4.8, 5.9],
  ],
} as const

export function grandInterior(entry: string) {
  if (entry === doriasCasino.entry) return doriasCasino
  if (entry === limeiroCastle.entry) return limeiroCastle
}

function wallPair(door: Doorway, [start, end]: [number, number]): Footprint[] {
  const across = door.axis === 'z'
  const offset = across ? door.x : door.z
  return [
    [start, offset - door.opening / 2],
    [offset + door.opening / 2, end],
  ].map(([a, b]) => {
    const midpoint = (a + b) / 2
    const span = b - a
    return across
      ? { x: midpoint, z: door.z, width: span, depth: 0.23 }
      : { x: door.x, z: midpoint, width: 0.23, depth: span }
  })
}

const casinoWalls = [doriasCasino.lobby, doriasCasino.salon].flatMap((door) =>
  wallPair(door, [-doriasCasino.width / 2, doriasCasino.width / 2]),
)

const castleWalls = [
  ...[limeiroCastle.study, limeiroCastle.banquet].flatMap((door) =>
    wallPair(door, [-limeiroCastle.depth / 2, limeiroCastle.depth / 2]),
  ),
  ...wallPair(limeiroCastle.choice, [limeiroCastle.study.x, limeiroCastle.banquet.x]),
  { x: -6.15, z: limeiroCastle.studyBack, width: 6.1, depth: 0.23 },
]

export function grandPartitions(entry: string): Footprint[] {
  if (entry === doriasCasino.entry) return casinoWalls
  if (entry === limeiroCastle.entry) return castleWalls
  return []
}

export const banquetSeats = [-1, 1].flatMap((side) =>
  [-2.1, -1.23, -0.35, 0.52, 1.39, 2.26].map((z) => ({
    x: limeiroCastle.table.x + side * 1.07,
    z: limeiroCastle.table.z + z,
    side,
    width: 0.43,
    depth: 0.43,
    height: 1.03,
  })),
)

const casinoFixtures: Fixture[] = [
  doriasCasino.poker,
  ...doriasCasino.pokerSeats.map((x) => ({
    x,
    z: doriasCasino.poker.z,
    width: 0.47,
    depth: 0.47,
    height: 0.66,
  })),
  ...[-1, 1].flatMap((side) =>
    doriasCasino.rows.flatMap((z) => [
      { x: side * doriasCasino.machineX, z, width: 0.98, depth: 0.71, height: 2.07 },
      { x: side * doriasCasino.stoolX, z, width: 0.47, depth: 0.47, height: 0.66 },
    ]),
  ),
]
export const banquetGallery = {
  x: 6.14,
  z: -0.12,
  widthScale: 0.57,
  depthScale: 1.26,
  floor: 1.1775,
}
const gallery = banquetGallery

export function banquetGalleryLevel(x: number, z: number) {
  const across = Math.abs((x - gallery.x) / gallery.widthScale)
  const along = (z - gallery.z) / gallery.depthScale
  if (across <= 4.8 && along >= -4.46 && along <= -3.33) return 3.265 - gallery.floor
  if (Math.abs(across - 3.53) > 1.07 || along < -3.33 || along > 1.04) return undefined
  const step = Math.min(7, Math.floor((1.04 - along) / 0.52))
  return 1.42 + step * 0.26 - gallery.floor
}

const castleFixtures: Fixture[] = [
  limeiroCastle.table,
  limeiroCastle.bed,
  limeiroCastle.case,
  limeiroCastle.shelf,
  limeiroCastle.desk,
  ...limeiroCastle.stacks,
  ...banquetSeats,
  ...[-1, 1].flatMap((side) =>
    [-0.68, 4.36].map((z) => ({
      x: side * 2.71,
      z,
      width: 0.5,
      depth: 0.63,
      height: 1.76,
    })),
  ),
  ...limeiroCastle.bags.map(([x, z]) => ({ x, z, width: 0.45, depth: 0.45, height: 0.63 })),
  ...[-1, 1].map((side) => ({
    x: gallery.x + side * 2.51 * gallery.widthScale,
    z: gallery.z - 1.28 * gallery.depthScale,
    width: 0.09,
    depth: 4.39 * gallery.depthScale,
    height: 2.35,
  })),
  ...[-1, 1].map((side) => ({
    x: gallery.x + side * 3.76 * gallery.widthScale,
    z: gallery.z + 3.66 * gallery.depthScale,
    width: 0.67 * gallery.widthScale,
    depth: 0.62 * gallery.depthScale,
    height: 1.69,
  })),
  {
    x: gallery.x + 4.49 * gallery.widthScale,
    z: gallery.z + 2.19 * gallery.depthScale,
    width: 0.4,
    depth: 2.24,
    height: 0.61,
  },
  {
    x: gallery.x,
    z: gallery.z - 4.68 * gallery.depthScale,
    width: 5.86,
    depth: 0.37,
    height: 4.75,
  },
]

export function grandFixtures(entry: string) {
  if (entry === doriasCasino.entry) return casinoFixtures
  if (entry === limeiroCastle.entry) return castleFixtures
}

export function castleRoom(x: number, z: number) {
  if (x < limeiroCastle.study.x) return { entry: '85', name: 'Pièce de Dwun et List' }
  if (x > limeiroCastle.banquet.x) return { entry: '85', name: 'Salle du banquet' }
  if (z < limeiroCastle.choice.z) return { entry: '87', name: 'Choix des trois cartes' }
  return { entry: '85', name: 'Hall de Limeiro' }
}

export function casinoRoom(z: number) {
  if (z > doriasCasino.lobby.z) return { entry: '57', name: 'Vestibule du casino' }
  if (z < doriasCasino.salon.z) return { entry: '57', name: 'Salon de poker' }
  return { entry: '57', name: 'Machines à sous' }
}

export const castleStairs = {
  start: limeiroCastle.depth / 2,
  steps: 15,
  tread: 0.32,
  rise: 0.055,
  width: 3.07,
} as const

export function castleStairLevel(x: number, z: number) {
  const { start, steps, tread, rise, width } = castleStairs
  const depth = z - start
  if (Math.abs(x) > width / 2 || depth < 0 || depth >= steps * tread) return undefined
  return -Math.floor(depth / tread) * rise
}
