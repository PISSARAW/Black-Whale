import type { Ship } from '../blueprint'
import { type Played, type SolidHold, type TourCastResult, type TourWorld } from '../cast/types'
import { isTheVisitors } from '../emperor'
import { solidById, solidNow } from './world'
import { castOnSolid } from './solidTarget'
import { SUN_FLARE_METRES_PER_HIT } from './limits'
import { type BodyCastContext } from './bodyContext'
import { spawnPointNear } from './spawn'

/**
 * Kurton carries five, and what he carries is what fuels him.
 *
 * Boarding takes the room's own solids up; alighting sets them down where the
 * visitor stops. Aimed at something he is not already carrying, he loads it.
 */
export function boardOrAlight({
  world,
  ship,
  body,
  kind,
  input,
  withBody,
}: BodyCastContext): TourCastResult {
  if (!body.riding) {
    return { world: withBody({ riding: true }), report: { kind: 'boarded', passengers: 0 } }
  }

  const aimed = solidById(ship, world, input.targetSolidId ?? null)
  if (aimed && !body.passengers.includes(aimed.id)) return castOnSolid(world, kind, input)

  const room = input.standingIn ? ship.spaces.get(input.standingIn) : null
  const solids = { ...world.solids }
  for (const id of body.passengers) {
    const carried = solidById(ship, world, id)
    if (!carried || !room) continue
    solids[id] = { ...solids[id], at: spawnPointNear(room, input.at) }
  }
  return {
    world: {
      ...world,
      solids,
      copies: world.copies.map((copy) =>
        body.passengers.includes(copy.id) && room ? { ...copy, spaceId: room.id } : copy,
      ),
      body: { ...body, riding: false, passengers: [] },
    },
    report: { kind: 'alighted', spaceId: input.standingIn, passengers: body.passengers.length },
  }
}

/**
 * The chain that heals: what has been crushed, shredded or swallowed in one
 * room is mended, and under Emperor Time the whole ship is.
 */
export function mendWhatWasHurt({ world, ship, input }: BodyCastContext): TourCastResult {
  const enhanced = isTheVisitors(world.scarlet)
  const solids = { ...world.solids }
  const restored: string[] = []
  function restoreObjects() {
    for (const id of Object.keys(solids)) {
      const hurt = solids[id]
      if (hurt.copyOf) continue
      const room = solidById(ship, world, id)?.spaceId
      if (room !== input.standingIn) continue
      if (!hurt.gone && !hurt.squash && !hurt.scale) continue
      delete solids[id]
      restored.push(id)
    }
  }
  restoreObjects()
  const healed = Math.min(world.body.injuries, enhanced ? 6 : 1)
  const body = healed
    ? {
        ...world.body,
        injuries: world.body.injuries - healed,
        availablePain: Math.max(0, world.body.availablePain - healed),
      }
    : world.body
  return {
    world: { ...world, solids, body },
    report: {
      kind: 'mended',
      spaceId: input.standingIn,
      solids: restored.length,
      ...(healed ? { healed } : {}),
      ...(restored.length ? { solidId: restored[0] } : {}),
    },
  }
}

/**
 * The sun rises on what the armour kept and on nothing else, so an empty
 * wrapping is a refusal rather than a weak burst.
 *
 * It goes out from where the visitor stands, on their own deck, and it does not
 * pick what it catches: a solid Snake Arm was holding fast burns with the rest.
 */
export function raiseTheSun({ world, ship, body, input }: BodyCastContext): TourCastResult {
  const packed = body.packed ?? 0
  const room = input.standingIn ? ship.spaces.get(input.standingIn) : null
  if (!room) return { world, report: { kind: 'no-target' } }

  // The two abilities go together, and one pays for the other: with no
  // wrapping on at all there is nothing for the sun to be made of, and the
  // walk says so rather than raising a sun out of nothing.
  //
  if (body.packed === null || body.packed < 1) {
    return { world, report: { kind: 'no-packet' } }
  }

  const metres = Math.max(SUN_FLARE_METRES_PER_HIT, packed * SUN_FLARE_METRES_PER_HIT)
  const solids = { ...world.solids }
  let burnt = 0
  const burnObjects = () => {
    for (const structure of [...ship.structures, ...world.copies]) {
      const space = ship.spaces.get(structure.spaceId)
      if (!space || space.tierId !== room.tierId) continue
      const hold = solids[structure.id]
      if (hold?.gone) continue
      const standing = solidNow(structure, hold)
      if (Math.hypot(standing.at[0] - input.at[0], standing.at[1] - input.at[1]) > metres) continue
      solids[structure.id] = { ...hold, gone: true, bound: false }
      burnt++
    }
  }
  burnObjects()
  return {
    world: { ...world, solids, body: { ...body, packed: null } },
    report: { kind: 'sun-risen', metres, solids: burnt },
  }
}

/**
 * One air, played into the room the visitor is standing in.
 *
 * Each of the three is a toggle on that room rather than something that stacks:
 * the flute is still in the hand when the piece ends, and playing the same air
 * into the same room again is how it is taken back off. Which room is never
 * aimed — the walk is standing in the only room that can hear it.
 *
 * The soft air puts the room in flower, the sharp one leaves its notes loose in
 * the air, and the lively one gets everything standing there dancing. All three
 * are written down and nothing here is drawn: `$lib/tour/apparitions` decides
 * what a room in flower looks like, exactly as it does for a room with fish in.
 */
export function playTheTune(world: TourWorld, ship: Ship, played: Played): TourCastResult {
  const { tune, spaceId } = played
  if (tune === 'dance') {
    const dance = (): TourCastResult => {
      // Everything the room has in it, the aura's own copies included: a room
      // dances with what is standing in it, whoever put it there.
      const solids = { ...world.solids }
      const inRoom = [...ship.structures, ...world.copies].filter(
        (solid) => solid.spaceId === spaceId && !solids[solid.id]?.gone,
      )
      const already = inRoom.some((solid) => solids[solid.id]?.dancing)
      for (const solid of inRoom) {
        const hold: SolidHold = { ...solids[solid.id] }
        if (already) delete hold.dancing
        else hold.dancing = true
        // A thing the walk was only holding because it was dancing is let go of
        // entirely when the music stops: an empty hold is not a hold, and one
        // left behind would keep the solid out of the deck's own mesh for good.
        if (Object.keys(hold).length) solids[solid.id] = hold
        else delete solids[solid.id]
      }
      return {
        world: {
          ...world,
          solids,
          body: { ...world.body, playing: already ? null : tune, soothed: !already },
        },
        report: already
          ? { kind: 'flute-lowered', tune, spaceId }
          : { kind: 'tune-played', tune, spaceId, on: true, solids: inRoom.length },
      }
    }
    return dance()
  }

  const rooms = tune === 'bloom' ? world.flowered : world.scattered
  const on = !rooms.includes(spaceId)
  const next = on ? [...rooms, spaceId] : rooms.filter((id) => id !== spaceId)
  return {
    world: {
      ...world,
      flowered: tune === 'bloom' ? next : world.flowered,
      scattered: tune === 'scatter' ? next : world.scattered,
      // The flute goes up with the piece and comes down with it, and the senses
      // it was holding open come down with the flute. See `soothed`.
      body: { ...world.body, playing: on ? tune : null, soothed: on },
    },
    report: on
      ? { kind: 'tune-played', tune, spaceId, on, solids: 0 }
      : { kind: 'flute-lowered', tune, spaceId },
  }
}
