import {
  MEDUSA,
  CHIMERA,
  TOAD,
  GAS,
  WHEEL,
  COIN,
  WOG,
  CENTIPEDE,
  MOUTHS,
  FUME_COLOURS,
  PUFFS,
} from './apparitionPalette'
import { stationsIn, type Placement, coinSpot } from './apparitionPlacement'
import { room } from './wormTunnel'

function medusaAndChimera({ world, place, spaceOf, beside }: Placement) {
  // ── The Guardian Spirit Beasts ───────────────────────────────────────────
  //
  // Five animals, and the only apparitions in the walk with a body: everything
  // above this is a mark, a card, a doll or a bird. Each is put where the
  // ability says it stands — under the deckhead, beside what it touched, in the
  // middle of what it is filling, in front of the reader it is levying — and
  // what it is doing to the room is drawn elsewhere, on the solids themselves.

  // Camilla's, hung as high as the room allows with its tentacles down: it has
  // the whole room off the floor, so it has to be over the whole room.
  const hung = spaceOf(world.medusa)
  if (hung)
    place(`medusa:${hung.id}`, hung, {
      kind: 'medusa',
      height: 3.6,
      size: 1.15,
      colour: MEDUSA,
      at: beside(hung),
    })

  // Tserriednich's, stood on the deck beside the last thing it marked. A
  // quadruped's height, because that is what it is.
  const stood = spaceOf(world.chimera)
  if (stood)
    place(`chimera:${stood.id}`, stood, {
      kind: 'chimera',
      height: 1.05,
      size: 0.95,
      colour: CHIMERA,
      at: beside(stood),
    })
}
function toad({ ship, world, found, place, landing, spaceOf }: Placement) {
  // The third lie's resulting anatomy has not been shown. Keep its gameplay
  // state, but never turn the absence of a design into a made-up monster.

  // Tubeppa's, squatting where the aura came down, and the room full of what it
  // is making: the puffs are spread over the whole footprint the way the shoal
  // and the flowers are, because a cloud gathered at the middle of a promenade
  // is not a room full of gas.
  const squatting = spaceOf(world.toad)
  if (squatting) {
    place(`toad:${squatting.id}`, squatting, {
      kind: 'toad',
      height: 0.85,
      size: 1.35,
      colour: TOAD,
    })
    const measured = room(ship, squatting)
    if (measured) {
      for (const station of stationsIn(squatting, PUFFS, landing(squatting))) {
        found.push({
          id: `gas:${squatting.id}:${station.index}`,
          kind: 'gas',
          spaceId: squatting.id,
          tierId: squatting.tierId,
          at: station.at,
          y: Math.min(measured.floor + 0.8 + (station.index % 3) * 0.55, measured.ceiling - 0.4),
          size: 0.7 + (station.index % 3) * 0.25,
          colour: GAS,
          stage: station.index,
          hidden: false,
          spread: Math.min(station.water, 1.4),
        })
      }
    }
  }
}
function wheel({ ship, world, found, place, spaceOf }: Placement) {
  // Zhang Lei's, turning over the room, with the coin under its mouth at the
  // height a hand reaches for one. Both are at the landing point, because the
  // coin is what the visitor has to be able to walk into and `coinAt` reads the
  // same spot: put the wheel at the middle of the room instead and the coin you
  // can see and the coin you can take are two different coins.
  const minted = coinSpot(ship, world)
  if (minted && world.wheel) {
    const space = spaceOf(world.wheel.spaceId)
    const measured = space ? room(ship, space) : null
    if (space && measured) {
      place(`wheel:${space.id}`, space, {
        kind: 'wheel',
        height: 2.7,
        size: 1.25,
        colour: WHEEL,
        at: minted.at,
      })
      found.push({
        id: `coin:${space.id}`,
        kind: 'coin',
        spaceId: space.id,
        tierId: space.tierId,
        at: minted.at,
        y: minted.y,
        size: 0.19,
        colour: COIN,
        // Its face carries the value; increasing it does not thicken the coin.
        stage: world.wheel.coin,
        hidden: false,
      })
    }
  }
}
function levy({ world, visitor, found }: Placement) {
  // Tyson's, which is not in a room at all: it comes up in front of the reader
  // and stays in front of them, at eye height, for as long as the aura is up.
  if (world.holding === 'aura-levy' && visitor) {
    found.push({
      id: 'tyson-guardian',
      kind: 'tyson-guardian',
      spaceId: world.cameFrom ?? '',
      tierId: visitor.tierId,
      at: [visitor.at[0], visitor.at[1]],
      y: 0,
      size: 0.58,
      colour: WOG,
      stage: world.body.halo,
      hidden: false,
    })
    found.push({
      id: 'wog',
      kind: 'wog',
      spaceId: world.cameFrom ?? '',
      tierId: visitor.tierId,
      at: [visitor.at[0], visitor.at[1]],
      // Carried, so the height is the visitor's and the scene sets it.
      y: 0,
      size: 0.16,
      colour: WOG,
      stage: world.body.halo,
      hidden: false,
    })
  }
}
function centipede({ world, place, spaceOf, beside, standingIn }: Placement) {
  // Luzurus's, coiled where the bait was laid. Its `stage` is how many things
  // the secretion still has hold of, so the scene can show it closing on the
  // last of them rather than sitting over an empty room.
  const coiled = spaceOf(world.centipede)
  if (coiled) {
    const caught = standingIn(coiled.id).filter(
      (solid) => world.solids[solid.id]?.glued !== undefined,
    ).length
    place(`centipede:${coiled.id}`, coiled, {
      kind: 'centipede',
      height: 1.1,
      size: 1.05,
      colour: CENTIPEDE,
      stage: caught,
      at: beside(coiled),
    })
  }
}
function smoke({ ship, world, found, place, landing, spaceOf, beside }: Placement) {
  // Salé-salé's, and what its mouths have put into the room so far. One part of
  // the room per step taken, each in its own mouth's colour, spread over the
  // whole footprint — a room fills from everywhere at once, and a cloud at the
  // middle of a promenade is not a room filling.
  const breathing = world.smoke ? spaceOf(world.smoke.spaceId) : null
  if (breathing && world.smoke) {
    const measured = room(ship, breathing)
    const filled = world.smoke.filled
    // `stage` is whether the mouths are still open: the closing is the one
    // thing the technique does that the room itself does not show.
    place(`mouths:${breathing.id}`, breathing, {
      kind: 'mouths',
      height: 2.2,
      size: 1.1,
      colour: MOUTHS,
      stage: filled >= FUME_COLOURS.length ? 1 : 0,
      at: beside(breathing),
    })
    if (measured) {
      // Every part laid down so far, and each part gets its own handful of
      // stations: the room does not go from empty to full, it goes from a sixth
      // of the way there to the whole of it, and that has to be visible.
      const stations = stationsIn(breathing, FUME_COLOURS.length * 4, landing(breathing))
      for (const station of stations) {
        const part = station.index % FUME_COLOURS.length
        if (part >= filled) continue
        found.push({
          id: `fume:${breathing.id}:${station.index}`,
          kind: 'fume',
          spaceId: breathing.id,
          tierId: breathing.tierId,
          at: station.at,
          y: Math.min(measured.floor + 0.9 + (station.index % 4) * 0.6, measured.ceiling - 0.4),
          size: 0.75 + (station.index % 3) * 0.2,
          colour: FUME_COLOURS[part],
          stage: station.index,
          hidden: false,
          spread: Math.min(station.water, 1.3),
        })
      }
    }
  }
}
export function guardianBeasts(context: Placement) {
  medusaAndChimera(context)
  toad(context)
  wheel(context)
  levy(context)
  centipede(context)
  smoke(context)
}
