import { BIRDS, PUPPET, DRAGON, CAT } from './apparitionPalette'
import { stationsIn, doorwayOf, type Placement } from './apparitionPlacement'
import { solidById, solidNow } from './techniques/world'
import { FLOCK_PER_ROOM } from './techniques/limits'
import { room } from './wormTunnel'

function menagerie({ ship, world, found, landing, spaceOf }: Placement) {
  // The guardian and its small pestering copies share the mouse design.
  for (const spaceId of world.menagerie) {
    const space = spaceOf(spaceId)
    if (!space) continue
    const measured = room(ship, space)
    if (!measured) continue
    for (const station of stationsIn(space, FLOCK_PER_ROOM, landing(space))) {
      const primary = spaceId === world.menagerie[0] && station.index === 0
      found.push({
        id: `sprite:${spaceId}:${station.index}`,
        kind: 'sprite',
        spaceId,
        tierId: space.tierId,
        at: station.at,
        y: measured.floor + (primary ? 0 : 1.25),
        size: primary ? Math.min(1.1, (measured.ceiling - measured.floor - 0.2) / 3.3) : 0.18,
        colour: 0xd3c9c3,
        stage: primary ? 0 : 1,
        hidden: false,
        spread: 0,
      })
    }
    if (world.pinned === spaceId)
      found.push({
        id: `nen-spider:${spaceId}`,
        kind: 'nen-spider',
        spaceId,
        tierId: space.tierId,
        at: landing(space),
        y: measured.floor + 1.45,
        size: 0.08,
        colour: 0xeee9dd,
        stage: 0,
        hidden: false,
      })
  }
}
function flock({ ship, world, visitor, found, landing, spaceOf }: Placement) {
  // Cluck's flock, called in and circling the person who called it.
  //
  // The one crowd in the walk that keeps no place of its own. Momoze's beasts
  // are put in rooms and wander from where they were put; these converge on
  // whoever whistled — ch. 320 is a nuée closing on Cheadle, and a flock that
  // sat in a corner of the room would be birds, not a flock being *manipulated*.
  // So the point below is only where they belong for the purpose of deciding
  // which deck to draw them on: the scene puts each one on its own orbit round
  // the visitor, every frame, and the thread back to the wrist with it.
  //
  // `stage` is the bird's place in the ring, and it is the whole of what makes
  // twelve orbits a flock rather than twelve birds flying the same circle.
  if (world.flock) {
    const space = spaceOf(world.flock.spaceId)
    const measured = space ? room(ship, space) : null
    if (space && measured) {
      for (let index = 0; index < world.flock.birds; index++) {
        found.push({
          id: `bird:${world.flock.spaceId}:${index}`,
          kind: 'bird',
          spaceId: space.id,
          tierId: space.tierId,
          at: visitor?.at ?? landing(space),
          y: Math.min(measured.floor + 1.8, measured.ceiling - 0.4),
          size: 0.26,
          colour: BIRDS,
          stage: index,
          hidden: false,
          // How wide the ring is. One number for all of them: a flock keeping
          // formation is what being controlled looks like.
          spread: 1.9,
        })
      }
    }
  }
}
function dragon({ ship, world, found, spaceOf }: Placement) {
  // Marayam's, which does not stand where the aura came down: it stands in the
  // way. The door of the room is what it is between you and, so it is put at
  // the doorway nearest the middle of the room and faced into it — a beast in
  // the corner would be a beast you could walk round, and the whole of the
  // technique is that you cannot.
  const barring = spaceOf(world.dragon)
  if (barring) {
    const measured = room(ship, barring)
    if (measured) {
      // The nearest point of the room's own boundary to its middle, which is
      // where a door has to be: the walk does not model the leaf of a door, and
      // this is the closest honest answer to "the way out".
      const way = doorwayOf(barring)
      found.push({
        id: `dragon:${barring.id}`,
        kind: 'dragon',
        spaceId: barring.id,
        tierId: barring.tierId,
        at: way,
        y: measured.floor,
        size: Math.min(1.15, (measured.ceiling - measured.floor - 0.1) / 3.2),
        colour: DRAGON,
        // Which way it is facing, as a bearing into the room, so the scene does
        // not have to work the geometry out again every frame.
        stage: Math.round(
          ((Math.atan2(measured.at[0] - way[0], measured.at[1] - way[1]) + Math.PI * 2) * 180) /
            Math.PI,
        ),
        hidden: false,
      })
    }
  }
}
function cat({ ship, world, found, spaceOf, beside, standingIn }: Placement) {
  // Camilla's cat, in the room that wears her name. It is put over whatever it
  // is about to break — `catStep` takes them in the order the ship lists them,
  // so the next one is the first still standing — and over the middle of the
  // room once there is nothing left, which is a cat sitting in a bare room.
  const prowling = spaceOf(world.cat)
  if (prowling) {
    const left = standingIn(prowling.id)
    const over = left.length ? solidNow(left[0], world.solids[left[0].id]).at : beside(prowling)
    const measured = room(ship, prowling)
    if (measured) {
      found.push({
        id: `cat:${prowling.id}`,
        kind: 'cat',
        spaceId: prowling.id,
        tierId: prowling.tierId,
        at: over,
        y: measured.floor,
        size: Math.min(1.3, (measured.ceiling - measured.floor - 0.1) / 3.05),
        colour: CAT,
        // How much of the room is left, so the scene can have it working rather
        // than sitting: a cat over nothing has finished.
        stage: left.length,
        hidden: false,
      })
    }
  }
}
function puppet({ ship, world, found, spaceOf }: Placement) {
  // Black Voice's antenna, stuck into a solid.
  if (world.puppet) {
    const puppetSolid = solidById(ship, world, world.puppet)
    const space = puppetSolid ? spaceOf(puppetSolid.spaceId) : null
    if (puppetSolid && space) {
      found.push({
        id: `antenna:${world.puppet}`,
        kind: 'antenna',
        spaceId: space.id,
        tierId: space.tierId,
        at: solidNow(puppetSolid, world.solids[puppetSolid.id]).at,
        y: 0,
        size: 0.15,
        colour: PUPPET,
        stage: 0,
        hidden: false,
      })
    }
  }
}
export function flocksAndDefenders(context: Placement) {
  menagerie(context)
  flock(context)
  dragon(context)
  cat(context)
  puppet(context)
}
