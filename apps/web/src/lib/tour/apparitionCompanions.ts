import {
  FISH,
  PAPER,
  HOOVER,
  PUPPET,
  CHAIN,
  CHAIN_TIPS,
  HEART,
  BOOK,
  FLUTE,
  SHOAL,
  LOOSE_DOLLS,
} from './apparitionPalette'
import { stationsIn, type Placement } from './apparitionPlacement'
import { TUNES } from './hatsu'
import { room } from './wormTunnel'

function fish({ ship, world, found, landing, spaceOf }: Placement) {
  // The fish swim the room rather than sitting in it — the whole room, and not
  // through its walls. Each one is given a station of its own somewhere inside
  // the footprint and only as much water as there is between that station and
  // the nearest bulkhead, so a shoal spreads over a promenade instead of
  // circling its centre, and none of them swims into the steel.
  for (const spaceId of world.devouring) {
    const space = spaceOf(spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) continue
    for (const station of stationsIn(space, SHOAL, landing(space))) {
      found.push({
        id: `fish:${spaceId}:${station.index}`,
        kind: 'fish',
        spaceId: space.id,
        tierId: space.tierId,
        at: station.at,
        y: Math.min(measured.floor + 1.5 + (station.index % 3) * 0.45, measured.ceiling - 0.4),
        size: 0.55,
        colour: FISH,
        stage: station.index,
        hidden: false,
        spread: station.water,
      })
    }
  }
}
function dolls({ ship, world, found, landing, spaceOf, standingIn }: Placement) {
  // A doll on everything in the room, and a handful more in the air: what
  // Kalluto throws is a fistful of paper, and it sticks where it lands.
  for (const doll of world.watched) {
    const space = spaceOf(doll.spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) continue
    const stuck = standingIn(space.id)
    stuck.forEach((solid, i) => {
      found.push({
        id: `paper:${space.id}:${solid.id}`,
        kind: 'paper',
        spaceId: space.id,
        tierId: space.tierId,
        at: solid.at,
        y: Math.min(measured.floor + 1.1, measured.ceiling - 0.3),
        size: 0.16,
        colour: PAPER,
        stage: i,
        hidden: false,
      })
    })
    const loose = stationsIn(space, LOOSE_DOLLS, landing(space))
    for (let i = 0; i < loose.length; i++) {
      // Thrown over the room rather than fanned about its middle: a fistful of
      // paper lands where it lands, and the same room lands it the same way
      // twice, because the walk has to be able to draw the same room twice.
      found.push({
        id: `paper:${space.id}:loose${i}`,
        kind: 'paper',
        spaceId: space.id,
        tierId: space.tierId,
        at: loose[i].at,
        y: Math.min(measured.floor + 1.4 + (i % 2) * 0.5, measured.ceiling - 0.3),
        size: 0.16,
        colour: PAPER,
        stage: stuck.length + i,
        hidden: false,
      })
    }
  }
}
function silentMajority({ ship, world, visitor, found, landing, spaceOf }: Placement) {
  // Silent Majority, once in each room covered by the curse. The shared human
  // builder supplies its fixed mask, ritual robe and black bob.
  const silentRooms = world.snakes?.rooms ?? []
  const renderedSilentRooms = visitor
    ? visitor.spaceId
      ? silentRooms.filter((spaceId) => spaceId === visitor.spaceId)
      : []
    : silentRooms
  for (const spaceId of renderedSilentRooms) {
    const space = spaceOf(spaceId)
    const measured = space ? room(ship, space) : null
    if (!space || !measured) continue
    const [station] = stationsIn(space, 1, landing(space))
    found.push({
      id: `silent-majority:${spaceId}`,
      kind: 'avatar',
      spaceId: space.id,
      tierId: space.tierId,
      at: station.at,
      y: measured.floor,
      size: 0.42,
      colour: PUPPET,
      stage: 0,
      human: {
        role: 'silent-majority',
        identity: 'silent-majority',
        pose: 'idle',
        aura: 'none',
      },
      hidden: false,
    })
  }
}
function gear({ world, visitor, found }: Placement) {
  // Blinky, who is a thing rather than an effect: the vacuum is out for as long
  // as the aura is up, carried at the visitor's side, and how full it is is
  // written on it. `stage` is what it is holding, so the scene can show the bag.
  if (world.holding === 'vacuum' && visitor) {
    found.push({
      id: 'hoover',
      kind: 'hoover',
      spaceId: world.cameFrom ?? '',
      tierId: visitor.tierId,
      at: [visitor.at[0], visitor.at[1]],
      // Carried, so its height is the visitor's rather than the room's.
      y: 0,
      size: 0.5,
      colour: HOOVER,
      stage: world.hoover.length,
      hidden: false,
    })
  }

  // The chains, which are worn rather than placed: one is fixed to the visitor's
  // hand for as long as that aura is up, and hangs there swinging until
  // something is done with it. Like Blinky, they are carried — the scene puts
  // the chain at the hand every frame, so the room and the height here are only
  // what deck it belongs to.
  //
  // All five, and not the pendulum alone. Kurapika's abilities are one hand with
  // a chain on every finger, and the walk drew exactly one of them: a visitor
  // holding Steal Chain or Chain Jail had bare hands, and a technique that
  // materializes nothing reads as a technique that is not working — which is
  // what it was taken for. What differs between them is the tip, which is the
  // only thing that differs between them on the page either.
  const chain = CHAIN_TIPS[world.holding ?? ''] ?? null
  if (chain !== null && visitor) {
    found.push({
      id: 'chain',
      kind: 'chain',
      spaceId: world.cameFrom ?? '',
      tierId: visitor.tierId,
      at: [visitor.at[0], visitor.at[1]],
      y: 0,
      // The pendulum ball, in metres across. Every link and every other tip is
      // drawn to scale off it, so the five are one chain with five ends.
      size: 0.13,
      colour: CHAIN,
      stage: chain,
      hidden: false,
    })
  }
}
function vows({ ship, world, visitor, found, landing, spaceOf }: Placement) {
  // Judgment Chain, planted in every heart a vow was sworn on. The visitor's own
  // is worn at the sternum; every other is fixed to the chest of whoever stands
  // in the room the rule was laid on.
  for (const vow of Object.values(world.vows)) {
    const violated = vow.violated ? 2 : 1
    if (vow.subjectId === 'self') {
      if (!visitor) continue
      found.push({
        id: 'vow:self',
        kind: 'vow-heart',
        spaceId: visitor.spaceId ?? world.cameFrom ?? '',
        tierId: visitor.tierId,
        at: [visitor.at[0], visitor.at[1]],
        y: 0,
        size: 0.055,
        colour: HEART,
        stage: violated,
        hidden: false,
      })
    } else {
      const space = spaceOf(vow.subjectId)
      if (!space) continue
      const measured = room(ship, space)
      if (!measured) continue
      found.push({
        id: `vow:${vow.subjectId}`,
        kind: 'vow-heart',
        spaceId: space.id,
        tierId: space.tierId,
        at: landing(space),
        y: measured.floor + 1.1,
        size: 0.11,
        colour: HEART,
        stage: violated,
        hidden: false,
      })
    }
  }
}
function book({ world, visitor, found }: Placement) {
  // Skill Hunter, held open in front of whoever is carrying the bookmark. Two
  // pages, and a ribbon lying across one of them — which one is the whole of
  // what Double Face is, so it is what `stage` carries: 0 for the left page,
  // 1 for the right. The book is worn like the chain and the hoover, so the
  // room and the height here say only what deck it belongs to.
  if ((world.holding === 'theft' || world.holding === 'bookmark') && visitor) {
    const ribboned = world.book.bookmark ? world.book.pages.indexOf(world.book.bookmark) : -1
    found.push({
      id: 'book',
      kind: 'book',
      spaceId: world.cameFrom ?? '',
      tierId: visitor.tierId,
      at: [visitor.at[0], visitor.at[1]],
      y: 0,
      // Half the width of one page, in metres: a book held at reading distance.
      size: 0.16,
      colour: BOOK,
      stage: ribboned < 0 ? -1 : ribboned % 2,
      hidden: false,
    })
  }
}
function flute({ world, visitor, found }: Placement) {
  // Melody's flute, materialized for as long as the aura is up and carried the
  // way the chain and the book are: the scene puts it at the hands every frame,
  // so the room and the height here say only what deck it belongs to. `stage`
  // is which air is coming out of it — nought for none, and the scene reads
  // that as the difference between an instrument at the lips and one at the
  // side, which is the only tell that says the technique is doing anything.
  if (world.holding === 'melody' && visitor) {
    found.push({
      id: 'flute',
      kind: 'flute',
      spaceId: world.cameFrom ?? '',
      tierId: visitor.tierId,
      at: [visitor.at[0], visitor.at[1]],
      y: 0,
      // Half the length of the tube, in metres: a concert flute, near enough.
      size: 0.33,
      colour: FLUTE,
      stage: world.body.playing ? TUNES.indexOf(world.body.playing) + 1 : 0,
      hidden: false,
    })
  }
}
export function companionsAndGear(context: Placement) {
  fish(context)
  dolls(context)
  silentMajority(context)
  gear(context)
  vows(context)
  book(context)
  flute(context)
}
