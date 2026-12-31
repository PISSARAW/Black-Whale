import { CabinVents } from '$lib/tour/cabinVent'
import { InspectionBeam } from '$lib/tour/roomInspection'
import { ConcertStageView } from '$lib/tour/ConcertStageView'
import { CrowdView } from '$lib/tour/crowdView'
import { VIEW_DISTANCE } from '@black-whale/scene-kit/tour/sceneOptics'
import { LaplaceRoomReplay } from '$lib/tour/laplaceRoomReplay'
import { createShaftDecks } from '$lib/tour/shaftDecks'
import { buildGangwayView, type GangwayView } from '$lib/tour/gangwayView'
import { TourHourView } from '$lib/tour/hourView'
import { createDeckMaterials } from '$lib/tour/deckMaterials'
import { PortalRenderer } from '$lib/tour/PortalRenderer'
import {
  AURA_LIGHT_INTENSITY,
  NIGHT_LIGHT_INTENSITY,
  TourAtmosphereView,
} from '$lib/tour/TourAtmosphereView'
import { HatsuSceneEffects } from '$lib/tour/HatsuSceneEffects'
import { NenSceneAura } from '$lib/tour/NenSceneAura'
import { finishVisitDeck } from '$lib/tour/visitLighting'
import type { SceneSession } from './session'

export function createSceneView(session: Pick<SceneSession, 'host'>) {
  const { host } = session
  const {
    renderer,
    scene,
    fog,
    camera,
    composer,
    renderTarget,
    quality,
    shafts,
    depthOfField,
    motionBlur,
  } = host.runtime
  const vents = new CabinVents()
  const crowd = new CrowdView(host.THREE, scene, quality.tier)
  const portals = new PortalRenderer(host.THREE, {
    renderer,
    scene,
    viewDistance: VIEW_DISTANCE,
  })
  const hatsuEffects = new HatsuSceneEffects(host.THREE, scene)
  const laplaceRooms = host.options.laplace ? new LaplaceRoomReplay(host.options.laplace) : null
  const nenAura = new NenSceneAura(host.THREE, scene)
  const gangwayView: GangwayView | null = buildGangwayView(host.THREE, host.options.ship)
  if (gangwayView) {
    scene.add(gangwayView.root)
    gangwayView.setExtended(host.bindings.retractableGangwayOpen)
  }
  /**
   * The air, which is a different air in every room.
   *
   * `FogExp2` rather than a near and a far plane: what the reconstruction
   * knows about a room is its size, and a density read off that size says the
   * same thing at every distance instead of drawing a hard band where the
   * linear ramp begins. One setting used to stand for a twelve-square-metre
   * office entrance and a six-thousand-square-metre promenade; now the
   * density comes off the longest chord of the footprint the visitor is
   * standing in, and eases over `SETTLE` when they cross a threshold — see
   * `@black-whale/scene-kit/tour/atmosphere`. Crossing a doorway is felt: the air opens.
   */
  // The field of view is the visitor's to set: 72° is a wide-angle lens, and
  // on a laptop held at arm's length it is a fisheye that makes people ill.
  /**
   * The ship lights itself now, and the visitor is no longer a lamp.
   *
   * Everything that used to carry the image is gone: an ambient, a hemisphere,
   * a raking directional, and an eighteen-unit point light screwed to the
   * visitor's head. That headlamp was the reason five decks looked like one
   * deck — every room was lit by the same source, which was you, so no room was
   * lit by itself. What replaces it is what `mesh.ts` has been baking into the
   * vertices all along: the fittings of each room, its corners and creases, and
   * the two windows.
   *
   * The single `AmbientLight` that remains is not lighting, it is exposure. A
   * Lambert surface shows `albedo × (ambient + Σ lights)`, so one flat white
   * ambient shows the baked colour multiplied by a constant and nothing else —
   * the bake *is* the image, and the two lights below add to it rather than
   * standing in for it. The material stays Lambert rather than becoming Basic
   * for exactly that reason: Basic takes no lights at all, and both of those
   * have to exist.
   *
   * `AMBIENT` is 2,2 because that is what the four lights it replaces averaged
   * over a surface — 0,9 of ambient, about 1 of hemisphere and about 0,35 of the
   * raking directional. It is deliberately not 1: `RoomLight` in `mesh.ts` was
   * built so its mean shade comes out near unity *against those intensities*, so
   * a unity ambient here would not be a purer statement, it would be the whole
   * ship a stop and a half darker than anything was tuned for. What this change
   * takes away is the visitor as a light source, which is what flattened the five
   * decks into one; what it deliberately does not touch is the exposure.
   *
   * Going darker still — the plan's "black is black" — is a second change and a
   * separate argument: it means lowering `LIGHT.fill`, the floor the bake gives
   * every surface before a single fitting is counted, and that is a number to
   * settle by looking at the ship on a real screen rather than by reasoning.
   *
   * What is left dynamic:
   *
   * - the night-light, a few metres of reach on the visitor, and the visitor's
   *   to turn off entirely from the comfort panel. Not a headlamp: it is the
   *   safety net for a stairwell the plans put no lamp over, and at this
   *   intensity it cannot flatten the room it is standing in.
   * - the Nen aura, when a technique is up: see `syncShells`. It becomes the
   *   only coloured light on the ship, so a technique *lights* the deck rather
   *   than drawing an outline on it.
   */
  const atmosphere = new TourAtmosphereView(host.THREE, scene, host.comfort.nightLight)
  const concertView = new ConcertStageView(host.THREE, scene, host.options.ship)
  const { ambient, nightLight, auraLight, gildLight, haloLight, haloBubble } = atmosphere
  const NIGHT_LIGHT = NIGHT_LIGHT_INTENSITY
  /** The clear colour the air is closing to. Written by `hourView`. */
  const baseFog = atmosphere.baseFog
  // Its reach is the visitor's to set, down to nothing: see `nightLight` in
  // `$lib/tour/comfort` for why that is a setting and not a constant.

  /**
   * The aura as a light, not as an outline.
   *
   * Parked at zero intensity and moved with the visitor: the shells already
   * draw the reach of a technique in its own colour, and this makes that colour
   * fall on the steel. It is the only light on the ship that is not white or a
   * filament, which is the point — Nen is the one thing aboard that is not the
   * ship.
   */
  const AURA_LIGHT = AURA_LIGHT_INTENSITY

  /**
   * What the two Guardian Spirit Beasts that give something back leave on
   * the visitor.
   *
   * Both are carried rather than placed, and both are light rather than a
   * shell, because what they do is the one thing the walk had no way of
   * showing: Zhang Lei's coin is aura and nothing else — it is worth what it
   * has accumulated, and a coin in a pocket has to be visible as something —
   * and Tyson's levy is returned as happiness, which the walk spends as
   * brightness. Gold for the coin, warm white for the wog, and both scale
   * with what has actually been taken, so a tenth coin is plainly a tenth
   * coin.
   */
  /**
   * And the bubble itself, which is the half of the levy you can see from
   * inside it: a shell round the visitor, drawn from the inside, so the
   * whole view warms rather than one wall of it. Carried at the camera and
   * scaled with the halo; invisible while there is none.
   */

  /**
   * A lamp per room an eye-wog has lit, which is the other half of it.
   *
   * A room the blueprint put no window in is lit by whatever the
   * reconstruction hangs in its deckhead, and this is one more light in the
   * middle of it. Kept in a record and synced against `world.lit` the way
   * the solids are synced, so a room that has been blown clear of the levy
   * loses its lamp on the same frame.
   */

  /**
   * The eight materials the deck is drawn with.
   *
   * Every argument behind them — why the structure is front-culled, why the
   * two glazed rooms need a material of their own, why a fitting must not be
   * lit — is in `$lib/tour/deckMaterials`, beside the call it belongs to.
   * What is left here is the fact that this closure owns them and disposes
   * of them.
   */
  const paint = createDeckMaterials(host.THREE, quality)
  if (host.walk) finishVisitDeck(paint)
  const beam = new InspectionBeam([paint.surface, paint.skylit])
  const { surface: material, skylit: skylitMaterial, pool: skyPool } = paint
  const {
    edge: edgeMaterial,
    seam: seamMaterial,
    pattern: patternMaterial,
    fitting: fittingMaterial,
  } = paint
  const { pane: paneMaterial, dust: dustMaterial } = paint

  /**
   * The hour, and everything aboard that answers to it.
   *
   * Every write it makes used to be here, spread across a `syncSky`, an
   * `aimShafts` and the tint branch of the frame loop. It is one object now
   * because the hour stopped being a fact about two windows: see the file
   * comment in `$lib/tour/hourView`, and `$lib/tour/regime` for the ship's
   * own night watch, which is what the other 312 spaces read.
   */
  const hourView = new TourHourView({
    THREE: host.THREE,
    camera,
    renderer,
    fog,
    ambient,
    decks: [material, skylitMaterial],
    fittings: fittingMaterial,
    pane: paneMaterial,
    motes: dustMaterial,
    lampAir: paint.lampAir,
    pool: skyPool,
    shafts,
    windows: createShaftDecks(),
    burning: () => hatsuEffects.burning > 0,
  })
  return {
    renderer,
    scene,
    fog,
    camera,
    composer,
    renderTarget,
    quality,
    depthOfField,
    motionBlur,
    vents,
    crowd,
    portals,
    hatsuEffects,
    laplaceRooms,
    nenAura,
    gangwayView,
    atmosphere,
    concertView,
    nightLight,
    auraLight,
    gildLight,
    haloLight,
    haloBubble,
    NIGHT_LIGHT,
    baseFog,
    AURA_LIGHT,
    paint,
    beam,
    material,
    skylitMaterial,
    edgeMaterial,
    seamMaterial,
    patternMaterial,
    fittingMaterial,
    paneMaterial,
    dustMaterial,
    hourView,
  }
}
