import { PROVENANCES } from './blueprintLayoutChecks'
import { ceilingOf } from '@black-whale/scene-kit/tour/shipLayout'
import { spawnPoint } from './spawn'
import { roomColumnPositions } from './roomColumns'
import {
  EPSILON,
  polygonArea,
  polygonContains,
  polygonsOverlap,
  pointInPolygon,
  blocksTheFloor,
  structureFootprint,
} from './geometry'
import { type Blueprint, type Space, type Structure } from '@black-whale/scene-kit/tour/types'

const STRUCTURE_KINDS = new Set([
  'spring',
  'casket',
  'platform',
  'counter',
  'table',
  'bed',
  'seat',
  'cabinet',
  'basin',
  'painting',
  'window',
  'lifeboat',
  'pillar',
  'bars',
  'manacle',
  'camera',
  'telephone',
  'mobile',
  'duct',
  'vent',
])
function checkDescription(structure: Structure, id: string, issues: string[]) {
  if (!STRUCTURE_KINDS.has(structure.kind)) issues.push(`${id}: unknown kind "${structure.kind}"`)
  if (!PROVENANCES.has(structure.provenance)) {
    issues.push(`${id}: unknown provenance "${structure.provenance}"`)
  }
  if (!structure.source.trim()) issues.push(`${id}: missing source`)
  if (!structure.sourceFr.trim()) issues.push(`${id}: missing French source`)
  if (!structure.nameFr.trim()) issues.push(`${id}: missing French name`)
}
function checkShape(structure: Structure, id: string, issues: string[]) {
  if (structure.height <= 0) issues.push(`${id}: stands no higher than the floor`)
  if (structure.base < 0) issues.push(`${id}: hangs below the floor`)
  if (
    structure.colour !== undefined &&
    (!Number.isInteger(structure.colour) || structure.colour < 0 || structure.colour > 0xffffff)
  ) {
    issues.push(`${id}: colour must be a 24-bit integer`)
  }
  if (structure.sides !== null && structure.sides < 3) {
    issues.push(`${id}: ${structure.sides} sides cannot enclose anything`)
  }
}
function checkFootprint(room: Space, structure: Structure, issues: string[]) {
  const id = 'structure ' + structure.id
  const outline = structureFootprint(structure)
  if (polygonArea(outline) < 0.25) issues.push(`${id}: has no usable footprint`)
  if (!outline.every((corner) => pointInPolygon(corner, room.footprint))) {
    issues.push(`${id}: sticks out of ${room.id}`)
  }
}
function checkPlacement(room: Space, standing: Structure[], issues: string[]) {
  for (let i = 0; i < standing.length; i++) {
    for (let j = i + 1; j < standing.length; j++) {
      const a = structureFootprint(standing[i])
      const b = structureFootprint(standing[j])
      // One wholly inside the other is a post on its plinth, which the
      // panels do draw; anything else is two solids on the same floor.
      if (polygonsOverlap(a, b) && !polygonContains(a, b) && !polygonContains(b, a)) {
        issues.push(`structures ${standing[i].id} and ${standing[j].id} stand in each other`)
      }
    }
    for (const centre of roomColumnPositions(room)) {
      if (pointInPolygon(centre, structureFootprint(standing[i]))) {
        issues.push(`structure ${standing[i].id}: stands on a column of ${room.id}`)
      }
    }
  }
}
function checkArrivals(room: Space, standing: Structure[], issues: string[]) {
  const arrival = spawnPoint(room, standing)
  for (const structure of standing) {
    // Hung clear of the head, it is something you arrive *under*: the service
    // run crossing the princes' court passes over the point the visitor lands
    // on, and standing under a duct is not standing inside one. Same rule as
    // the doorway pass above, and the same one `spawnPoint` itself applies.
    if (!blocksTheFloor(structure)) continue
    if (pointInPolygon(arrival, structureFootprint(structure))) {
      issues.push(`structure ${structure.id}: the visitor arrives inside it`)
    }
  }
}
export function checkStructures(source: Blueprint, issues: string[]) {
  // A structure is solid, so it has to stand somewhere real, stay inside the
  // room it belongs to, and leave that room walkable: one planted half in a
  // wall, or on the very spot the visitor arrives at, is a room you cannot
  // enter rather than a room with something in it.
  const structureIds = new Set<string>()
  const byRoom = new Map<string, Structure[]>()
  for (const structure of source.structures ?? []) {
    const id = `structure ${structure.id}`
    if (structureIds.has(structure.id)) issues.push(`${id}: duplicate id`)
    structureIds.add(structure.id)

    checkDescription(structure, id, issues)
    checkShape(structure, id, issues)
    const room = source.spaces.find((space) => space.id === structure.spaceId)
    if (!room) {
      issues.push(`${id}: stands in "${structure.spaceId}", which does not exist`)
      continue
    }
    byRoom.set(structure.spaceId, [...(byRoom.get(structure.spaceId) ?? []), structure])

    checkFootprint(room, structure, issues)

    const tier = source.tiers.find((candidate) => candidate.id === room.tierId)
    if (tier && structure.base + structure.height > ceilingOf(room, tier) + EPSILON) {
      issues.push(`${id}: goes through the ceiling of ${room.id}`)
    }
  }
  for (const [spaceId, standing] of byRoom) {
    const room = source.spaces.find((space) => space.id === spaceId)!
    checkPlacement(room, standing, issues)
    checkArrivals(room, standing, issues)
  }
}
