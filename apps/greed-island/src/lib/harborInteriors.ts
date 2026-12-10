export const bopoboBar = {
  entry: '64',
  width: 7.8,
  depth: 7.6,
  ceiling: 3.64,
  doorway: 1.94,
  doorHeight: 2.67,
  passage: { axis: 'z', x: -0.62, z: 2.12, opening: 2.1, height: 2.66 },
  counter: { x: 0.94, z: -2.72, width: 3.74, depth: 0.69, height: 1.12 },
  stools: [-0.38, 0.52, 1.42, 2.32],
  tables: [
    { x: -2.61, z: -1.94 },
    { x: 2.72, z: 0.77 },
  ],
  circle: { x: -0.55, z: -0.08, radius: 1.42 },
} as const

// The port office also uses entry 54. Only the tower has this plan.
export const elenaTower = {
  entry: '54',
  label: 'Tour d’Elena',
  width: 6.4,
  depth: 6.4,
  bevel: 1.55,
  ceiling: 4.27,
  doorway: 1.72,
  doorHeight: 2.78,
  landing: { width: 1.72, z: 2.24, step: 0.31, rise: 0.105, count: 3 },
  console: { x: 0.54, z: -1.81, width: 1.89, depth: 0.96, height: 1.16 },
  disk: { z: 0.02, radius: 0.89 },
} as const

export function harborInterior(label?: string) {
  if (label === 'Bar de Bopobo') return bopoboBar
  if (label === elenaTower.label) return elenaTower
}

const { passage } = bopoboBar
const halfBar = bopoboBar.width / 2
export const barPartitions = [
  [-halfBar, passage.x - passage.opening / 2],
  [passage.x + passage.opening / 2, halfBar],
].map(([start, end]) => ({
  x: (start + end) / 2,
  z: passage.z,
  width: end - start,
  depth: 0.23,
}))

const towerHalf = elenaTower.width / 2
const corner = towerHalf - elenaTower.bevel

export const towerOutline = [
  [-corner, -towerHalf],
  [corner, -towerHalf],
  [towerHalf, -corner],
  [towerHalf, corner],
  [corner, towerHalf],
  [elenaTower.doorway / 2, towerHalf],
  [-elenaTower.doorway / 2, towerHalf],
  [-corner, towerHalf],
  [-towerHalf, corner],
  [-towerHalf, -corner],
] as const

export const towerWalls = towerOutline.flatMap(([x, z], index) => {
  if (index === 5) return []
  const [endX, endZ] = towerOutline[(index + 1) % towerOutline.length]
  return [
    {
      x: (x + endX) / 2,
      z: (z + endZ) / 2,
      length: Math.hypot(endX - x, endZ - z),
      angle: Math.atan2(endZ - z, endX - x),
    },
  ]
})

export function inTower(x: number, z: number, margin: number) {
  return (
    Math.max(Math.abs(x), Math.abs(z)) <= towerHalf + margin &&
    Math.abs(x) + Math.abs(z) <= towerHalf + corner + margin * Math.SQRT2
  )
}

export function hitsTowerWall(x: number, z: number) {
  return towerWalls.some((wall) => {
    const dx = x - wall.x
    const dz = z - wall.z
    const along = dx * Math.cos(wall.angle) + dz * Math.sin(wall.angle)
    const across = dz * Math.cos(wall.angle) - dx * Math.sin(wall.angle)
    return Math.abs(along) < wall.length / 2 + 0.16 && Math.abs(across) < 0.275
  })
}

export const barFixtures = [
  bopoboBar.counter,
  ...bopoboBar.stools.map((x) => ({ x, z: -2.01, width: 0.37, depth: 0.37, height: 0.75 })),
  ...bopoboBar.tables.flatMap(({ x, z }) => [
    { x, z, width: 0.99, depth: 0.99, height: 0.92 },
    ...[-1, 1].map((side) => ({ x, z: z + side * 0.72, width: 0.38, depth: 0.34, height: 0.79 })),
  ]),
]

export function harborRoom(label: string, z: number) {
  if (label === 'Bar de Bopobo')
    return {
      entry: bopoboBar.entry,
      name: z > bopoboBar.passage.z ? 'Seuil du bar de Bopobo' : label,
    }
  if (label === elenaTower.label)
    return {
      entry: elenaTower.entry,
      name: z > elenaTower.landing.z ? 'Seuil de la tour d’Elena' : 'Terminal d’Elena',
    }
}

export const towerStairRails = [-1, 1].map((side) => ({
  x: side * 0.99,
  z: 2.67,
  width: 0.16,
  depth: 0.95,
  height: 0.74,
}))

export const towerSteps = [
  ...Array.from({ length: elenaTower.landing.count }, (_, index) => ({
    z: elenaTower.landing.z + (index + 0.5) * elenaTower.landing.step,
    depth: elenaTower.landing.step,
    rise: elenaTower.landing.rise * (index + 1),
  })),
  { z: 3.2775, depth: 0.215, rise: 0.315 },
  { z: 3.56, depth: 0.33, rise: 0.21 },
  { z: 3.89, depth: 0.33, rise: 0.105 },
]

export function towerRise(x: number, z: number) {
  if (Math.abs(x) > elenaTower.landing.width / 2) return
  return towerSteps.find((step) => Math.abs(z - step.z) <= step.depth / 2 + 0.003)?.rise
}
