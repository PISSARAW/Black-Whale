import {
  longestSharedWall,
  MIN_DOOR_WIDTH,
  lanternRect,
  sealKey,
  polygonArea,
  polygonsOverlap,
  pointInPolygon,
} from './geometry'
import {
  type Blueprint,
  type DoorOverride,
  type Link,
  type Space,
  type Tier,
} from '@black-whale/scene-kit/tour/types'

export const PROVENANCES = new Set(['panel', 'plan', 'map', 'inferred'])
const LINK_KINDS = new Set(['stair', 'lift', 'bulkhead', 'door'])
function checkParent(source: Blueprint, tier: Tier, issues: string[]) {
  // An interior is the inside of one room on a deck, and the only way in is
  // the door that joins them. Without both, it is a level nobody can reach.
  if (tier.kind === 'interior') {
    const parent = source.spaces.find((space) => space.id === tier.parentSpaceId)
    if (!parent) {
      issues.push(`level ${tier.id}: names no room on a deck it is the inside of`)
    } else if (source.tiers.find((candidate) => candidate.id === parent.tierId)?.kind !== 'deck') {
      issues.push(`level ${tier.id}: its room is not on a deck`)
    }
    const joined = source.links.some(
      (link) => link.from === tier.parentSpaceId || link.to === tier.parentSpaceId,
    )
    if (!joined) issues.push(`level ${tier.id}: no door joins it to its room`)
  } else if (tier.parentSpaceId !== null) {
    issues.push(`level ${tier.id}: a deck cannot be the inside of a room`)
  }
}
function checkTiers(source: Blueprint, issues: string[]) {
  for (const tier of source.tiers) {
    if (polygonArea(tier.hull) <= 0) issues.push(`tier ${tier.id}: hull has no area`)
    if (!PROVENANCES.has(tier.provenance)) {
      issues.push(`tier ${tier.id}: unknown provenance "${tier.provenance}"`)
    }
    if (!tier.source.trim()) issues.push(`tier ${tier.id}: missing source`)
    if (!tier.sourceFr.trim()) issues.push(`tier ${tier.id}: missing French source`)
    checkParent(source, tier, issues)
  }
}
function checkHeight(space: Space, issues: string[]) {
  // A step is a step. A floor the visitor would have to climb to reach is a
  // storey, and a storey is a link with a stair on it.
  if (space.floor !== undefined && Math.abs(space.floor) > 3) {
    issues.push(`space ${space.id}: a floor ${space.floor} m off the deck is a storey, not a step`)
  }

  if (space.lantern) {
    if (space.lantern.rise <= 0) {
      issues.push(`space ${space.id}: a lantern rising ${space.lantern.rise} m is a flat ceiling`)
    }
    // The ceiling is cut into a border and a panel, which wants the room to be
    // the rectangle a lantern is drawn in.
    if (space.footprint.length !== 4) {
      issues.push(`space ${space.id}: a lantern needs a rectangular ceiling to be cut out of`)
    }
    if (!lanternRect(space.lantern).every((corner) => pointInPolygon(corner, space.footprint))) {
      issues.push(`space ${space.id}: its lantern hangs outside the room`)
    }
  }
}
function checkSpaces(source: Blueprint, issues: string[]) {
  const tierIds = new Set(source.tiers.map((tier) => tier.id))
  const seen = new Set<string>()
  for (const space of source.spaces) {
    if (seen.has(space.id)) issues.push(`space ${space.id}: duplicate id`)
    seen.add(space.id)

    if (!tierIds.has(space.tierId)) {
      issues.push(`space ${space.id}: unknown tier "${space.tierId}"`)
    }
    if (!PROVENANCES.has(space.provenance)) {
      issues.push(`space ${space.id}: unknown provenance "${space.provenance}"`)
    }
    if (space.footprint.length < 3) {
      issues.push(`space ${space.id}: footprint needs at least three points`)
    } else if (polygonArea(space.footprint) < 1) {
      issues.push(`space ${space.id}: footprint has no usable area`)
    }
    if (!space.source.trim()) issues.push(`space ${space.id}: missing source`)
    if (!space.sourceFr.trim()) issues.push(`space ${space.id}: missing French source`)
    if (!space.nameFr.trim()) issues.push(`space ${space.id}: missing French name`)
    checkHeight(space, issues)
  }
}
function checkOverlap(source: Blueprint, issues: string[]) {
  // No two spaces on a deck may share floor: an overlap means the visitor can
  // stand in two rooms at once, and the walls of one cut through the other.
  for (const tier of source.tiers) {
    const tierSpaces = source.spaces.filter((space) => space.tierId === tier.id)
    for (let i = 0; i < tierSpaces.length; i++) {
      for (let j = i + 1; j < tierSpaces.length; j++) {
        if (polygonsOverlap(tierSpaces[i].footprint, tierSpaces[j].footprint)) {
          issues.push(`spaces ${tierSpaces[i].id} and ${tierSpaces[j].id} overlap`)
        }
      }
    }
  }
}
function checkSeals(source: Blueprint, issues: string[]) {
  // A seal that names a wall the two rooms do not actually share is stale:
  // someone moved a footprint and the seal is now silently doing nothing.
  for (const seal of source.seals ?? []) {
    const a = source.spaces.find((space) => space.id === seal.a)
    const b = source.spaces.find((space) => space.id === seal.b)
    if (!a || !b) {
      issues.push(`seal ${seal.a} | ${seal.b}: names a space that does not exist`)
      continue
    }
    if (!seal.reason.trim()) issues.push(`seal ${seal.a} | ${seal.b}: missing reason`)
    if (!seal.reasonFr.trim()) issues.push(`seal ${seal.a} | ${seal.b}: missing French reason`)
    const shared = longestSharedWall(a.footprint, b.footprint)
    if (!shared || shared.to - shared.from < MIN_DOOR_WIDTH) {
      issues.push(`seal ${seal.a} | ${seal.b}: these spaces share no wall to seal`)
    }
  }
}
function checkDoor(door: DoorOverride, issues: string[]) {
  if (!door.reason.trim()) issues.push(`door ${door.a} | ${door.b}: missing reason`)
  if (!door.reasonFr.trim()) issues.push(`door ${door.a} | ${door.b}: missing French reason`)
  if (door.width < MIN_DOOR_WIDTH) {
    issues.push(`door ${door.a} | ${door.b}: ${door.width} m is too narrow to pass`)
  }
}
function checkDoors(source: Blueprint, issues: string[]) {
  const sealedPairs = new Set((source.seals ?? []).map((seal) => sealKey(seal.a, seal.b)))

  // A declared door has to name a wall that exists, or it silently does
  // nothing and an envelope ends up with no way in.
  for (const door of source.doors ?? []) {
    const a = source.spaces.find((space) => space.id === door.a)
    const b = source.spaces.find((space) => space.id === door.b)
    if (!a || !b) {
      issues.push(`door ${door.a} | ${door.b}: names a space that does not exist`)
      continue
    }
    checkDoor(door, issues)
    const shared = longestSharedWall(a.footprint, b.footprint)
    if (!shared || shared.to - shared.from < MIN_DOOR_WIDTH) {
      issues.push(`door ${door.a} | ${door.b}: these spaces share no wall to open`)
    }
    if (sealedPairs.has(sealKey(door.a, door.b))) {
      issues.push(`door ${door.a} | ${door.b}: the same pair is also sealed`)
    }
  }
}
function checkLink(link: Link, issues: string[]) {
  if (!LINK_KINDS.has(link.kind)) {
    issues.push(`link ${link.from} → ${link.to}: unknown kind "${link.kind}"`)
  }
  if (!link.source.trim()) issues.push(`link ${link.from} → ${link.to}: missing source`)
  if (!link.sourceFr.trim()) {
    issues.push(`link ${link.from} → ${link.to}: missing French source`)
  }
}
function checkLinks(source: Blueprint, issues: string[]) {
  for (const link of source.links) {
    const from = source.spaces.find((space) => space.id === link.from)
    const to = source.spaces.find((space) => space.id === link.to)
    if (!from) issues.push(`link ${link.from} → ${link.to}: unknown space "${link.from}"`)
    if (!to) issues.push(`link ${link.from} → ${link.to}: unknown space "${link.to}"`)
    if (from && to && from.tierId === to.tierId) {
      issues.push(`link ${link.from} → ${link.to}: both spaces are on ${from.tierId}`)
    }
    checkLink(link, issues)
  }
}
export function checkLayout(source: Blueprint, issues: string[]) {
  checkTiers(source, issues)
  checkSpaces(source, issues)
  checkOverlap(source, issues)
  checkSeals(source, issues)
  checkDoors(source, issues)
  checkLinks(source, issues)
}
