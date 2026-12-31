import type { Space } from '@black-whale/scene-kit/tour/types'
import { OWL, CARDS, CURSE, STAR, DOUBLE, GUM, INSECT } from './apparitionPalette'
import { type Placement } from './apparitionPlacement'
import { room } from './wormTunnel'

function owl({ ship, world, visitor, found, place, spaceOf }: Placement) {
  // The bird, perched as high as the room allows: it is eavesdropping through
  // the ceiling, so it sits where it would have to sit to do that.
  //
  // Unless it is the one that was sent to the visitor, which is not perched at
  // all: it rides the shoulder, at a shoulder's height and a shoulder's width
  // off, and the room under it is whichever one the walk is in. The free bird
  // is given room to drift, because it is on its way somewhere.
  const perch = spaceOf(world.owl)
  if (perch) {
    const mode = world.owlMode ?? 'wander'
    const beside = visitor?.at
    const measured = room(ship, perch)
    if (mode === 'shoulder' && beside && measured) {
      found.push({
        id: `owl:${perch.id}`,
        kind: 'owl',
        spaceId: perch.id,
        tierId: visitor?.tierId ?? perch.tierId,
        at: [beside[0] + 0.5, beside[1] + 0.5],
        y: Math.min(measured.floor + 1.5, measured.ceiling - 0.25),
        size: 0.5,
        colour: OWL,
        stage: 0,
        hidden: false,
      })
    } else {
      place(`owl:${perch.id}`, perch, {
        kind: 'owl',
        height: 2.4,
        size: 0.5,
        colour: OWL,
        spread: mode === 'wander' ? 1.8 : 0,
      })
    }
  }
}
function insectAndCards({ world, place, spaceOf }: Placement) {
  // Little Eye's insect, at the height a fly holds and nowhere near still: the
  // corner of the screen has always shown its feed, and this is the thing the
  // feed comes from, in the room it is actually in. Piloted it keeps close to
  // where it was sent; scouting or filming it works the room over.
  const host = spaceOf(world.eye)
  if (host) {
    place(`insect:${host.id}`, host, {
      kind: 'insect',
      height: 1.5,
      size: 0.16,
      colour: INSECT,
      spread: world.eyeMode === 'pilot' ? 0.7 : 1.9,
    })
  }

  // The cards, one apparition that carries how far the tribunal has got: blue
  // admitted, yellow restrained, red dismissed.
  for (const [spaceId, stage] of Object.entries(world.cards)) {
    const space = spaceOf(spaceId)
    if (!space || !stage) continue
    place(`card:${spaceId}`, space, {
      kind: 'card',
      height: 1.6,
      size: 0.75,
      colour: CARDS[Math.min(2, stage - 1)],
      stage,
    })
  }
}
function curse({ world, place, spaceOf }: Placement) {
  // The victim wears its mark openly. The sacrifice among its own wears one
  // too, and only Emperor Time shows it — which is the whole cruelty of it.
  const victim = spaceOf(world.curse?.victim)
  if (victim)
    place(`mark:${victim.id}`, victim, { kind: 'mark', height: 2, size: 0.95, colour: CURSE })
  const sacrifice = spaceOf(world.curse?.sacrifice)
  if (sacrifice && sacrifice.id !== victim?.id) {
    place(`mark:${sacrifice.id}`, sacrifice, {
      kind: 'mark',
      height: 2,
      size: 0.7,
      colour: CURSE,
      hidden: !world.laidOpen,
    })
  }
}
function starsAndTraps({ world, place, spaceOf }: Placement) {
  for (const spaceId of world.stars) {
    const space = spaceOf(spaceId)
    if (space)
      place(`star:${spaceId}`, space, { kind: 'star', height: 2.4, size: 0.8, colour: STAR })
  }

  // The gum is strung at shin height, which is where a trip-line goes, and it
  // is the one thing aboard that is meant not to be seen: In hides it from
  // everything but Gyo, so the walk draws it faintly and only once the ship is
  // laid open. It stays after the visitor has been thrown back — the strand is
  // not spent by springing, and the room goes on catching them.
  for (const spaceId of world.gumTraps) {
    const space = spaceOf(spaceId)
    if (space)
      place(`gum:${spaceId}`, space, {
        kind: 'gum',
        height: 0.35,
        size: 1.2,
        colour: GUM,
        hidden: !world.laidOpen,
      })
  }
}
function followVisitor(
  { ship, world, visitor, found }: Placement,
  guarded: Space,
  fallback: number,
) {
  if (!visitor) return
  const here = ship.spaces.get(world.cameFrom ?? '')
  const floor = here ? (room(ship, here)?.floor ?? fallback) : fallback
  found.push({
    id: `double:${guarded.id}`,
    kind: 'double',
    spaceId: here?.id ?? guarded.id,
    tierId: visitor.tierId,
    // Beside and a little behind: a guardian walks at your shoulder, and
    // one standing in front of you is in the way of the walk.
    at: [visitor.at[0] + 1.4, visitor.at[1] + 1.4],
    y: floor,
    size: 0.9,
    colour: DOUBLE,
    stage: 0,
    hidden: false,
  })
}
function double(context: Placement) {
  const { ship, world, visitor, place, spaceOf } = context

  // Kacho stands rather than floats: she is a person, and the one apparition
  // in the walk whose height is a person's height.
  //
  // And she does not stay where she was raised. The whole of the ability is
  // that the double remains beside the surviving twin — so she walks with the
  // visitor, two paces off, and the room she is recorded in is only where she
  // waits when the walk is somewhere she cannot follow.
  const guarded = spaceOf(world.double)
  if (guarded) {
    const beside = visitor?.at
    const measured = room(ship, guarded)
    const mode = world.doubleMode ?? 'follow'
    if (mode === 'follow' && beside && measured) {
      followVisitor(context, guarded, measured.floor)
    } else {
      place(`double:${guarded.id}`, guarded, {
        kind: 'double',
        height: 0,
        size: 0.9,
        colour: DOUBLE,
        spread: mode === 'wander' ? 2.5 : 0,
      })
    }
  }
}
export function scoutsAndMarks(context: Placement) {
  owl(context)
  insectAndCards(context)
  curse(context)
  starsAndTraps(context)
  double(context)
}
