import { createTourOwlFilm } from '../tourOwlFilm'
import type { TierPlan } from '$lib/tour/blueprint'
import { emptiedOn, heldSolidIds, walkedPlan } from '$lib/tour/hatsu'
import { NEAR_PLANE, VIEW_DISTANCE } from '@black-whale/scene-kit/tour/sceneOptics'
import { prepareStairLandings } from '$lib/tour/stairLandingWarmup'
import { SceneInsets } from '$lib/tour/sceneInsets'
import { DeckCache, intactDeck } from '$lib/tour/deckCache'
import { TierView, type BuiltTierView } from '$lib/tour/TierView'
import type { SceneSession } from './session'

export function createDeckViews(
  session: Pick<SceneSession, 'host' | 'view' | 'actors' | 'visitor' | 'spaces'>,
) {
  const { host, view } = session
  type Built = BuiltTierView

  let visible: Built | null = null
  let spiralDeck: Built | null = null

  /**
   * The remote eye: a second camera parked in a room, and the deck it is
   * looking at, which stays in the scene even when the visitor walks off it.
   * Declared here rather than beside `syncEye` because `loadTier` runs
   * before that block and has to know not to take the eye's deck away.
   */

  let eyeDeck: Built | null = null

  /**
   * The two corners over the walk, and the two cameras the table lazily
   * makes for them. See `$lib/tour/sceneInsets`.
   */
  const insets = new SceneInsets(host.THREE)

  /**
   * The decks the far ends of Fugetsu's tunnel are looking at.
   *
   * The same arrangement as the eye's deck and for the same reason: a mouth
   * of the tunnel shows the room at the other end, and that room has to be
   * in the scene to be rendered, however many decks away it is.
   */
  const portalDecks: Built[] = []

  /**
   * Whether a deck is being drawn by something other than the visitor.
   *
   * The visitor's own deck is taken out of the scene the moment they leave
   * it — unless the eye is watching it, or a tunnel is looking through it,
   * in which case it stays.
   */
  const film = createTourOwlFilm<Built>({
    scene: view.scene,
    camera: () => new host.THREE.PerspectiveCamera(64, 1, NEAR_PLANE, VIEW_DISTANCE),
    deck: (id) => buildDeck(id).built,
    active: () => visible,
    retained: (deck) => portalDecks.includes(deck) || deck === eyeDeck,
    owl: () => {
      const bird = session.actors.apparitions[`owl:${host.options.world.owl}`]
      const space = host.options.world.owl
        ? host.options.ship.spaces.get(host.options.world.owl)
        : null
      return bird && space ? { position: bird.root.position, tierId: space.tierId } : null
    },
  })

  const heldElsewhere = (built: Built | null) =>
    Boolean(built) &&
    (built === eyeDeck ||
      built === film.deck ||
      built === spiralDeck ||
      portalDecks.includes(built!))

  /** The plan as Nen leaves it: what is drawn, and what still stops you. */

  /**
   * A deck as Nen currently leaves it. The empty suffix is the deck whole.
   */
  const worldKey = (nextTierId: string) =>
    `${nextTierId}::${emptiedOn(host.options.world, nextTierId, host.options.ship).sort().join(',')}` +
    `::${heldSolidIds(host.options.world).sort().join(',')}::${host.options.world.shut.slice().sort().join(',')}` +
    (host.options.world.shut.length ? JSON.stringify(host.options.world.vestiges ?? {}) : '') +
    (host.options.reveal ? '::reveal' : '')

  const tierView = new TierView(host.THREE, {
    surface: view.material,
    edge: view.edgeMaterial,
    seam: view.seamMaterial,
    pattern: view.patternMaterial,
    fitting: view.fittingMaterial,
    pane: view.paneMaterial,
    skylit: view.skylitMaterial,
    dust: view.dustMaterial,
    lampAir: view.paint.lampAir,
  })

  /**
   * One deck, extruded once and cut into rooms.
   *
   * The three vertex attributes and the edge attribute are made once and
   * handed to every room's geometry: three.js keys its GPU buffers by the
   * `BufferAttribute` object, so sharing them means one upload for the deck
   * however many rooms it has. Each room then differs only in its draw range
   * and in the bounding sphere `buildTierMesh` measured for it.
   */
  const deckOptions = (id: string) => ({
    ship: host.options.ship,
    world: host.options.world,
    tierId: id,
    reveal: host.options.reveal,
    detailMode: host.options.roomDetailMode,
    dustScale: view.quality.dustScale,
  })
  const extrude = (id: string) => tierView.build(deckOptions(id))

  const decks = new DeckCache<Built>(view.quality.tier, (deck) => {
    view.scene.remove(deck.root)
    tierView.dispose(deck)
  })
  function buildDeck(id: string) {
    const key = worldKey(id)
    return { key, built: decks.read(key, () => extrude(id)) }
  }

  const prepareLandings = prepareStairLandings({
    THREE: host.THREE,
    runtime: host.runtime,
    ship: host.options.ship,
    readPlan: (id) => walkedPlan(host.options.ship, host.options.world, id),
    readPosition: () => session.visitor.pointer,
    readDeck: (id) => decks.peek(intactDeck(id)),
    prepareActors: (space) => session.actors.prepareLandingActors(space),
    buildSteps: (id) => tierView.buildSteps(deckOptions(id)),
    canPrepare: (id) => !host.options.reveal && worldKey(id) === intactDeck(id),
    cacheDeck: (id, built) => {
      if (decks.peek(intactDeck(id))) tierView.dispose(built)
      else {
        decks.read(intactDeck(id), () => built)
        session.spaces.shownKey = ''
      }
    },
  })
  return {
    get visible() {
      return visible
    },
    set visible(value) {
      visible = value
    },
    get spiralDeck() {
      return spiralDeck
    },
    set spiralDeck(value) {
      spiralDeck = value
    },
    eyeCamera: null as import('three').PerspectiveCamera | null,
    get eyeDeck() {
      return eyeDeck
    },
    set eyeDeck(value) {
      eyeDeck = value
    },
    eyeKey: '',
    insets,
    portalDecks,
    film,
    heldElsewhere,
    activePlan: null as TierPlan | null,
    activeKey: '',
    worldKey,
    decks,
    buildDeck,
    prepareLandings,
  }
}
