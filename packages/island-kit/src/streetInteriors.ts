export const fishShop = {
  entry: '65',
  width: 7.6,
  depth: 6.6,
  ceiling: 3.14,
  doorway: 2.64,
  displayZ: -0.91,
  threshold: 1.94,
} as const

export const princessHall = {
  entry: '73',
  width: 7.6,
  depth: 8.4,
  ceiling: 4.12,
  doorway: 1.84,
  passage: { x: 0.53, z: 1.48, width: 1.96, height: 2.73 },
  stairs: { width: 3.66, tread: 0.23, count: 5, rise: 0.0575 },
  writingDesk: { x: 1.28, z: -2.7, width: 1.83, depth: 0.82, height: 0.89 },
  bench: { x: -2.87, z: -0.57, width: 0.67, depth: 1.79, height: 0.62 },
} as const

export function streetInterior(entry?: string) {
  if (entry === fishShop.entry) return fishShop
  if (entry === princessHall.entry) return princessHall
}

const { passage } = princessHall
const edge = princessHall.width / 2
export const princessPartitions = [
  [-edge, passage.x - passage.width / 2],
  [passage.x + passage.width / 2, edge],
].map(([start, end]) => ({
  x: (start + end) / 2,
  z: passage.z,
  width: end - start,
  depth: 0.23,
}))

const fishFixtures = [
  ...[-2.27, 2.27].map((x) => ({
    x,
    z: fishShop.displayZ - 0.7,
    width: 2.45,
    depth: 1.54,
    height: 0.99,
  })),
  { x: 0, z: fishShop.displayZ - 1.32, width: 0.76, depth: 0.78, height: 1.32 },
]

export function streetFixtures(entry: string) {
  if (entry === fishShop.entry) return fishFixtures
  if (entry === princessHall.entry) return [princessHall.writingDesk, princessHall.bench]
}

export function streetRoom(entry: string, z: number) {
  if (entry === fishShop.entry)
    return {
      entry,
      name: z > fishShop.threshold ? 'Seuil de la poissonnerie' : 'Commerce de poisson',
    }
  if (entry === princessHall.entry)
    return {
      entry,
      name:
        z > passage.z
          ? 'Vestibule de l’édifice de la princesse'
          : 'Salle de l’édifice de la princesse',
    }
}

const { stairs } = princessHall
export const princessSteps = Array.from({ length: stairs.count }, (_, index) => ({
  z: princessHall.depth / 2 + (index + 0.5) * stairs.tread,
  height: 0.075 - index * stairs.rise,
}))

export function princessStepHeight(x: number, z: number) {
  if (Math.abs(x) > stairs.width / 2) return
  return princessSteps.find((step) => Math.abs(z - step.z) <= stairs.tread / 2 + 0.001)?.height
}
