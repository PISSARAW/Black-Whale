import { untrack } from 'svelte'
import { floorOf } from '$lib/tour/blueprint'
import { apparitionsOn } from '$lib/tour/apparitions'
import { wormMouths } from '$lib/tour/wormTunnel'
import { GrimmelView } from '$lib/tour/GrimmelView'
import { HanzoContactScene } from '$lib/tour/HanzoContactScene'
import { shownState } from '$lib/tour/apparitionShown'
import * as humanCarry from '$lib/tour/humanSceneCarry'
import { liveShuTraces } from '$lib/tour/shuTrace'
import { LaplaceFigures } from '$lib/tour/laplaceFigures'
import { AMBUSH_ROOM, LaplaceAmbush } from '$lib/tour/laplaceAmbush'
import { LaplaceApparitions } from '$lib/tour/laplaceApparitions'
import { SkillHunterView } from '$lib/tour/SkillHunterView'
import { ConvertHandsMirror } from '$lib/tour/ConvertHandsMirror'
import { ConvertHandsGesture } from '$lib/tour/ConvertHandsGesture'
import { GalleryFakeGesture } from '$lib/tour/GalleryFakeGesture'
import { LovelyGhostwriterView } from '$lib/tour/LovelyGhostwriterView'
import { ChainAuraView } from '$lib/tour/ChainAuraView'
import { ChrolloViewArms } from '$lib/tour/ChrolloViewArms'
import { SkillHunterPropView } from '$lib/tour/SkillHunterPropView'
import { BlackVoiceView } from '$lib/tour/BlackVoiceView'
import { apparitionKey, landingActorSteps } from '$lib/tour/landingActorWarmup'
import { ApparitionView } from '$lib/tour/ApparitionView'
import type { Space } from '@black-whale/scene-kit/tour/types'
import { apparitionMaterials } from '../apparitionMaterials'
import { apparitionBuilder, type Shown } from '../apparitionBuilder'
import type { SceneSession } from './session'

export function createApparitions(
  session: Pick<SceneSession, 'view' | 'host' | 'visitor' | 'levels' | 'spaces'>,
) {
  const { host, view, levels, visitor, spaces } = session
  const apparitionView = new ApparitionView<Shown>(view.scene, view.portals)
  const apparitions = apparitionView.items
  const laplaceApparitions = host.options.laplace && new LaplaceApparitions(host.options.laplace)

  const materials = apparitionMaterials(host.THREE, view.renderer, view.quality.auraDistortion)
  const { glow, glowMaterials, glassMaterials, faceMaterials, faceTextures } = materials

  const laplaceFigures = host.options.laplace
    ? new LaplaceFigures({ THREE: host.THREE, scene: view.scene, ship: host.options.ship, glow })
    : null
  const ambushRoom = host.options.laplaceAmbush
    ? host.options.ship.spaces.get(AMBUSH_ROOM)
    : undefined
  const ambush = ambushRoom
    ? new LaplaceAmbush({
        THREE: host.THREE,
        scene: view.scene,
        glow,
        floor: floorOf(ambushRoom, host.options.ship.plans.get(ambushRoom.tierId)!.tier),
      })
    : undefined

  /**
   * The pane a mouth of the tunnel is filled with.
   *
   * Not a texture mapped onto a disc: the far end is rendered from where
   * the visitor's own head would be if it were standing at the other mouth,
   * so what fills the ring has to be sampled where it lands on the screen
   * rather than where it lands on the geometry. That is the whole of the
   * shader — clip space in, screen space out — and it is what makes the
   * ring read as a hole in the room instead of a picture hung in it.
   */

  /**
   * How many links the Dowsing Chain is drawn with.
   *
   * Enough that the run from the hand to the ball reads as chain at a
   * glance, and few enough that it is still a handful of rings when the
   * lash puts it across eight metres of promenade.
   */

  /** How long one lash takes: out fast, back slower, and it is over. */
  const chainHand = new host.THREE.Group()
  const chainAnchor = new host.THREE.Vector3()

  const linkPose = new host.THREE.Object3D()
  const chainTipRight = new host.THREE.Vector3()
  const chainTipNormal = new host.THREE.Vector3()
  const chainTipBasis = new host.THREE.Matrix4()
  view.scene.add(chainHand)
  const LASH_OUT = 0.23
  const LASH_BACK = 0.45

  const buildApparition = apparitionBuilder(host.THREE, materials, {
    visitor: Boolean(host.walk),
    get ship() {
      return host.options.ship
    },
    portals: view.portals,
    get sight() {
      return host.sight
    },
  })

  function prepareLandingActors(space: Space) {
    return landingActorSteps({
      actors: host.options.landingActors?.(space.tierId, space.id) ?? [],
      prepare: (seen) =>
        apparitionView.prepare(seen.id, apparitionKey(seen, host.sight), () =>
          buildApparition(seen),
        ),
    })
  }

  /** Puts what the world says is standing into the scene, and takes out the rest. */
  function syncApparitions(seconds: number) {
    const wanted = [
      ...apparitionsOn(host.options.ship, host.options.world, {
        visitor: {
          at: visitor.pointer,
          tierId: visitor.currentTierId,
          spaceId: untrack(() => host.bindings.currentSpace)?.id ?? null,
        },
        seconds,
      }),
      ...(host.options.drive?.stage
        ? host.options.extras.filter((seen) => seen.human?.firstPerson)
        : host.options.extras),
      ...liveShuTraces(host.shuTraces).map((trace) => trace.apparition),
    ].filter(
      (seen) =>
        (!seen.hidden || host.effectiveNen.gyo) &&
        !(host.options.laplace?.phase === 'replay' && seen.kind === 'tserriednich-second'),
    )
    apparitionView.sync(wanted, {
      idOf: (seen) => seen.id,
      keyOf: (seen) => apparitionKey(seen, host.sight),
      build: buildApparition,
      preserve: humanCarry.preserve,
      restore: humanCarry.restore,
      update: (held, seen) => {
        Object.assign(held, shownState(seen, seconds))
        held.root.userData.heading = seen.heading
        if (!held.positioned) {
          held.root.position.set(held.at[0], held.y, held.at[1])
          held.root.rotation.y = held.humanHeading ?? held.facing ?? held.root.rotation.y
          held.positioned = true
        }
      },
      leaving: (held) => held.kind === 'game-card',
      sweep: sweepCard,
    })
  }
  // ── Cards leaving the table ──────────────────
  //
  // Everything else in this scene appears and disappears, because a
  // technique that has ended has left the room. A card has not: somebody
  // took it. The Manipulation is the whole reason this exists — the canon
  // sanction of Morena's game is three cards leaving the guest's hand at
  // once, which is the most violent thing that happens at that table, and
  // it used to happen between two frames with nothing to see.
  //
  // The rule the drift keeps — a card does not move — is kept here too. A
  // card that is *going* is not a card lying on the table, and it is gone
  // in under half a second.

  /** How long a card takes to leave, in seconds. */
  const CARD_EXIT = 0.45
  /** How far it goes before it is let go of, in metres. */
  const CARD_REACH = 0.55

  const leaving: {
    root: import('three').Group
    from: import('three').Vector3
    to: import('three').Vector3
    through: number
    /** Cloned per card: the glow materials are shared by colour, and a card
     *  fading out would otherwise take every card of its colour with it. */
    fades: { material: import('three').MeshBasicMaterial; from: number }[]
  }[] = []

  /**
   * Hand a card to whoever took it.
   *
   * Away from the visitor, because the person on the other side of this
   * table is the only one who takes anything off it — that is true of the
   * card she draws each round and true of the three the Manipulation
   * removes, and it needs no name to be true.
   */
  function sweepCard(held: Shown) {
    const from = held.root.position.clone()
    const away = new host.THREE.Vector3(
      from.x - view.camera.position.x,
      0,
      from.z - view.camera.position.z,
    )
    if (away.lengthSq() < 1e-6) away.set(0, 0, -1)
    away.normalize().multiplyScalar(CARD_REACH)

    const fades: { material: import('three').MeshBasicMaterial; from: number }[] = []
    held.root.traverse((part) => {
      const mesh = part as import('three').Mesh
      if (!mesh.material) return
      const own = (mesh.material as import('three').MeshBasicMaterial).clone()
      mesh.material = own
      fades.push({ material: own, from: own.opacity })
    })

    leaving.push({
      root: held.root,
      from,
      to: new host.THREE.Vector3(from.x + away.x, from.y + 0.07, from.z + away.z),
      through: 0,
      fades,
    })
  }

  function driftLeavingCards(delta: number) {
    for (let i = leaving.length - 1; i >= 0; i--) {
      const card = leaving[i]
      card.through += delta / CARD_EXIT
      if (card.through >= 1) {
        dropLeavingCard(i)
        continue
      }
      // Out fast and slowing: a card is pulled, and the hand that pulled it
      // stops. Linear would be a card on a conveyor.
      const eased = 1 - (1 - card.through) * (1 - card.through)
      card.root.position.lerpVectors(card.from, card.to, eased)
      for (const fade of card.fades) fade.material.opacity = fade.from * (1 - card.through)
    }
  }

  function dropLeavingCard(index: number) {
    const card = leaving[index]
    view.scene.remove(card.root)
    card.root.traverse((part) => {
      const mesh = part as import('three').Mesh
      if (mesh.geometry) mesh.geometry.dispose()
    })
    for (const fade of card.fades) fade.material.dispose()
    leaving.splice(index, 1)
  }

  /**
   * The decks the far ends of the tunnel are on, kept in the scene.
   *
   * A mouth showing a room five decks down is showing a deck that is not
   * otherwise built, so it is built here and held for as long as the tunnel
   * stands. The visitor's own deck is never added twice.
   */
  let portalDeckKey = ''

  function syncPortalDecks() {
    const mouths = wormMouths(host.options.ship, host.options.world)
    const key = mouths.map((mouth) => `${mouth.spaceId}:${levels.worldKey(mouth.tierId)}`).join('|')
    if (key === portalDeckKey) return
    portalDeckKey = key

    for (const built of levels.portalDecks) {
      if (built !== levels.visible && built !== levels.eyeDeck) view.scene.remove(built.root)
    }
    levels.portalDecks.length = 0
    for (const mouth of mouths) {
      const built = levels.buildDeck(mouth.tierId).built
      if (levels.portalDecks.includes(built)) continue
      levels.portalDecks.push(built)
      view.scene.add(built.root)
    }
    // A deck that has just come into the scene has every room switched off
    // from the last time it was culled; the next pass decides again.
    spaces.shownKey = ''
  }

  /**
   * The two mouths, rendered into each other.
   *
   * The camera is put where the visitor's head would be if it were standing
   * at the *other* end, looking the same way: what you see through a door in
   * this room is what you would see standing in that one. The panes are
   * hidden while it runs, because a mirror drawn into a mirror is either an
   * infinite regress or a black disc, and neither is a door.
   */
  function renderPortals() {
    view.portals.render(
      Object.entries(apparitions).flatMap(([id, held]) =>
        held?.kind === 'portal' && held.pair && held.pane
          ? [{ id, pair: held.pair, pane: held.pane }]
          : [],
      ),
      view.camera,
    )
  }
  return {
    apparitionView,
    apparitions,
    laplaceApparitions,
    glow,
    glowMaterials,
    glassMaterials,
    faceMaterials,
    faceTextures,
    grimmelView: null as GrimmelView | null,
    skillHunterView: null as SkillHunterView | null,
    convertHandsMirror: null as ConvertHandsMirror | null,
    convertGesture: null as ConvertHandsGesture | null,
    galleryGesture: null as GalleryFakeGesture | null,
    gallerySequence: -1,
    galleryStart: 0,
    galleryResolved: false,
    galleryCopied: false,
    heldProp: null as SkillHunterPropView | null,
    propSequence: -1,
    propStarted: 0,
    ghostwriterView: null as LovelyGhostwriterView | null,
    ghostwriterSequence: -1,
    ghostwriterStarted: 0,
    gestureSequence: -1,
    gestureStart: 0,
    gestureTarget: '',
    gestureResolved: false,
    gestureTouched: false,
    blackVoiceView: null as BlackVoiceView | null,
    blackVoiceIdentity: null as string | null,
    hanzoContact: null as HanzoContactScene | null,
    laplaceFigures,
    ambush,
    chainHand,
    chainAnchor,
    chainArms: null as ChrolloViewArms | null,
    chainCoil: null as import('three').InstancedMesh | null,
    chainTargetSequence: -1,
    chainSelfVow: false,
    chainPending: null as number | null,
    chainAura: null as ChainAuraView | null,
    chainBands: [] as import('three').Mesh[],
    linkPose,
    chainTipRight,
    chainTipNormal,
    chainTipBasis,
    LASH_OUT,
    LASH_BACK,
    prepareLandingActors,
    syncApparitions,
    leaving,
    driftLeavingCards,
    dropLeavingCard,
    syncPortalDecks,
    renderPortals,
  }
}
