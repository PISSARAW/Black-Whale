import { ceilingOf, floorOf } from '$lib/tour/blueprint'
import { centroid, detachedOn, eyeHeightIn, shellsFor, walkedPlan } from '$lib/tour/hatsu'
import { wormMouths } from '$lib/tour/apparitions'
import { buildSolidMesh } from '$lib/tour/mesh'
import { SEALED_EXPOSURE } from '$lib/tour/walkPostEffects'
import { NEAR_PLANE, VIEW_DISTANCE } from '@black-whale/scene-kit/tour/sceneOptics'
import { TourRoomDust } from '$lib/tour/laplaceRoomReplay'
import { setStepsMuffled } from '$lib/audio/steps'
import { visibleSpaces } from '$lib/tour/visibility'
import { refractionAmount } from '@black-whale/scene-kit/tour/auraRefraction'
import { intactDeck } from '$lib/tour/deckCache'
import { type BuiltTierView } from '$lib/tour/TierView'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'

export function createSpaceViews(
  session: Pick<SceneSession, 'host' | 'view' | 'levels' | 'visitor'>,
) {
  const { host, view, levels, visitor } = session
  const shellMaterial = new host.THREE.LineBasicMaterial({
    color: 0xd8b85e,
    transparent: true,
    opacity: 0.85,
    depthTest: false,
  })
  let shells: import('three').LineSegments | null = null
  let shellKey = ''

  function shellPoints(ids: readonly string[]) {
    const points: number[] = []
    for (const id of ids) {
      const space = host.options.ship.spaces.get(id)
      const tier = space
        ? host.options.ship.tiers.find((candidate) => candidate.id === space.tierId)
        : null
      if (!space || !tier) continue
      const floor = floorOf(space, tier) + 0.05
      const top = floorOf(space, tier) + ceilingOf(space, tier) - 0.05
      const corners = space.footprint
      for (let i = 0; i < corners.length; i++) {
        const a = corners[i]
        const b = corners[(i + 1) % corners.length]
        points.push(a[0], floor, a[1], b[0], floor, b[1])
        points.push(a[0], top, a[1], b[0], top, b[1])
        points.push(a[0], floor, a[1], a[0], top, a[1])
      }
    }
    return points
  }
  /**
   * One buffer for every room the aura is holding, wherever it is.
   *
   * Depth testing is off on purpose: a doll four decks down has to keep its
   * outline through four decks of steel, or "no matter where I am" would be
   * a claim the picture contradicts.
   */
  function syncShells() {
    const ids = shellsFor(host.options.world, host.options.ship)
    const key = `${host.options.auraColour ?? ''}|${ids.slice().sort().join(',')}`
    if (key === shellKey) return
    shellKey = key

    if (shells) {
      view.scene.remove(shells)
      shells.geometry.dispose()
      shells = null
    }
    if (host.options.auraColour) shellMaterial.color.set(host.options.auraColour)
    // The same colour, as light rather than as line. Raised only while a
    // technique is up, and dropped the moment it ends, so the deck goes back to
    // being lit by its own fittings.
    if (host.options.auraColour) view.auraLight.color.set(host.options.auraColour)
    view.auraLight.intensity = ids.length ? view.AURA_LIGHT : 0
    if (!ids.length) return

    const points = shellPoints(ids)
    const geometry = new host.THREE.BufferGeometry()
    geometry.setAttribute('position', new host.THREE.BufferAttribute(new Float32Array(points), 3))
    shells = new host.THREE.LineSegments(geometry, shellMaterial)
    shells.renderOrder = 2
    view.scene.add(shells)
  }

  /** Parks the eye, or brings it home. It turns on the spot in `tick`. */
  function syncEye() {
    const space = host.options.world.eye
      ? host.options.ship.spaces.get(host.options.world.eye)
      : null
    const key = space ? `${space.id}|${levels.worldKey(space.tierId)}` : ''
    if (key === levels.eyeKey) return
    levels.eyeKey = key

    if (levels.eyeDeck) {
      // The deck the eye was watching goes back out of the scene unless the
      // visitor is standing on it.
      if (levels.eyeDeck !== levels.visible && !levels.portalDecks.includes(levels.eyeDeck))
        view.scene.remove(levels.eyeDeck.root)
      levels.eyeDeck = null
    }
    if (!space) {
      levels.eyeCamera = null
      return
    }

    const at = centroid(space)
    levels.eyeCamera = new host.THREE.PerspectiveCamera(64, 1, NEAR_PLANE, VIEW_DISTANCE)
    levels.eyeCamera.position.set(at[0], eyeHeightIn(space, host.options.ship), at[1])

    const built = levels.buildDeck(space.tierId).built
    if (built !== levels.visible) view.scene.add(built.root)
    levels.eyeDeck = built
  }

  /**
   * Sight sealed is not a filter over the picture: the lights go out and the
   * fog closes to arm's length, so the ship is still there and you cannot
   * see it, which is what the monkeys take.
   */
  let blinded = false

  function syncSight() {
    // Hearing is sealed one strike after sight, and the deck goes underwater
    // with the theme rather than falling silent: the ship is still making its
    // noises, the visitor has stopped receiving them.
    setStepsMuffled(host.options.world.sealed >= 2)

    const sealed = host.options.world.sealed >= 1
    if (sealed === blinded) return
    blinded = sealed
    // The density itself is eased in the frame loop, so the air closing to
    // arm's length is felt closing rather than cut to.
    //
    // The light is taken at the eye rather than at the source: the ship stays
    // lit — the bake is in the vertices and cannot be switched off, which is
    // the honest way round — and the exposure goes to nothing. What the monkeys
    // take is sight, so what closes is the aperture and the air.
    // Back to the visitor's own aperture rather than to 1: the seal is a
    // thing that happens to the eye, and lifting it hands the eye back as
    // it was set — see `exposure` in `$lib/tour/comfort`.
    view.renderer.toneMappingExposure = sealed
      ? SEALED_EXPOSURE
      : host.comfort.exposure * view.hourView.exposure
    // Restored to what the visitor asked for, which may be nothing at all.
    view.nightLight.intensity = sealed || host.comfort.nightLight <= 0 ? 0 : view.NIGHT_LIGHT
    // The fittings are not lit, so putting the lights out does nothing to
    // them: blinded, the visitor would be left staring at three thousand
    // lamps in a ship they cannot otherwise see. They are hidden instead,
    // which is the same statement — the seal is on the eye, and an eye that
    // takes nothing in takes the lamps in too.
    view.fittingMaterial.visible = !sealed
    // And the glass with them: it is written above white on the same
    // argument, so a sealed eye left staring at two lit windows would be
    // the one thing the seal is supposed to take.
    view.paneMaterial.visible = !sealed
  }

  /**
   * Luini's walls, which the visitor is about to walk through.
   *
   * Phasing was a collision test that stopped being run: from inside the
   * visitor's own head, the ship looked exactly as it always had until they
   * happened to lean on a bulkhead. The steel goes half-transparent instead
   * — the hull is still drawn, still lit, still there, and it has stopped
   * being a boundary, which is the one thing the technique says.
   */
  let phased = false

  function syncPhasing() {
    if (host.options.world.phasing === phased) return
    phased = host.options.world.phasing
    // Both surface materials, because the two rooms with a window in them
    // are steel like the rest of the deck: a hull that goes half
    // transparent everywhere except the observation deck would be saying
    // the bay is a different kind of wall, which it is not.
    for (const steel of [view.material, view.skylitMaterial]) {
      steel.transparent = phased
      steel.opacity = phased ? 0.42 : 1
      steel.depthWrite = !phased
      steel.needsUpdate = true
    }
    view.edgeMaterial.opacity = phased ? 0.7 : 0.32
  }

  /** Rebuilds the deck under the visitor when Nen has changed what is in it. */
  function syncDeck() {
    const key = levels.worldKey(visitor.currentTierId)
    if (key === levels.activeKey) return
    const plan = host.options.ship.plans.get(visitor.currentTierId)
    if (!plan) return

    if (levels.visible && !levels.heldElsewhere(levels.visible))
      view.scene.remove(levels.visible.root)
    levels.visible = null
    const built = levels.buildDeck(visitor.currentTierId).built
    if (!levels.heldElsewhere(built)) view.scene.add(built.root)
    levels.visible = built
    levels.activeKey = key
    levels.activePlan = walkedPlan(host.options.ship, host.options.world, visitor.currentTierId)
  }

  /**
   * Portal culling: which rooms of the decks in the scene are drawn.
   *
   * `$lib/tour/visibility` decides it, off the doorways the reconstruction
   * already derives. All this does is switch the meshes.
   *
   * The remote eye complicates it by exactly one case: it is a second camera
   * rendering the same scene from a room the visitor may be nowhere near, so
   * what it can see has to be switched on too. When it happens to be
   * watching the deck underfoot, the two sets are unioned rather than one
   * overwriting the other.
   */
  let shownKey = ''

  type AddRooms = (deck: BuiltTierView, ids: Set<string>) => void
  type Selection = { deck: BuiltTierView; ids: Set<string> }
  function spiralLanding(standingId: string | null) {
    const farLanding = visitor.casinoSpiral.partner(standingId)
    const farTier = farLanding?.tierId
    const farDeck = !farTier
      ? null
      : levels.worldKey(farTier) === `${farTier}::::::`
        ? (levels.decks.peek(intactDeck(farTier)) ?? null)
        : levels.buildDeck(farTier).built
    showFarDeck(farDeck, farLanding !== null)
    return farLanding
  }
  function showFarDeck(farDeck: BuiltTierView | null, visible: boolean) {
    if (visitor.spiralView) visitor.spiralView.root.visible = visible
    if (levels.spiralDeck !== farDeck) {
      const previous = levels.spiralDeck
      levels.spiralDeck = farDeck
      if (previous && previous !== levels.visible && !levels.heldElsewhere(previous))
        view.scene.remove(previous.root)
      if (farDeck && farDeck !== levels.visible) view.scene.add(farDeck.root)
    }
  }
  function nearbyRooms(standingId: string | null, want: AddRooms) {
    if (levels.visible && levels.activePlan) {
      const onQuay =
        visitor.gangwayWalk !== null || view.gangwayView?.spaceIds.has(standingId ?? '')
      want(
        levels.visible,
        onQuay
          ? new Set()
          : (visitor.authoredVisibleSpaceIds ??
              (visitor.authoredEyeHeight === null
                ? visibleSpaces(levels.activePlan, standingId, view.quality.viewDepth)
                : new Set(levels.activePlan.spaces.map((space) => space.id)))),
      )
    }
  }
  function remoteRooms(
    eyeSpace: ReturnType<typeof host.options.ship.spaces.get> | null,
    farLanding: ReturnType<typeof spiralLanding>,
    want: AddRooms,
  ) {
    if (levels.eyeDeck && eyeSpace) {
      const eyePlan = host.options.ship.plans.get(eyeSpace.tierId)
      if (eyePlan) want(levels.eyeDeck, visibleSpaces(eyePlan, eyeSpace.id, view.quality.viewDepth))
    }
    if (levels.spiralDeck && farLanding) {
      const farPlan = host.options.ship.plans.get(farLanding.tierId)!
      want(levels.spiralDeck, visibleSpaces(farPlan, farLanding.spaceId, view.quality.viewDepth))
    }
  }
  function portalRooms(mouths: ReturnType<typeof wormMouths>, want: AddRooms) {
    // What a mouth of the tunnel looks out on: the far room and whatever
    // can be seen from it, on whichever deck that is.
    for (const mouth of mouths) {
      const mouthPlan = host.options.ship.plans.get(mouth.tierId)
      const deck =
        levels.portalDecks.find((built) =>
          built.rooms.some((room) => room.spaceId === mouth.spaceId),
        ) ?? null
      if (mouthPlan && deck) {
        want(deck, visibleSpaces(mouthPlan, mouth.spaceId, view.quality.viewDepth))
      }
    }
  }
  function showRooms(wanted: Selection[]) {
    for (const { deck, ids } of wanted) {
      for (const room of deck.rooms) {
        const on = ids.has(room.spaceId) && !view.gangwayView?.spaceIds.has(room.spaceId)
        room.mesh.visible = on
        room.edges.visible = on
        room.seams.visible = on
        room.patterns.visible = on
        room.fittings.visible = on
        if (room.panes) room.panes.visible = on
        if (room.motes) room.motes.visible = on
      }
    }
  }
  function applyVisibility(standingId: string | null) {
    const eyeSpace = host.options.world.eye
      ? host.options.ship.spaces.get(host.options.world.eye)
      : null
    const mouths = wormMouths(host.options.ship, host.options.world)
    const key = `${view.quality.viewDepth}::${standingId ?? ''}::${visitor.gangwayWalk !== null}::${levels.activeKey}::${levels.eyeKey}::${mouths
      .map((mouth) => mouth.spaceId)
      .join(',')}`
    if (key === shownKey) return
    shownKey = key
    const farLanding = spiralLanding(standingId)
    // A list rather than a Map: there are at most two decks in the scene,
    // and the render loop owns this outright — nothing in the markup reads
    // it, so it must stay out of Svelte's reactivity rather than drive it.
    const wanted: Selection[] = []
    const want = (deck: BuiltTierView, ids: Set<string>) => {
      const held = wanted.find((entry) => entry.deck === deck)
      if (held) for (const id of ids) held.ids.add(id)
      else wanted.push({ deck, ids: new Set(ids) })
    }

    nearbyRooms(standingId, want)
    remoteRooms(eyeSpace, farLanding, want)
    portalRooms(mouths, want)
    showRooms(wanted)
  }

  /**
   * The solids the aura is holding, drawn one by one.
   *
   * They are out of the baked deck — `planWithout` drops them — so a solid
   * that is pushed, crushed or grown costs its own few dozen triangles and
   * not a re-extrusion of the deck it stands on. A solid Biohazard woke up
   * keeps its geometry and is moved by its object position instead, since
   * it changes place sixty times a second.
   */
  const solids: Record<
    string,
    | {
        key: string
        mesh: import('three').Mesh
        edges: import('three').LineSegments
        /** Where its geometry was baked, so it can be offset from there. */
        at: Vec2
      }
    | undefined
  > = {}

  function dropSolid(id: string) {
    const held = solids[id]
    if (!held) return
    view.scene.remove(held.mesh)
    view.scene.remove(held.edges)
    held.mesh.geometry.dispose()
    held.edges.geometry.dispose()
    delete solids[id]
  }

  function syncSolids() {
    const plan = host.options.ship.plans.get(visitor.currentTierId)
    if (!plan) return
    // A plain record rather than a Set: the render loop owns it and nothing
    // in the markup reads it, so it must stay out of Svelte's reactivity.
    const standing: Record<string, true> = {}

    for (const { structure, room } of detachedOn(host.options.ship, host.options.world, {
      tierId: visitor.currentTierId,
    })) {
      if (
        host.options.world.solids[structure.id]?.alive &&
        ['camera', 'manacle'].includes(structure.kind)
      )
        continue
      standing[structure.id] = true
      const key = JSON.stringify(structure)
      if (solids[structure.id]?.key === key) continue
      dropSolid(structure.id)

      // The rest of the room comes with it so the solid keeps the room's
      // light: in the two rooms with a window, that includes the daylight.
      const built = buildSolidMesh(structure, {
        room,
        tier: plan.tier,
        standing: plan.structures.filter((entry) => entry.spaceId === room.id),
      })
      const geometry = new host.THREE.BufferGeometry()
      geometry.setAttribute('position', new host.THREE.BufferAttribute(built.positions, 3))
      geometry.setAttribute('normal', new host.THREE.BufferAttribute(built.normals, 3))
      geometry.setAttribute('color', new host.THREE.BufferAttribute(built.colors, 3))
      geometry.setAttribute('aSheen', new host.THREE.BufferAttribute(built.sheens, 1))
      const edgeGeometry = new host.THREE.BufferGeometry()
      edgeGeometry.setAttribute('position', new host.THREE.BufferAttribute(built.edges, 3))

      const mesh = new host.THREE.Mesh(geometry, view.material)
      const edges = new host.THREE.LineSegments(edgeGeometry, view.edgeMaterial)
      view.scene.add(mesh)
      view.scene.add(edges)
      solids[structure.id] = { key, mesh, edges, at: structure.at }
    }

    for (const id of Object.keys(solids)) if (!standing[id]) dropSolid(id)
  }

  const roomDust = new TourRoomDust()

  function driftMotes(delta: number, seconds: number) {
    if (host.reducedMotion) return roomDust.reset()
    const recording = host.options.laplace && host.options.laplace.phase !== 'idle'
    roomDust.update({
      cameraAt: view.camera.position,
      delta,
      seconds,
      aura: refractionAmount(host.shownNen),
      decks: recording
        ? new Set([levels.visible, levels.eyeDeck, ...levels.portalDecks])
        : [levels.visible, levels.eyeDeck],
      replay: recording ? view.laplaceRooms : null,
    })
  }
  return {
    shellMaterial,
    get shells() {
      return shells
    },
    set shells(value) {
      shells = value
    },
    syncShells,
    syncEye,
    get blinded() {
      return blinded
    },
    syncSight,
    syncPhasing,
    syncDeck,
    get shownKey() {
      return shownKey
    },
    set shownKey(value) {
      shownKey = value
    },
    applyVisibility,
    solids,
    dropSolid,
    syncSolids,
    roomDust,
    driftMotes,
  }
}
