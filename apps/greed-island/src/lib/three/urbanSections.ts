import { roomFitting, slab, stairPlan, stairSteps } from '../urbanInterior'
import { urbanDoorWidth, urbanFloorRise, urbanWall, type UrbanLot } from '../urbanLayout'

type Triple = [number, number, number]
export type InteriorPart = { at: Triple; size: Triple; color: string }

const oak = '#795841'
const boards = '#b28a64'
const linen = '#efd8a7'
const iron = '#51473d'
export const upstairsWindow = { sill: 0.93, head: 1.94 }

function part(at: Triple, size: Triple, color: string): InteriorPart {
  return { at, size, color }
}

function roomWindowWall(lot: UrbanLot) {
  const { depth, width, color } = lot
  const wall = urbanWall(lot)
  const x = (width - wall) / 2
  const window = Math.min(0.82, depth * 0.39)
  const pier = (depth - window) / 2
  return Array.from({ length: lot.floors }, (_, index) => {
    const floor = index * urbanFloorRise
    return [
      part([x, floor + 0.52, 0], [wall, 1.04, depth], color),
      part([x, floor + 2.175, 0], [wall, 0.49, depth], color),
      ...[-1, 1].map((side) =>
        part([x, floor + 1.485, (side * (window + pier)) / 2], [wall, 0.89, pier], color),
      ),
      part([x, floor + 1.035, 0], [wall + 0.11, 0.075, window + 0.14], boards),
      part([x, floor + 1.485, 0], [wall + 0.03, 0.89, 0.045], boards),
      part([x, floor + 1.565, 0], [wall + 0.03, 0.041, window], boards),
    ]
  }).flat()
}

function deck(lot: UrbanLot) {
  const thickness = lot.entryRise ? 0.18 : 0.96
  return part([0, -thickness / 2, 0], [lot.width, thickness, lot.depth], oak)
}

function stiltPosts(lot: UrbanLot) {
  const height = lot.entryRise
  if (!height) return []
  return [-1, 1].flatMap((side) =>
    [-1, 1].map((end) =>
      part(
        [side * (lot.width / 2 - 0.16), -height / 2 - 0.15, end * (lot.depth / 2 - 0.16)],
        [0.15, height + 0.3, 0.15],
        oak,
      ),
    ),
  )
}

export function urbanShell(lot: UrbanLot) {
  const { width, depth, height, color } = lot
  const doorWidth = urbanDoorWidth(lot)
  const wall = urbanWall(lot)
  const wing = (width - doorWidth) / 2
  const doorway = 2.11
  const sideWall = (width - wall) / 2
  return [
    part([-sideWall, height / 2, 0], [wall, height, depth], color),
    ...roomWindowWall(lot),
    part(
      [0, (urbanFloorRise + doorway) / 2, (depth - wall) / 2],
      [width, urbanFloorRise - doorway, wall],
      color,
    ),
    part([0, urbanFloorRise / 2, (wall - depth) / 2], [width, urbanFloorRise, wall], color),
    deck(lot),
    ...stiltPosts(lot),
    part([0, height - 0.075, 0], [width, 0.15, depth], boards),
    ...[-1, 1].flatMap((side) => [
      part(
        [(side * (width + doorWidth)) / 4, doorway / 2, (depth - wall) / 2],
        [wing, doorway, wall],
        color,
      ),
    ]),
    ...Array.from({ length: lot.floors - 1 }, (_, floor) => storyWalls(lot, floor + 1)).flat(),
  ]
}

export function upstairsWindowWidth(lot: UrbanLot) {
  return Math.min(0.7, lot.width * 0.26)
}

function storyWalls(lot: UrbanLot, floor: number) {
  const { width, depth, color } = lot
  const wall = urbanWall(lot)
  const { sill, head } = upstairsWindow
  const base = floor * urbanFloorRise
  const opening = upstairsWindowWidth(lot)
  const pier = width / 4 - opening / 2
  const band = head - sill
  const cap = floor + 1 === lot.floors ? lot.height - base : urbanFloorRise
  return [-1, 1].flatMap((side) => {
    const z = (side * (depth - wall)) / 2
    return [
      part([0, base + sill / 2, z], [width, sill, wall], color),
      part([0, base + (cap + head) / 2, z], [width, cap - head, wall], color),
      part([0, base + (head + sill) / 2, z], [pier * 2, band, wall], color),
      ...[-1, 1].map((edge) =>
        part([(edge * (width - pier)) / 2, base + (head + sill) / 2, z], [pier, band, wall], color),
      ),
    ]
  })
}
function landingFloor(lot: UrbanLot, y: number) {
  const { right, top, bottom } = stairPlan(lot)
  const { width, depth } = lot
  return [
    part([(right + width / 2) / 2, y - slab / 2, 0], [width / 2 - right, slab, depth], boards),
    part(
      [(right - width / 2) / 2, y - slab / 2, (top - depth / 2) / 2],
      [right + width / 2, slab, top + depth / 2],
      boards,
    ),
    part(
      [(right - width / 2) / 2, y - slab / 2, (bottom + depth / 2) / 2],
      [right + width / 2, slab, depth / 2 - bottom],
      boards,
    ),
  ]
}

function flight(lot: UrbanLot, floor: number) {
  const { left, right, axis, top, bottom } = stairPlan(lot)
  const tread = (bottom - top) / stairSteps
  const rise = urbanFloorRise / stairSteps
  return Array.from({ length: stairSteps }, (_, step) => {
    const y = floor + (step + 1) * rise
    const z = bottom - (step + 0.5) * tread
    return [
      part([axis, y - rise / 2, z], [right - left, rise, tread + 0.002], oak),
      part([axis, y - 0.028, z + 0.007], [right - left, 0.056, tread + 0.014], boards),
    ]
  }).flat()
}

function rail(lot: UrbanLot, height: number) {
  const { right, top, bottom } = stairPlan(lot)
  return [
    part([right + 0.025, height + 0.86, (top + bottom) / 2], [0.065, 0.075, bottom - top], iron),
    ...[top + 0.055, (top + bottom) / 2, bottom - 0.055].map((z) =>
      part([right + 0.025, height + 0.41, z], [0.05, 0.82, 0.05], iron),
    ),
  ]
}

type Furnishing = ReturnType<typeof roomFitting> & { height: number; color: string }

function shelf({ x, width, depth, height, color }: Furnishing) {
  return [0.28, 0.66, 1.04].flatMap((level, index) => [
    part([x, height + level, 0], [width, 0.055, depth], oak),
    part([x, height + level + 0.1, -depth * 0.18], [width * 0.65, 0.16, depth * 0.27], color),
    part(
      [x, height + level + 0.085, depth * 0.24],
      [width * 0.75, 0.13, depth * 0.19],
      index % 2 ? boards : linen,
    ),
    part([x, height + level - 0.13, depth * 0.45], [width, 0.28, 0.04], oak),
  ])
}

function bed({ x, width, depth, height, color }: Furnishing) {
  return [
    part([x, height + 0.18, 0], [width, 0.36, depth], oak),
    part([x, height + 0.39, 0], [width, 0.13, depth], linen),
    part([x, height + 0.47, depth * 0.19], [width, 0.055, depth * 0.58], color),
    part([x, height + 0.49, -depth * 0.29], [width * 0.72, 0.075, depth * 0.24], '#fff0d6'),
    part([x, height + 0.31, -depth * 0.48], [width, 0.62, 0.05], oak),
  ]
}

function table({ x, width, depth, height, color }: Furnishing, workshop: boolean) {
  return [
    part([x, height + 0.69, 0], [width, 0.075, depth], boards),
    ...[-1, 1].flatMap((side) =>
      [-1, 1].map((edge) =>
        part(
          [x + edge * width * 0.33, height + 0.32, side * depth * 0.39],
          [0.065, 0.64, 0.068],
          oak,
        ),
      ),
    ),
    part(
      [x, height + 0.755, -depth * 0.21],
      [width * 0.65, 0.05, depth * 0.24],
      workshop ? iron : linen,
    ),
    part([x, height + 0.744, depth * 0.22], [width * 0.72, 0.031, depth * 0.31], color),
    ...(workshop
      ? [
          part(
            [x + width * 0.12, height + 0.81, -depth * 0.24],
            [width * 0.3, 0.074, depth * 0.17],
            oak,
          ),
          part(
            [x + width * 0.15, height + 0.858, -depth * 0.24],
            [width * 0.37, 0.035, depth * 0.08],
            iron,
          ),
        ]
      : [
          part([x, height + 0.783, -depth * 0.2], [width * 0.51, 0.018, depth * 0.22], '#fdf0cf'),
          part(
            [x - width * 0.18, height + 0.775, -depth * 0.19],
            [0.028, 0.018, depth * 0.24],
            iron,
          ),
        ]),
  ]
}

function roomFurniture(lot: UrbanLot, fitting: Furnishing, floor: number) {
  if (lot.historic && (lot.use === 'inn' || lot.use === 'home') && floor > 0) return bed(fitting)
  if (lot.use === 'shop' || (lot.use === 'home' && lot.floors === 1)) return shelf(fitting)
  return table(fitting, lot.use === 'workshop')
}

function roomFinish(lot: UrbanLot, height: number) {
  const { aisle, right } = stairPlan(lot)
  const wall = urbanWall(lot)
  const edge = lot.width / 2 - wall
  const inner = lot.floors > 1 ? right : -edge
  const span = edge - inner
  const rug = Math.min(0.56, span * 0.71)
  const rugLength = Math.min(1.43, lot.depth * 0.53)
  return [
    ...[-0.34, -0.17, 0, 0.17, 0.34].map((z) =>
      part([(edge + inner) / 2, height + 0.004, z * lot.depth], [span, 0.008, 0.018], oak),
    ),
    part([aisle, height + 0.014, 0], [rug, 0.024, rugLength], linen),
    part([aisle, height + 0.027, 0], [rug * 0.86, 0.009, rugLength * 0.91], lot.roof),
    part([aisle, height + 0.033, 0], [rug * 0.59, 0.009, rugLength * 0.72], boards),
    ...[-1, 1].map((side) =>
      part([side * (edge - 0.021), height + 0.06, 0], [0.042, 0.12, lot.depth - 2 * wall], oak),
    ),
  ]
}

function furnish(lot: UrbanLot, height: number, floor: number) {
  const { aisle, front } = stairPlan(lot)
  const lampZ = front * 0.66
  return [
    ...roomFurniture(lot, { ...roomFitting(lot), height, color: lot.roof }, floor),
    ...roomFinish(lot, height),
    part([aisle, height + 2.26, lampZ], [0.034, 0.23, 0.034], iron),
    part([aisle, height + 2.11, lampZ], [0.22, 0.14, 0.24], linen),
    ...[2.04, 2.18].map((band) => part([aisle, height + band, lampZ], [0.235, 0.033, 0.25], iron)),
  ]
}

export function urbanSections(lot: UrbanLot) {
  return Array.from({ length: lot.floors }, (_, index) => {
    const level = index * urbanFloorRise
    return [
      ...furnish(lot, level, index),
      ...(index ? [...landingFloor(lot, level), ...rail(lot, level)] : []),
      ...(index + 1 < lot.floors ? flight(lot, level) : []),
    ]
  }).flat()
}
