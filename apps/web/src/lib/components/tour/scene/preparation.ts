import { swingDirections } from '$lib/tour/cineplexView'
import { spaceAt } from '$lib/tour/blueprint'
import { HanzoContactScene } from '$lib/tour/HanzoContactScene'
import { driftTourSolids } from '$lib/tour/tourSolidDrift'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'

export function createPreparation(
  session: Pick<
    SceneSession,
    | 'spaces'
    | 'visitor'
    | 'levels'
    | 'view'
    | 'host'
    | 'actors'
    | 'picking'
    | 'animation'
    | 'chains'
    | 'filaments'
  >,
) {
  const { spaces, visitor, levels, view, host, actors, picking, animation, chains, filaments } =
    session

  function sceneGeometry({ clock, visualClock, delta }: FrameTime) {
    spaces.syncDeck()
    if (visitor.currentTierId === 'interior-cineplex' && levels.visible)
      swingDirections(levels.visible.root, visualClock)
    spaces.syncSolids()
    spaces.syncShells()
    spaces.syncEye()
    spaces.syncSight()
    view.hourView.setDeck(host.options.ship, visitor.currentTierId, host.reducedMotion ? 10 : delta)
    view.hourView.setHour(host.comfort.shipHour, host.options.hour.hours)
    spaces.syncPhasing()
    // The far deck first, so a mouth built this frame already has a room to
    // look at rather than a frame of void.
    actors.syncPortalDecks()
    actors.syncApparitions(clock)
    picking.syncFlash()
    levels.decks.sweep(
      (deck) =>
        deck === levels.visible || levels.heldElsewhere(deck) || levels.prepareLandings.holds(deck),
    )
    driftTourSolids(spaces.solids, {
      ship: host.options.ship,
      world: host.options.world,
      tierId: visitor.currentTierId,
      seconds: visualClock,
      carrier: visitor.pointer,
    })
    spaces.driftMotes(delta, visualClock)
    animation.driftApparitions(visualClock, delta)
  }
  function hanzo({ plan, delta, visualClock }: FrameTime) {
    if (host.options.hanzoContactExercise) {
      actors.hanzoContact ??= new HanzoContactScene({
        THREE: host.THREE,
        scene: view.scene,
        glow: actors.glow,
      })
      actors.hanzoContact.update({
        body: actors.apparitions['hanzo-sleeping-body']?.root,
        bodyRoom: host.options.world.body.projected?.spaceId ?? null,
        tierId: visitor.currentTierId,
        visitorRoom: spaceAt(plan, visitor.pointer)?.id ?? null,
        delta,
        clock: visualClock,
        onTouched: () => host.options.onHanzoContact?.(),
      })
    } else if (actors.hanzoContact) {
      actors.hanzoContact.dispose()
      actors.hanzoContact = null
    }
  }
  function settle(clock: number) {
    if (
      visitor.grimmelSettle > visitor.GRIMMEL_SETTLE_SECONDS - visitor.GRIMMEL_FALL_SECONDS &&
      !host.reducedMotion
    ) {
      const former = host.options.grimmelPossession?.formerBodies.at(-1)
      const t =
        (visitor.GRIMMEL_SETTLE_SECONDS - visitor.grimmelSettle) / visitor.GRIMMEL_FALL_SECONDS
      const fall = t * t * (3 - 2 * t)
      if (former) {
        actors.apparitions[former.id]?.humanAnimate?.(clock, 'idle', {
          afterMotion: ({ figure }) => {
            figure.rotation.z = 1.3 * fall
            figure.position.y += (0.25 - figure.position.y) * fall
          },
        })
      }
    }
  }
  return (frame: FrameTime) => {
    const { clock, delta, visualClock } = frame
    sceneGeometry(frame)
    hanzo(frame)
    settle(clock)
    actors.laplaceApparitions?.sync(actors.apparitions)
    actors.driftLeavingCards(delta)
    view.hatsuEffects.tickFlash({
      delta,
      reducedMotion: host.reducedMotion,
      camera: view.camera,
      tierId: visitor.currentTierId,
      blinded: spaces.blinded,
      fog: view.fog,
      baseFog: view.baseFog,
      renderer: view.renderer,
      gyo: host.effectiveNen.gyo,
    })
    chains.runLash(delta)
    filaments.syncGum(visualClock)
    if (!host.options.laplace)
      view.hatsuEffects.updateRewind({
        clock,
        position: visitor.pointer,
        yaw: visitor.yaw,
        ground: visitor.ground,
        delta,
        reducedMotion: host.reducedMotion,
      })
  }
}
