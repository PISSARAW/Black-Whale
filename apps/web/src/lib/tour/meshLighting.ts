import { EPSILON, iterateEdges, structureFootprint } from './geometry'
import { hex, type Rgb } from './light'
import { type Provenance, type Structure, type Vec2 } from '@black-whale/scene-kit/tour/types'

/**
 * What stands in a room, kept apart from the room itself: bare machinery for
 * the springs, near-black lacquer for the coffins, and the gold of the deck
 * plans for a stage or a dais.
 */
function blend(a: Rgb, b: Rgb, amount: number): Rgb {
  return [
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount,
  ]
}

/**
 * How much of the ship's ambient every surface carries before its own colour.
 *
 * This number used to belong to one provenance. `colourFor` blended `panel`
 * geometry 12 % toward white, `inferred` 55 % toward a cold `0x2b3a4a`, and left
 * `plan` and `map` alone, so the walk could not pass an invention off as canon.
 * It did not do what its docstring said. `blend` interpolates in the renderer's
 * working space, which is linear, and `[1, 1, 1]` there is full white — while
 * the albedos it was mixed into sit around 0,02 linear, because that is what a
 * dark hex is once `hex` has undone the transfer function. Twelve per cent of
 * linear white is `0,023 + 0,12 × 0,977 = 0,140`: not a surface slightly
 * brighter, one **six times** brighter. Baked over the ship, panel floors came
 * out at 0,110 luminance against 0,014 for plan and 0,018 for inferred.
 *
 * So the rooms a panel happens to show were the only ones on board rendered at a
 * level anybody had actually looked at, and the other 73 % of the floor area was
 * the accident — near-black surfaces carrying a bake that had nowhere to land.
 * The fix is not to take the lift away, which would level the ship down to the
 * fault. It is to stop asking it to mean anything: every surface gets it, and
 * `LIFT` is what it always was in practice — the ambient a deck lit by baked
 * point lights needs under a filmic curve, chosen at 0,12 by eye and kept.
 *
 * Where the doctrine goes instead is the reveal — `REVEAL_COLOURS` below, which
 * paints every surface its badge and says the whole thing at full volume the
 * moment a visitor asks for it. A legend you can turn on, rather than a haze
 * over half the ship that reads as a rendering fault.
 */
const LIFT = 0.12

/** Any albedo as the deck carries it: its own colour over the ship's ambient. */
export const lifted = (base: Rgb): Rgb => blend(base, [1, 1, 1], LIFT)

/**
 * The reveal: the ship painted in what it is worth as evidence, and nothing
 * else.
 *
 * Ordinarily a room is coloured by what it is for and by nothing else, which is
 * right — a walk should look like a ship, and a ship does not tint its own decks
 * by how well a manga panel supports them. Turn the reveal on and the categories
 * drop out: every surface takes the colour of its badge, the walls the
 * reconstruction declared blind go red, and the openings it placed by hand go
 * blue. The doctrine stops being a legend in the margin and becomes what you are
 * looking at.
 *
 * Which makes this the *only* place the surfaces carry their provenance, and
 * deliberately so: it is a question a visitor asks rather than a haze they walk
 * through. See the note where `colourFor` used to be.
 */
const REVEAL_COLOURS: Record<Provenance, Rgb> = {
  panel: hex(0xffd700),
  plan: hex(0xfffff0),
  map: hex(0x5f8f6a),
  inferred: hex(0x2b3a4a),
}
/** A wall two rooms share with nothing through it, declared and reasoned. */
export const BLIND_COLOUR = hex(0xef3340)
/** An opening the blueprint places rather than derives from the shared wall. */
export const DECLARED_COLOUR = hex(0x7095d6)

/** Room colours are lit; floors and ceilings need to stay walkable-dark. */
export const revealed = (provenance: Provenance, darken: number): Rgb =>
  blend(REVEAL_COLOURS[provenance], [0, 0, 0], darken)

/**
 * How far apart the baked light is sampled, in metres.
 *
 * A floor drawn as two enormous triangles can only be flat: the light is
 * computed per vertex and there is nowhere between the corners to put a value.
 * Cutting every surface into patches this size gives the bake somewhere to live,
 * and two metres is about the size of the softest thing it has to describe — the
 * pool a ceiling fitting throws on the deck under it.
 *
 * It is not free, and the deck is deliberately not tessellated evenly, because
 * the three surfaces do not carry the same information:
 *
 * - The **floor** is sampled at `PATCH`. It is the surface the visitor looks at
 *   most, the one the fittings pool on, and the one whose corners tell them the
 *   shape of the room.
 * - The **ceiling** is not sampled at all: it takes one value per triangle at the
 *   corners it already has. Its albedo is `0x0b0909`, which is 0,004 linear — a
 *   fitting's pool multiplied into that is a change of a thousandth of nothing,
 *   and forty thousand square metres of lattice over black steel is a fifth of
 *   the ship's triangles spent on something no display can show. What the
 *   ceiling gets instead is the fittings' own lift on the *walls* under them,
 *   which is where it can be seen.
 * - A **wall** is sampled at `PATCH` up its height, where the creases at the deck
 *   and at the ceiling are, and at twice that along its run, where nothing
 *   changes faster than the fitting in front of it.
 *
 * What bounds an edge is the diagonal of a lattice cell rather than its side. The
 * recursion in `subdivideTriangle` splits until *every* edge fits, and asking a
 * right triangle's hypotenuse to fit inside the bound on its legs costs two
 * further levels and three times the triangles for no more light.
 */
export const PATCH = 2

/** The diagonal of one cell of the lattice, which is what bounds an edge. */
export const PATCH_EDGE = PATCH * 1.45

/** The ceiling and the length of a wall are sampled half as finely. */
export const COARSE = 2

/**
 * How the baked light is put together.
 *
 * All of it multiplies the albedo the surface already carries, so the deck keeps
 * the colours its categories give it and only gains the variation they cannot
 * express. The mean shade over a room comes out near 1,
 * which is deliberate: the ambient, hemisphere and headlamp intensities in
 * `TourScene` were tuned against unshaded albedos, and a bake that averaged 0,6
 * would quietly darken the whole ship by half a stop.
 */
export const LIGHT = {
  /** What every surface gets before a single fitting is counted. */
  fill: 0.72,
  /** How much of a fitting's pool reaches the floor, the ceiling, a wall. */
  floor: 0.85,
  ceiling: 0.55,
  wall: 0.7,
  /**
   * How far from a wall a floor is fully open, and how dark the crease is.
   *
   * A ceiling on `openReach` and not a constant, because 2,4 m was picked in a
   * hall and then charged to every room on the ship. A corridor four metres
   * across is never more than two from a wall, so its *entire* floor took the
   * corner discount where a hall takes it only at the edges — the darkness of a
   * corner became the darkness of being in a corridor at all, which is not what
   * ambient occlusion is for and not true of a lit passage. `RoomLight` narrows
   * it to what the room itself can offer; see `openness`.
   */
  openReach: 2.4,
  /** Below this a room is a slot, not a corridor, and keeps the full crease. */
  minOpenReach: 0.6,
  openFloor: 0.42,
  /** The band at the foot and head of a wall where it meets another surface. */
  crease: 1.1,
  creaseFloor: 0.5,
} as const

/**
 * There is no entry here for provenance, and that is the end of a long argument.
 *
 * This table carried `inferredLamps: 0.22` once, docking an invented room's
 * lamps to a fifth. It broke the class system — Tier 1's circulation is mostly
 * inferred, so the King's own corridor baked three times darker than a cabin in
 * the hold — and it went, on the ground that a lamp is always a derivation and
 * `columnPositions` had settled that question already. What replaced it was
 * `inferredFill: 0.86`, a thinner ambient wash for the same rooms, kept because
 * it was small enough to be a mark rather than a punishment.
 *
 * It is gone too, with the albedo tint it stood beside — see the note where
 * `colourFor` used to be. The two of them were the last places where where a
 * room came from changed what it looks like to stand in it, and they covered
 * more of this ship than they marked: 95 097 m² of it is inferred, more floor
 * than any other provenance, so what read as doctrine read in practice as half
 * the deck being underlit. The evidence a surface rests on is a real thing to
 * say and the walk still says it — in the reveal, in `exhibit.ts`'s badge, in
 * the panel a visitor opens on a room. None of those is the light.
 */

/**
 * How wide a fitting is drawn, in metres.
 *
 * Nothing in the blueprint gives a size, so this is the smallest that still
 * reads: at the 140 m of the Tier 4 starboard corridor a 70 cm fitting is about
 * five pixels, which is a dot — and a receding row of dots is exactly the point.
 * A row of lamps running away from you is what makes the length of this ship
 * countable, in a way no measurement in the caption does.
 */
export const FITTING_SIZE = 0.7

/**
 * What a window burns at: the sky of the Dark Continent, and it is cold.
 *
 * Every other source on the ship is a filament — `LAMP_PEAK` is taken above
 * white for the same reason this is: nothing on a display is brighter than white,
 * so what makes a surface read as a *source* rather than as a pale square is that
 * it saturates before its surroundings do, and the filmic curve in `TourScene`
 * rolls it off rather than clipping it. Every lamp on board is warm because a lamp
 * of the period is warm, and the whole interior is lit by nothing else.
 * The two windows are the exception, so they are the exception here too: the same
 * trick of sitting above white, in the opposite direction on the spectrum. Walk
 * into one of those two rooms and the light is a different colour from the light
 * everywhere else on board, which is the entire point of drawing them at all.
 *
 * Lower than a fitting, and by a good margin. A window is not a lamp — it is a
 * grey daylight the ship is carrying towards a continent nobody comes back from —
 * and 36 m of pane at a fitting's intensity would be the brightest thing in the
 * reconstruction by two orders of area.
 */
export const WINDOW_GLOW: Rgb = [0.62, 0.86, 1.28]

/**
 * What the bottom of a window burns at, because the bottom of it is the sea.
 *
 * The Black Whale sails. The panel of the observation deck draws the bay full of
 * cloud with the water under it and the container city of the lower tiers between
 * the two, and a pane painted one flat value from sill to head says the ship is
 * flying through an even sky — which is the one thing the panel does not show.
 *
 * Derived from `WINDOW_GLOW` rather than picked, because that is the honest
 * relation: what is below the horizon is the same sky, reflected off a surface
 * that swallows most of it. So the hue is the sky's and only the value falls, and
 * it falls below white — the water is bright against the steel of the room and it
 * does not burn the way the cloud above it does.
 *
 * The fraction is exported because it is the relation rather than the value: the
 * pane is baked with the two bands *relative* to each other — see `pane` — and
 * `$lib/tour/sky` applies the same 45 % at every hour of the day, because a
 * relation that is honest at noon does not become false at dusk.
 */
export const SEA_FRACTION = 0.45

export const SEA_GLOW: Rgb = [
  WINDOW_GLOW[0] * SEA_FRACTION,
  WINDOW_GLOW[1] * SEA_FRACTION,
  WINDOW_GLOW[2] * SEA_FRACTION,
]

/**
 * Where the horizon crosses the glass: the visitor's own eye, and no higher.
 *
 * The horizon is at infinity, so it meets a pane at the height of the eye looking
 * through it and at no other height — a metre from the glass or thirty, standing
 * on Tier 3 or in the King's living room sixty-five metres above it, the water
 * ends on the level of your eyes. The Earth's curve would put it a quarter of a
 * degree lower from this high up, which is nine millimetres on a pane two metres
 * away, and the pane is not drawn to nine millimetres.
 *
 * So this is `EYE_HEIGHT` in `TourScene`, and it is a constant here for the
 * reason the pane is static geometry: the mesh is baked once, and a visitor who
 * takes a shorter body — see `eyesOf` — moves their eye without moving the sea.
 * That error is centimetres on a band that is 0,7 m of a 6 m opening, and the
 * alternative is rebuilding the deck every time someone changes bodies.
 */
export const HORIZON = 1.7

/**
 * How far a window throws, and how finely its pane is sampled as a source.
 *
 * A fitting is a point and reaches `LIGHT.reach`; a window is a surface up to
 * 36 m long, and a point source at its middle would light the centre of the
 * observation deck and leave both ends of the same glass dark. So the pane is cut
 * into sources every `WINDOW_SAMPLE` metres and each one throws its own pool —
 * which is what a surface light is, done in the only place this bake can afford
 * it: two rooms out of 314.
 *
 * The reach is twice a fitting's because the opening is: 6 m of glass over the
 * observation deck is not a lamp on a ceiling grid, and daylight that stopped 9 m
 * in would read as a lamp hung against the glass.
 */
export const WINDOW_REACH = 18
export const WINDOW_SAMPLE = 2.5

/**
 * What one sample of pane is worth against one fitting.
 *
 * A run of samples sums, so the weight is per sample and not per window: at this
 * value a floor two metres inside the great window takes about what two fittings
 * would give it, and the far end of the observation deck takes nothing. The sky
 * is dim, there is a great deal of it, and it falls off — all three are true of
 * the thing being modelled.
 */
export const WINDOW_WEIGHT = 0.4

export const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value)

/**
 * A window's pane, cut into the point sources the bake reads.
 *
 * The long faces of the solid are the glass — a window is a thin rectangle laid
 * along the wall it is in — so the sources run along the longer axis of the
 * footprint, at the middle of the opening's height. Its own function rather than
 * a loop inside `RoomLight`, because the mesh has to draw the pane in exactly the
 * places the light comes from, which is the same bargain `fittingHeight` settles
 * for the ceiling fittings.
 */
export function windowSources(structure: Structure, floorY: number): [number, number, number][] {
  const outline = structureFootprint(structure)
  let longest: [Vec2, Vec2] | null = null
  let span = 0
  for (const [a, b] of iterateEdges(outline)) {
    const run = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (run > span) {
      span = run
      longest = [a, b]
    }
  }
  if (!longest || span < EPSILON) return []

  const [a, b] = longest
  const y = floorY + structure.base + structure.height / 2
  const steps = Math.max(1, Math.round(span / WINDOW_SAMPLE))
  const sources: [number, number, number][] = []
  // Sampled at the middle of each step rather than at its ends, so a 9 m pane
  // gives four sources spread over it and not five with two on the corners.
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps
    sources.push([a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t])
  }
  return sources
}
