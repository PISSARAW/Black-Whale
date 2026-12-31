import {
  PORTAL,
  CARGO,
  STAMP,
  STAMP_LOCKED,
  SNAKE,
  SUN,
  MOON,
  BLOOM,
  NOTE,
  FLOWERS,
  LOOSE_NOTES,
} from './apparitionPalette'
import { stationsIn, type Placement } from './apparitionPlacement'
import { boundSolidIds, solidById, solidNow, wanderOffset } from './hatsu'
import { room, PORTAL_RADIUS, wormMouths } from './wormTunnel'

function flowers({ ship, world, found, landing, spaceOf }: Placement) {
  // A room the soft air was played into, in flower. The flowers are planted
  // across the whole footprint rather than fanned about the middle, the way the
  // shoal is spread and for the same reason: what the piece changed is the
  // room, and a bouquet at the centre of a promenade is a bouquet.
  for (const spaceId of world.flowered) {
    const space = spaceOf(spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) continue
    for (const station of stationsIn(space, FLOWERS, landing(space))) {
      found.push({
        id: `bloom:${spaceId}:${station.index}`,
        kind: 'bloom',
        spaceId: space.id,
        tierId: space.tierId,
        at: station.at,
        // Growing out of the deck, so the floor exactly: everything else in
        // this list hangs over a room and this is the one thing rooted in one.
        y: measured.floor,
        // Not one height: a bed of flowers all of a size is a lawn.
        size: 0.22 + (station.index % 3) * 0.07,
        colour: BLOOM,
        stage: station.index,
        hidden: false,
        spread: station.water,
      })
    }
  }
}
function notes({ ship, world, found, landing, spaceOf }: Placement) {
  // And a room the sharp air was played into, with the notes it shook loose
  // still hanging in it. `stage` is both which note it is — a crotchet, a
  // quaver, a semiquaver — and its place in the scatter, so no two are on the
  // same drift.
  for (const spaceId of world.scattered) {
    const space = spaceOf(spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) continue
    for (const station of stationsIn(space, LOOSE_NOTES, landing(space))) {
      found.push({
        id: `note:${spaceId}:${station.index}`,
        kind: 'note',
        spaceId: space.id,
        tierId: space.tierId,
        at: station.at,
        // Head height and above: notes hang where they were played, which is
        // in front of a face rather than round anybody's ankles.
        y: Math.min(measured.floor + 1.4 + (station.index % 4) * 0.4, measured.ceiling - 0.3),
        size: 0.2,
        colour: NOTE,
        stage: station.index,
        hidden: false,
        spread: Math.min(station.water, 1.1),
      })
    }
  }
}
function cargo({ ship, world, found, spaceOf }: Placement) {
  // Cargo a relay has taken and not yet advanced. `pairing` is shared by every
  // technique that joins two things, so it is only cargo while the relay is the
  // aura being held.
  const cargo = world.holding === 'relay' ? solidById(ship, world, world.pairing) : null
  const cargoRoom = cargo ? spaceOf(cargo.spaceId) : null
  const cargoMeasured = cargoRoom ? room(ship, cargoRoom) : null
  if (cargo && cargoRoom && cargoMeasured) {
    found.push({
      id: `cargo:${cargo.id}`,
      kind: 'cargo',
      spaceId: cargoRoom.id,
      tierId: cargoRoom.tierId,
      at: solidNow(cargo, world.solids[cargo.id]).at,
      y: Math.min(cargoMeasured.floor + 1.8, cargoMeasured.ceiling - 0.3),
      size: 0.4,
      colour: CARGO,
      stage: 0,
      hidden: false,
    })
  }
}
function locateSolid({ ship, world, spaceOf }: Placement, id: string) {
  const solid = solidById(ship, world, id)
  if (!solid) return
  const space = spaceOf(solid.spaceId)
  if (!space) return
  const measured = room(ship, space)
  if (measured) return { solid, space, measured }
}
function stamps(context: Placement) {
  const { world, found } = context
  // Order Stamp's 人, one over every head it is on. A stamped puppet is drawn
  // in the technique's own red; a locked one — the one an order will actually
  // reach — is drawn in the bright red the web draws its outline in, so the
  // crowd is readable at a glance before anything is said to it.
  for (const [id, hold] of Object.entries(world.solids)) {
    if (!hold.stamped || hold.gone) continue
    const position = locateSolid(context, id)
    if (!position) continue
    const { solid: puppet, space: stampRoom, measured } = position
    const now = solidNow(puppet, hold)
    found.push({
      id: `stamp:${id}`,
      kind: 'stamp',
      spaceId: stampRoom.id,
      tierId: stampRoom.tierId,
      at: now.at,
      // On the head of the thing, which is where the stamp goes: just clear of
      // whatever it stands on, and never through the deckhead.
      y: Math.min(measured.floor + now.base + now.height + 0.35, measured.ceiling - 0.2),
      size: 0.34,
      colour: hold.locked ? STAMP_LOCKED : STAMP,
      stage: hold.locked ? 1 : 0,
      hidden: false,
    })
  }
}
function marks(context: Placement) {
  const { world, found, seconds } = context
  // The Sun and Moon, one over every marked thing. The mark *is* the bomb, so
  // it has to be legible from across the room — and it rides what it is on,
  // drift and all, because a mark that lags behind the thing it is stuck to
  // would say the two are apart when they are already touching.
  for (const [id, hold] of Object.entries(world.solids)) {
    if (!hold.mark || hold.gone) continue
    const position = locateSolid(context, id)
    if (!position) continue
    const { solid: marked, space: markRoom, measured } = position
    const now = solidNow(marked, hold)
    const drift = hold.alive ? wanderOffset(id, seconds) : [0, 0]
    const sun = hold.mark === 'sun'
    found.push({
      id: `${hold.mark}:${id}`,
      kind: sun ? 'sun-mark' : 'moon-mark',
      spaceId: markRoom.id,
      tierId: markRoom.tierId,
      at: [now.at[0] + drift[0], now.at[1] + drift[1]],
      y: Math.min(measured.floor + now.base + now.height + 0.45, measured.ceiling - 0.2),
      size: 0.32,
      colour: sun ? SUN : MOON,
      stage: 0,
      hidden: false,
    })
  }
}
function snakes({ ship, world, seconds, found, spaceOf }: Placement) {
  // Snake Arm, on everything it is holding fast. The technique is the only one
  // in the walk whose whole effect is a refusal — a bound solid turns every
  // other cast away — and until now that refusal was invisible until you tried
  // it. So the arm is drawn where it is: wound round the thing, from the floor
  // it stands on to the top of it, with the head over it.
  //
  // There are at most two, because there are two arms, and `stage` is which
  // one — nought the left, one the right. The scene runs the rest of the limb
  // back to that shoulder, so a snake in the room is a snake you are holding
  // rather than one you left behind.
  boundSolidIds(world).forEach((id, arm) => {
    const hold = world.solids[id]
    const caught = solidById(ship, world, id)
    const boundRoom = caught ? spaceOf(caught.spaceId) : null
    const measured = boundRoom ? room(ship, boundRoom) : null
    if (!caught || !boundRoom || !measured) return
    const now = solidNow(caught, hold)
    // A bound solid Biohazard woke is still bound, and the coil rides it: an
    // arm that stayed where the thing used to be has plainly let go of it.
    const drift = hold.alive ? wanderOffset(id, seconds) : [0, 0]
    found.push({
      id: `snake:${id}`,
      kind: 'snake',
      spaceId: boundRoom.id,
      tierId: boundRoom.tierId,
      at: [now.at[0] + drift[0], now.at[1] + drift[1]],
      // The foot of the thing, because that is where the coil starts; the
      // height it climbs to is `climb`.
      y: measured.floor + now.base,
      // Clear of the widest side of what it is round, and never so thin a coil
      // that a wine glass gets a bracelet: an arm has a thickness of its own.
      size: Math.max(0.34, Math.max(now.size[0], now.size[1]) / 2 + 0.16),
      colour: SNAKE,
      stage: arm,
      hidden: false,
      climb: Math.min(
        Math.max(now.height, 0.5),
        Math.max(measured.ceiling - measured.floor - 0.6, 0.5),
      ),
    })
  })
}
function portals({ ship, world, place, spaceOf }: Placement) {
  const mouths = wormMouths(ship, world)
  for (const mouth of mouths) {
    const other = mouths.find((end) => end.spaceId !== mouth.spaceId)
    const space = spaceOf(mouth.spaceId)
    if (!space) continue
    place(`worm:${mouth.spaceId}`, space, {
      kind: 'portal',
      height: PORTAL_RADIUS + 0.1,
      size: PORTAL_RADIUS,
      colour: PORTAL,
      y: mouth.y,
      pair: other,
    })
  }
}
export function objectsAndPortals(context: Placement) {
  flowers(context)
  notes(context)
  cargo(context)
  stamps(context)
  marks(context)
  snakes(context)
  portals(context)
}
