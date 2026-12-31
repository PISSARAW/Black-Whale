import type { Point, Storey } from '@black-whale/island-kit/geography'
import {
  type UrbanLot,
  urbanDoor,
  urbanDoorWidth,
  urbanLots,
  urbanFloorRise,
  urbanFootprintCoordinates,
  urbanPoint,
  urbanPlotAt,
  urbanRoomAt,
  urbanWall,
} from './urbanLayout'

export const stairSteps = 13
export const slab = 0.13
const clearance = 0.1

export function stairPlan(lot: UrbanLot) {
  const left = -lot.width / 2 + urbanWall(lot)
  const right = left + Math.min(0.67, (lot.width - 2 * urbanWall(lot)) * 0.45)
  const aisle = (right + lot.width / 2 - urbanWall(lot)) / 2
  const end = lot.depth / 2 - urbanWall(lot)
  return {
    left,
    right,
    axis: (left + right) / 2,
    aisle,
    top: -end + Math.min(0.39, end * 0.46),
    bottom: end - Math.min(0.37, end * 0.46),
    front: end - 0.14,
    rear: -end + 0.12,
  }
}

export function urbanCoordinates(lot: UrbanLot, point: Point) {
  const [x, z] = urbanFootprintCoordinates(lot, point)
  return { x, z: z * lot.facing }
}

export { urbanPoint }

function occupiesFlight(lot: UrbanLot, point: Point) {
  if (lot.floors === 1) return false
  const { x, z } = urbanCoordinates(lot, point)
  const { right, top, bottom } = stairPlan(lot)
  return x < right + 0.025 && z > top && z < bottom
}

function inDoor(lot: UrbanLot, point: Point) {
  const { x, z } = urbanCoordinates(lot, point)
  return (
    Math.abs(x) < urbanDoorWidth(lot) / 2 - clearance &&
    z >= lot.depth / 2 - urbanWall(lot) - clearance
  )
}

function stateAt(lot: UrbanLot, point: Point) {
  return point.storey?.entry === lot.entry ? point.storey : undefined
}

function positionAt(point: Point, lot: UrbanLot, state: Omit<Storey, 'entry'>): Point {
  const { x, y } = point
  return state.floor || state.stair ? { x, y, storey: { entry: lot.entry, ...state } } : { x, y }
}

export function urbanStep(from: Point, to: Point): Point | undefined {
  const lot = urbanRoomAt(from)
  const next = urbanRoomAt(to)
  const storey = lot && stateAt(lot, from)
  if (!next || next !== lot) {
    if (storey) return undefined
    return to.storey ? { x: to.x, y: to.y } : to
  }
  return stepInside({ lot, from, to, storey })
}

function stepInside({
  lot,
  from,
  to,
  storey,
}: {
  lot: UrbanLot
  from: Point
  to: Point
  storey?: Storey
}) {
  const floor = storey?.floor ?? 0
  if (storey?.stair) return stepOnFlight(lot, to, floor)
  if (!occupiesFlight(lot, to)) return positionAt(to, lot, { floor })
  const { top, bottom } = stairPlan(lot)
  const start = urbanCoordinates(lot, from).z
  if (start >= bottom && floor < lot.floors - 1) return positionAt(to, lot, { floor, stair: true })
  if (start <= top && floor > 0) return positionAt(to, lot, { floor: floor - 1, stair: true })
  return undefined
}

function stepOnFlight(lot: UrbanLot, to: Point, floor: number) {
  if (occupiesFlight(lot, to)) return positionAt(to, lot, { floor, stair: true })
  const { top, bottom } = stairPlan(lot)
  const { z } = urbanCoordinates(lot, to)
  if (z <= top) return positionAt(to, lot, { floor: floor + 1 })
  if (z >= bottom) return positionAt(to, lot, { floor })
  return undefined
}

export function roomFitting(lot: UrbanLot) {
  const aisleWidth = lot.width / 2 - urbanWall(lot) - stairPlan(lot).aisle
  const width = lot.historic
    ? Math.min(0.82, Math.max(lot.width * 0.125, aisleWidth - 0.23))
    : Math.min(0.27, lot.width * 0.125)
  return {
    x: lot.width / 2 - urbanWall(lot) - width / 2,
    width,
    depth: Math.min(lot.historic ? 1.28 : 0.7, lot.depth * 0.32),
  }
}

function intersectsFitting(x: number, z: number, lot: UrbanLot) {
  const fitting = roomFitting(lot)
  return Math.abs(z) < fitting.depth / 2 + 0.05 && x > fitting.x - fitting.width / 2 - 0.09
}

function intersectsSideOrBackWall(x: number, z: number, lot: UrbanLot) {
  const width = urbanWall(lot)
  return Math.abs(x) > lot.width / 2 - width || z < -lot.depth / 2 + width
}

export function urbanObstacleHeight(point: Point) {
  const lot = urbanPlotAt(point, 0.13)
  if (!lot) return 0
  const { x, z } = urbanCoordinates(lot, point)
  const state = stateAt(lot, point)
  if (intersectsSideOrBackWall(x, z, lot)) return lot.height
  if (z > lot.depth / 2 - urbanWall(lot) && (state || !inDoor(lot, point))) return lot.height
  if (occupiesFlight(lot, point)) return state?.stair ? 0 : urbanFloorRise
  return intersectsFitting(x, z, lot) ? 0.73 : 0
}

export function urbanInteriorRise(lot: UrbanLot, point: Point) {
  const state = stateAt(lot, point)
  if (!state) return 0
  if (!state.stair) return state.floor * urbanFloorRise
  const { top, bottom } = stairPlan(lot)
  const progress = (bottom - urbanCoordinates(lot, point).z) / (bottom - top)
  const tread = Math.min(stairSteps, Math.max(0, Math.ceil(progress * stairSteps - 0.00001)))
  return (state.floor + tread / stairSteps) * urbanFloorRise
}

export function urbanRoomLabel(lot: UrbanLot, point: Point) {
  const position = stateAt(lot, point)
  const base = lot.shop
    ? lot.name
    : lot.name + ' · ' + (lot.shell ? lot.ward.plan.name : lot.ward.name)
  if (position?.stair) return base + ' · Escalier'
  if (!position?.floor) return base + ' · Rez-de-chaussée'
  return base + (position.floor === 1 ? ' · 1er étage' : ` · ${position.floor}e étage`)
}

export function restoreUrbanPoint(point: Point) {
  const { x, y, storey } = point
  if (!storey) return { x, y }
  const lot = urbanLots().find((lot) => lot.entry === storey.entry)
  if (!lot) return { x, y }
  const room = urbanRoomAt(point)
  const inFlight = room === lot && occupiesFlight(lot, point)
  if (room === lot && validStorey(storey, lot, inFlight) && !urbanObstacleHeight(point))
    return point
  const floor = Math.min(lot.floors - 1, storey.floor + Number(Boolean(storey.stair)))
  if (floor <= 0) return urbanDoor(lot, 0.72)
  const { aisle, rear } = stairPlan(lot)
  return positionAt(urbanPoint(lot, aisle, rear), lot, { floor })
}

function validStorey(storey: Storey, lot: UrbanLot, inFlight: boolean) {
  return (
    storey.floor >= 0 &&
    storey.floor < lot.floors - Number(inFlight) &&
    Boolean(storey.stair) === inFlight
  )
}

export function urbanExitPath(point: Point) {
  const lot = urbanRoomAt(point)
  const state = lot && stateAt(lot, point)
  if (!lot || !state) return undefined
  const { axis, aisle, rear, front } = stairPlan(lot)
  const { z } = urbanCoordinates(lot, point)
  const steps = state.stair ? [urbanPoint(lot, axis, front)] : [urbanPoint(lot, aisle, z)]
  for (let floor = state.floor; floor > 0; floor--) {
    if (state.stair || floor !== state.floor) steps.push(urbanPoint(lot, aisle, front))
    steps.push(
      urbanPoint(lot, aisle, rear),
      urbanPoint(lot, axis, rear),
      urbanPoint(lot, axis, front),
    )
  }
  steps.push(urbanPoint(lot, 0, front), urbanDoor(lot, 0.72))
  return steps
}
