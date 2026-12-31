import { createPhotoStudio } from '$lib/tour/photoStudio'
import { untrack } from 'svelte'
import { spaceAt } from '$lib/tour/blueprint'
import { type Comfort } from '$lib/tour/comfort'
import { type JumpArrival } from '$lib/tour/StairNavigator'
import { EYE_HEIGHT } from '@black-whale/scene-kit/tour/sceneOptics'
import { releaseSteps } from '$lib/audio/steps'
import { animateVisibleScene, type SceneResize } from '$lib/tour/TourRenderer'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'

export function connectScene(
  session: Pick<
    SceneSession,
    | 'host'
    | 'view'
    | 'frameLoop'
    | 'time'
    | 'levels'
    | 'visitor'
    | 'actors'
    | 'shortcuts'
    | 'controls'
    | 'spaces'
    | 'filaments'
    | 'archery'
  >,
) {
  const {
    host,
    view,
    levels,
    visitor,
    spaces,
    actors,
    filaments,
    archery,
    shortcuts,
    controls,
    time,
    frameLoop,
  } = session
  let stopAnimating: (() => void) | undefined
  let stopListening: (() => void) | undefined
  let resize: SceneResize | undefined

  function activate() {
    resize = controls.observeSize()
    stopAnimating = animateVisibleScene({
      container: host.container,
      renderer: view.renderer,
      frame: frameLoop.tick,
      onResume: () => {
        // Do not charge the walk for time spent reading below the canvas.
        time.previous = performance.now()
      },
    })
    // A photo must not depend on IntersectionObserver scheduling another
    // animation frame. Render one current frame explicitly, then use the
    // browser's asynchronous encoder. This also works while the walk is
    // paused or the tab has just regained focus.
    host.bindings.studio = createPhotoStudio(host.THREE, host.runtime, {
      walls: () => levels.visible?.rooms.filter((r) => r.mesh.visible).map((r) => r.mesh) ?? [],
      pause: (active) => {
        visitor.photographing = active
        for (const key of Object.keys(visitor.pressed)) visitor.pressed[key] = false
        time.previous = performance.now()
      },
    })
    host.bindings.takeScreenshot = async () => {
      if (host.disposed || !host.canvas) return null
      view.composer.render()
      return new Promise<Blob | null>((resolve) => host.canvas!.toBlob(resolve, 'image/png'))
    }

    stopListening = controls.listen()
  }

  function disposeProps() {
    actors.grimmelView?.dispose()
    actors.skillHunterView?.dispose()
    actors.convertHandsMirror?.dispose()
    actors.convertGesture?.dispose()
    actors.galleryGesture?.dispose()
    actors.heldProp?.dispose()
    actors.ghostwriterView?.dispose()
    actors.chainArms?.dispose()
    actors.chainAura?.dispose()
  }
  function disposeHands() {
    actors.chainHand.removeFromParent()
    actors.chainCoil?.removeFromParent()
    actors.chainCoil?.geometry.dispose()
    actors.chainCoil?.dispose()
    actors.blackVoiceView?.dispose()
    actors.hanzoContact?.dispose()
  }
  function releaseDecks() {
    levels.decks.dispose()
    levels.visible = null
    levels.eyeDeck = null
    levels.eyeCamera = null
    levels.insets.clear()
    for (const id of Object.keys(spaces.solids)) spaces.dropSolid(id)
    actors.apparitionView.dispose()
    while (actors.leaving.length) actors.dropLeavingCard(actors.leaving.length - 1)
  }
  function disposeTextures() {
    for (const material of Object.values(actors.glowMaterials)) material?.dispose()
    for (const material of Object.values(actors.glassMaterials)) material?.dispose()
    for (const material of Object.values(actors.faceMaterials)) material?.dispose()
    for (const texture of Object.values(actors.faceTextures)) texture?.dispose()
  }
  function releaseEffects() {
    levels.portalDecks.length = 0
    filaments.threadGeometry.dispose()
    filaments.threadMaterial.dispose()
    filaments.gumGeometry.dispose()
    filaments.gumMaterial.dispose()
    view.portals.dispose()
    view.concertView.dispose()
    view.atmosphere.dispose()
    if (host.options.laplace) {
      host.options.laplace.ready = false
      host.options.laplace.dispose()
    }
    actors.laplaceFigures?.dispose()
    actors.ambush?.dispose()
    view.hatsuEffects.dispose()
    view.nenAura.dispose(view.scene)
    view.gangwayView?.dispose()
    visitor.spiralView?.dispose()
  }
  function releaseMaterials() {
    spaces.shells?.geometry.dispose()
    spaces.shells = null
    spaces.shellMaterial.dispose()
    view.edgeMaterial.dispose()
    view.seamMaterial.dispose()
    view.patternMaterial.dispose()
    view.material.dispose()
    view.skylitMaterial.dispose()
    view.paneMaterial.dispose()
    view.paint.lampAir?.dispose()
  }
  const cleanup = () => {
    host.hud.ready = false
    stopAnimating?.()
    resize?.dispose()
    stopListening?.()
    host.bindings.studio?.close()
    host.bindings.studio = null
    host.bindings.takeScreenshot = null
    host.bindings.fireGrimmel = null
    disposeProps()
    disposeHands()
    if (shortcuts.hatsuHoldTimer !== null) window.clearTimeout(shortcuts.hatsuHoldTimer)
    host.passage.reset()
    view.crowd.dispose()
    levels.prepareLandings.dispose()
    releaseDecks()
    disposeTextures()
    releaseEffects()
    // The walk is over: no more footsteps, and the audio graph goes with it.
    releaseSteps()
    releaseMaterials()
  }

  function bindActions() {
    // The page asks for a jump by setting `jumpTo`; honour it and clear it so
    // asking twice for the same space works.
    host.hud.jump = (spaceId: string, arrival?: JumpArrival) => {
      time.velocity = [0, 0]
      host.passage.reset()
      time.walkingCamera.reset()
      time.cameraFov.update({ base: host.comfort.fov, sprint: 0, enabled: false, delta: 0 })
      if (host.walk)
        host.walk.go(
          () => visitor.goTo(spaceId, arrival),
          host.reducedMotion || untrack(() => host.bindings.currentSpace)?.id === spaceId,
        )
      else visitor.goTo(spaceId, arrival)
    }
    // Sitting down is a jump with a direction. `goTo` puts the visitor where
    // a room's door would leave them, facing the middle of it; a chair says
    // both, so neither is derived here.
    host.hud.sitDown = (at: Vec2, facing: number) => {
      const plan = host.options.ship.plans.get(visitor.currentTierId)
      if (!plan) return
      visitor.pointer = at
      const space = spaceAt(plan, at)
      visitor.ground = visitor.surfaces.reset(plan, visitor.pointer)
      visitor.yaw = facing
      visitor.pitch = 0
      view.camera.position.set(
        at[0],
        visitor.ground + (host.options.seated?.eye ?? EYE_HEIGHT),
        at[1],
      )
      spaces.applyVisibility(space?.id ?? null)
      visitor.report()
    }
    // The camera and the lights are in this closure, so anything the panel
    // changes has to be handed in rather than read out.
    host.hud.relens = (settings: Comfort) => {
      view.camera.fov = settings.fov
      view.camera.updateProjectionMatrix()
      // The reach the visitor asked for, unless sight is sealed — in which case
      // it stays out, and comes back at what they asked for when it is restored.
      view.nightLight.distance = settings.nightLight
      view.nightLight.intensity = spaces.blinded || settings.nightLight <= 0 ? 0 : view.NIGHT_LIGHT
    }
    // What E and F do, handed to the buttons a touchscreen gets instead.
    host.hud.take = controls.takeLink
    host.hud.toggle = controls.toggleGangway
    host.hud.castNow = shortcuts.cast
    host.hud.hatsuNow = shortcuts.useHatsu
    host.bindings.fireGrimmel = archery.shootGrimmel
  }

  try {
    activate()
    bindActions()
    host.hud.ready = true
    return cleanup
  } catch (error) {
    cleanup()
    throw error
  }
}
