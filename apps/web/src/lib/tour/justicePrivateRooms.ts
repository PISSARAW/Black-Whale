import type * as Three from 'three'
import { ApartmentSurface } from './apartmentDetailSurface'
import { dressApartmentFurniture } from './apartmentFurniture'
import { BanquetDetailBuilder } from './banquetDetailBuilder'
import { ceilingOf, floorOf, type TierPlan } from './blueprint'
import { JusticeBureauSurface } from './justiceBureauDetailSurface'
import { dressInterrogationTable, dressVisitorChair } from './justiceBureauFurniture'
import type { Space, Structure, WallSegment } from '@black-whale/scene-kit/tour/types'

export const JUSTICE_WITNESS_SUITE = 'tier-2-ministry-of-justice-witness-protection'
export const JUSTICE_HEARING = 'tier-2-ministry-of-justice-interrogation'

interface Room {
  THREE: typeof Three
  into: BanquetDetailBuilder
  plan: TierPlan
  space: Space
}

const enamel = 0xcabda9
const moulding = 0xe2d0b2
const walnut = 0x554439
const brass = 0xbc9563

export function hasJusticePrivateModel(structure: Structure): boolean {
  return structure.spaceId === JUSTICE_WITNESS_SUITE || structure.spaceId === JUSTICE_HEARING
}

function wallPanels(room: Room, wall: WallSegment) {
  const { into, space, plan } = room
  const [x, z] = wall.start
  const dx = wall.end[0] - x
  const dz = wall.end[1] - z
  const length = Math.hypot(dx, dz)
  if (length < 0.55) return
  const floor = floorOf(space, plan.tier)
  const top = floor + ceilingOf(space, plan.tier)
  const rotation = [0, -Math.atan2(dz, dx), 0] as const
  const point = (along: number, y: number, inset: number) =>
    [x + (along * dx - inset * dz) / length, y, z + (along * dz + inset * dx) / length] as const
  const box = (
    size: readonly [number, number, number],
    at: readonly [number, number, number],
    colour: number,
  ) => into.box(size, { at, rotation, colour })
  for (const [y, height, depth, colour] of [
    [floor + 0.11, 0.22, 0.1, walnut],
    [floor + 0.96, 0.12, 0.09, moulding],
    [top - 0.11, 0.22, 0.16, moulding],
  ])
    box([length, height!, depth!], point(length / 2, y!, 0.025), colour!)
  const bays = Math.max(1, Math.round(length / 1.8))
  const width = length / bays
  for (let bay = 0; bay < bays; bay++) {
    const at = (bay + 0.5) * width
    box([width - 0.16, 2.34, 0.052], point(at, floor + 2.31, 0.035), moulding)
    box([Math.max(0.18, width - 0.29), 2.2, 0.035], point(at, floor + 2.31, 0.072), enamel)
    box([Math.max(0.18, width - 0.19), 0.65, 0.065], point(at, floor + 0.55, 0.04), 0x9b8065)
  }
}

function cofferedCeiling({ into, space, plan }: Room) {
  const [[x0, z0], , [x1, z1]] = space.footprint
  const y = floorOf(space, plan.tier) + ceilingOf(space, plan.tier)
  const columns = 8
  const rows = 5
  const width = (x1 - x0) / columns
  const depth = (z1 - z0) / rows
  for (let x = 0; x < columns; x++) {
    for (let z = 0; z < rows; z++) {
      const px = x0 + (x + 0.5) * width
      const pz = z0 + (z + 0.5) * depth
      into.box([width - 0.03, 0.13, depth - 0.03], { at: [px, y - 0.07, pz], colour: moulding })
      into.box([width - 0.25, 0.09, depth - 0.25], { at: [px, y - 0.14, pz], colour: enamel })
    }
  }
}

function chandelier(room: Room, centre: readonly [number, number]) {
  const { into, space, plan } = room
  const [x, z] = centre
  const top = floorOf(space, plan.tier) + ceilingOf(space, plan.tier)
  into.cylinder({ radius: 0.22, height: 0.07 }, { at: [x, top - 0.12, z], colour: brass })
  into.cylinder({ radius: 0.022, height: 0.5 }, { at: [x, top - 0.39, z], colour: brass })
  into.sphere([0.13, 0.18, 0.13], { at: [x, top - 0.7, z], colour: brass })
  for (let index = 0; index < 8; index++) {
    const angle = (index * Math.PI) / 4
    const dx = Math.cos(angle)
    const dz = Math.sin(angle)
    const at = [x + dx * 0.58, top - 0.58, z + dz * 0.58] as const
    into.curve([[x, top - 0.7, z], [x + dx * 0.38, top - 0.79, z + dz * 0.38], at], 0.018, {
      at: [0, 0, 0],
      colour: brass,
    })
    into.sphere([0.042, 0.075, 0.042], {
      at: [at[0], at[1] + 0.08, at[2]],
      colour: 0xffdfa4,
      glow: true,
    })
    into.sphere([0.03, 0.058, 0.03], { at: [at[0], at[1] - 0.09, at[2]], colour: 0xdbd0a8 })
  }
}

function wallArt(THREE: typeof Three, surface: ApartmentSurface) {
  const {
    width,
    structure: { height, id },
  } = surface
  if (id.endsWith('-oval-mirror')) {
    const oval = (inset: number) =>
      new THREE.CircleGeometry(1, 48).scale(width / 2 - inset, height / 2 - inset, 1)
    surface.add(oval(0), [0, height / 2, 0.08], brass)
    surface.add(oval(0.055), [0, height / 2, 0.091], 0xa9bac1)
    surface.add(oval(0.097), [0, height / 2, 0.106], 0x839da5)
    return
  }
  surface.box([width, height, 0.08], [0, height / 2, -0.02], brass)
  surface.box([width - 0.16, height - 0.16, 0.066], [0, height / 2, -0.04], 0x5a6d69)
  surface.sphere([width * 0.32, height * 0.17, 0.026], [0, height * 0.37, -0.082], 0x536256)
  surface.sphere([0.13, 0.13, 0.016], [-0.34, height * 0.69, -0.087], 0xad987a)
}

function dressWitnessSuite(room: Room) {
  const { THREE, into, plan, space } = room
  const floor = floorOf(space, plan.tier)
  for (const wall of plan.walls) {
    if (wall.spaceId === space.id && !wall.structureId && !wall.jambOf) wallPanels(room, wall)
  }
  cofferedCeiling(room)
  const furnishings = plan.structures.filter(({ spaceId }) => spaceId === space.id)
  for (const structure of furnishings) {
    const facingRoom =
      structure.id.endsWith('-oval-mirror') || structure.id.endsWith('-witness-console')
        ? { ...structure, rotation: 180 }
        : structure
    const surface = new ApartmentSurface(into, facingRoom, floor)
    if (structure.kind === 'painting') wallArt(THREE, surface)
    else dressApartmentFurniture(surface)
  }
  const diningTable = furnishings.find(({ id }) => id.endsWith('-dining-table'))
  if (diningTable) chandelier(room, diningTable.at)
}

function recordEquipment(surface: JusticeBureauSurface) {
  const h = surface.structure.height
  surface.box([0.18, 0.042, 0.1], [-0.31, h + 0.021, -0.22], 0x292d32)
  surface.box([0.057, 0.002, 0.024], [-0.35, h + 0.043, -0.22], 0x707b80)
  surface.box([0.008, 0.005, 0.007], [-0.262, h + 0.044, -0.244], 0xaf5140)
  surface.box([0.24, 0.008, 0.29], [0.29, h + 0.005, 0.25], 0xc9c0aa)
}

function hearingInterior({ into, plan, space }: Room) {
  const floor = floorOf(space, plan.tier)
  const ceiling = floor + ceilingOf(space, plan.tier)
  for (const { start, end, spaceId, structureId, jambOf } of plan.walls) {
    if (spaceId !== space.id || structureId || jambOf) continue
    const dx = end[0] - start[0]
    const dz = end[1] - start[1]
    const length = Math.hypot(dx, dz)
    const rotation = [0, -Math.atan2(dz, dx), 0] as const
    const x = start[0] + dx / 2
    const z = start[1] + dz / 2
    into.box([length, 0.12, 0.2], { at: [x, floor + 0.06, z], rotation, colour: 0x595e62 })
  }
  const [[x0, z0], , [x1, z1]] = space.footprint
  const x = (x0 + x1) / 2
  const z = (z0 + z1) / 2
  into.box([1.35, 0.075, 0.32], { at: [x, ceiling - 0.048, z], colour: 0x696d6e })
  into.box([1.22, 0.025, 0.25], { at: [x, ceiling - 0.093, z], colour: 0xe0e4e3, glow: true })
}

function dressHearing(room: Room) {
  const { into, plan, space } = room
  hearingInterior(room)
  const floor = floorOf(space, plan.tier)
  for (const structure of plan.structures.filter(({ spaceId }) => spaceId === space.id)) {
    const surface = new JusticeBureauSurface(into, structure, floor)
    if (structure.kind === 'seat') dressVisitorChair(surface)
    if (structure.kind === 'table') {
      dressInterrogationTable(surface)
      if (structure.id.endsWith('table-01')) recordEquipment(surface)
    }
  }
}

export function dressJusticePrivateRoom(room: Room): void {
  if (room.space.id === JUSTICE_WITNESS_SUITE) dressWitnessSuite(room)
  else dressHearing(room)
}
