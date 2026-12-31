import { lifted, DECLARED_COLOUR, revealed } from './meshLighting'
import { type DeckPass, type RoomPass } from './meshPass'
import { EPSILON, doorSoffit, sealKey } from './geometry'
import { floorOf } from './blueprint'
import { hex } from './light'
import { openingHeights } from './openingHeights'
import { type Doorway, type Space, type Vec2 } from '@black-whale/scene-kit/tour/types'

export function* openingsForRoom(deck: DeckPass, room: RoomPass) {
  const { spaces, lintelsOf } = deck
  const { space } = room
  // Above each opening the wall carries on to the ceiling, so a doorway reads
  // as a door and not as a room with a side missing.
  for (const door of lintelsOf.get(space.id) ?? []) {
    yield
    const other = spaces.get(door.b)
    if (!other) continue
    opening(deck, room, { door, other })
  }
}
function opening(deck: DeckPass, room: RoomPass, { door, other }: { door: Doorway; other: Space }) {
  const { plan, builder, tier, reveal, OFFSET, horizontal, vertical, jambsOf } = deck
  const { space, base, appearance, light, bake, sky } = room
  const {
    top: lintelTop,
    bottom: lintelBottom,
    provenance,
  } = openingHeights({ space, other, tier })

  /**
   * The riser, where the two rooms are at different heights.
   *
   * An opening between two floors is otherwise the one place a step cannot
   * be seen: the wall is cut away, and the higher floor would end in mid-air
   * over the lower one. Drawn from the higher side only, so it is drawn once,
   * and wound to face the room you climb it from.
   */
  const otherBase = floorOf(other, tier)
  if (base > otherBase + EPSILON) {
    builder.quad(
      [door.end, door.start],
      { bottom: otherBase, top: base },
      {
        colour: lifted(hex(appearance.wall)),
        shade: bake(light.wall(otherBase, base)),
        sky: sky.wall,
      },
    )
    horizontal(door.start, door.end, base + OFFSET)
  }

  // The one hundred and fifty-six openings the blueprint places by hand are
  // the only doorways nothing derives, so the reveal marks them: everything
  // else in the ship opened because two footprints touch.
  const lintelColour =
    reveal && plan.declared.has(sealKey(door.a, door.b))
      ? DECLARED_COLOUR
      : reveal
        ? revealed(provenance, 0.45)
        : lifted(hex(appearance.wall))
  // Both ways round, because a lintel is the one surface on the deck with a
  // room on either side of it and only one entry in the buffers. A wall is
  // drawn twice over — once by each of the two rooms that share it, which is
  // what lets each take its own room's light — but a lintel belongs to
  // `door.a` alone, and drawn once it would be a hole in the ceiling of
  // `door.b`. Three hundred and sixty-eight openings at three triangles
  // each: 1 168 on the whole ship, against the 288 045 it already drew.
  if (lintelTop > lintelBottom) {
    const lintel = (from: Vec2, to: Vec2) =>
      builder.quad(
        [from, to],
        { bottom: lintelBottom, top: lintelTop },
        {
          colour: lintelColour,
          shade: bake(light.wall(lintelBottom, lintelTop)),
          sky: sky.wall,
        },
      )
    lintel(door.start, door.end)
    lintel(door.end, door.start)
  }

  /**
   * The depth of the opening: two cheeks and a soffit.
   *
   * Until now a doorway was a hole in a plane of no thickness — you crossed a
   * sheet of paper, and the one moment in the walk that ought to say "steel"
   * said nothing at all. The cheeks are already in `plan.walls`, so this pass
   * only has to raise them to head height, and what you collide with is by
   * construction what is drawn.
   *
   * The soffit closes the top. It is only drawn where there is a lintel over
   * it — in a room whose ceiling is exactly `DOOR_HEIGHT` the two would be
   * coplanar, and the opening runs the full height of the wall there anyway.
   */
  for (const cheek of jambsOf.get(sealKey(door.a, door.b)) ?? []) {
    builder.quad(
      [cheek.start, cheek.end],
      { bottom: base, top: lintelBottom },
      { colour: lintelColour, shade: bake(light.wall(base, lintelBottom)), sky: sky.wall },
    )
    vertical(cheek.start, base, lintelBottom)
    vertical(cheek.end, base, lintelBottom)
  }

  if (lintelTop > lintelBottom) {
    const soffit = doorSoffit(door)
    const under = bake(light.ceiling)
    for (let i = 1; i + 1 < soffit.length; i++) {
      builder.patch(
        [soffit[0], soffit[i], soffit[i + 1]],
        { y: lintelBottom, up: false, spacing: Infinity },
        { colour: lintelColour, shade: under, sky: sky.ceiling },
      )
    }
    horizontal(door.start, door.end, lintelBottom + OFFSET)
  }
}
