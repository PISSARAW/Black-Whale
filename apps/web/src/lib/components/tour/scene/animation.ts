import { HUMAN_LOD_DISTANCE } from '@black-whale/scene-kit/tour/humanFigure'
import { setHumanExtremityLod } from '$lib/tour/humanExtremityLod'
import * as humanCarry from '$lib/tour/humanSceneCarry'
import { turnGuardian } from '$lib/tour/nenField'
import type { SceneSession } from './session'
import type { ActorFrame, MotionTable } from './actorFrame'
import { createObjectMotion } from './objectMotion'
import { createCreatureMotion } from './creatureMotion'

export function createActorMotion(
  session: Pick<
    SceneSession,
    'visitor' | 'view' | 'chains' | 'actors' | 'host' | 'controls' | 'levels'
  >,
) {
  const { host, view, levels, actors, visitor } = session

  const motions: MotionTable = { ...createObjectMotion(session), ...createCreatureMotion(session) }
  const HUMAN_VIEW = new host.THREE.Frustum()
  const HUMAN_VIEW_PROJECTION = new host.THREE.Matrix4()
  const HUMAN_VIEW_BOX = new host.THREE.Box3()
  function ambient() {
    return (
      host.options.freeCrowd &&
      !host.reducedMotion &&
      !host.options.reveal &&
      !view.concertView.active &&
      !levels.film.showing
    )
  }
  function human({ held, seconds, delta }: ActorFrame) {
    if (!held.humanLod) return
    const distance = view.camera.position.distanceTo(held.root.position)
    const near = distance <= HUMAN_LOD_DISTANCE
    setHumanExtremityLod(held.humanLod.near, distance)
    held.humanLod.near.visible = near
    held.humanLod.far.visible = !near
    const locomotion = humanCarry.step(held, view.camera, {
      seconds,
      delta,
      scene: {
        room: host.bindings.currentSpace?.id,
        plan: levels.activePlan,
        extras: host.options.collisionWalls,
      },
      ambient: ambient(),
    })
    held.root.updateMatrixWorld(true)
    // Both LODs are groups, so test the box instead of a geometry sphere.
    HUMAN_VIEW_BOX.setFromObject(near ? held.humanLod.near : held.humanLod.far)
    const visible = HUMAN_VIEW.intersectsBox(HUMAN_VIEW_BOX)
    if (!visible) return
    if (near && locomotion) held.humanAnimate?.(seconds, locomotion.pose, locomotion.layer)
  }
  function posedGuardian({ held, phase, delta }: ActorFrame) {
    held.root.position.set(held.at[0], held.y, held.at[1])
    held.root.rotation.y = turnGuardian(
      held.root.rotation.y,
      held.root.userData.heading ?? 0,
      host.reducedMotion ? 10 : delta,
    )
    const wings = held.root.getObjectByName('wings')
    if (wings)
      wings.children.forEach((wing, i) => {
        wing.rotation.z = Math.sin(phase * 3 + i) * 0.12
      })
  }
  function dolphin({ held, phase }: ActorFrame) {
    held.root.position.copy(
      view.camera.localToWorld(
        actors.chainAnchor.set(-0.06, 0.145 + Math.sin(phase * 2.7) * 0.015, -0.84),
      ),
    )
    held.root.quaternion.copy(view.camera.quaternion)
    held.root.rotateZ(-Math.PI / 2 + Math.sin(phase * 2.2) * 0.14)
    held.root.rotateY(-0.22)
  }
  function carried({ held }: ActorFrame) {
    const sin = Math.sin(visitor.yaw),
      cos = Math.cos(visitor.yaw)
    const armour = held.kind === 'pain-armour'
    const reach = armour ? 0 : held.kind === 'dolphin' ? 1.05 : 0.6
    held.root.position.set(
      view.camera.position.x + cos * (armour ? 0 : 0.32) - sin * reach,
      view.camera.position.y - (armour ? 0 : 0.5),
      view.camera.position.z - sin * (armour ? 0 : 0.32) - cos * reach,
    )
    held.root.rotation.set(0, visitor.yaw + (held.kind === 'pain-armour' ? 0 : Math.PI), 0)
  }
  function orbit({ held, phase }: ActorFrame) {
    const flying = held.kind === 'owl'
    const turn = phase * (flying ? 0.32 : 0.16)
    held.root.position.set(
      held.at[0] + Math.cos(turn) * held.spread,
      held.y + Math.sin(phase * (flying ? 0.8 : 0.5)) * (flying ? 0.25 : 0.04),
      held.at[1] + Math.sin(turn) * held.spread * 0.8,
    )
    if (held.turns) held.turns.rotation.y = -turn + Math.PI / 2
  }
  const facesVisitor = new Set(['double', 'card', 'portal', 'sun-mark', 'moon-mark'])
  function hover(frame: ActorFrame) {
    const { held, phase } = frame
    // What was sent somewhere to move about once it got there: the free
    // bird and a double posted to wander. Both keep to the water their
    // room gave them, and the bird takes the wider, faster ring of the
    // two because it is the one with wings.
    if (held.spread && (held.kind === 'owl' || held.kind === 'double')) {
      return orbit(frame)
    }
    held.root.position.y = held.y + Math.sin(phase * 0.9) * 0.06
    if (!held.turns) return

    if (held.kind === 'paper') {
      // Stuck, not floating: it flutters on whatever it is stuck to and
      // keeps its face to the room.
      held.turns.rotation.y =
        Math.atan2(
          view.camera.position.x - held.root.position.x,
          view.camera.position.z - held.root.position.z,
        ) +
        Math.sin(phase * 2.4) * 0.25
      return
    }
    if (held.kind === 'owl') {
      // Not a spin: a head that turns, stops, and turns back.
      held.turns.rotation.y = Math.sin(phase * 0.35) * 1.9
    } else if (facesVisitor.has(held.kind)) {
      // The ones that are meant to be looked at face whoever is looking:
      // a person turns to you, a card is dealt to you, a door you cannot
      // see through the edge of is a door you can walk into — and a bomb
      // seen edge-on is a bomb nobody reads in time.
      held.turns.rotation.y = Math.atan2(
        view.camera.position.x - held.root.position.x,
        view.camera.position.z - held.root.position.z,
      )
    } else {
      held.turns.rotation.y = phase * 0.6
      held.turns.rotation.z = Math.sin(phase * 0.4) * 0.3
    }
  }
  function animate(frame: ActorFrame) {
    const { held, id } = frame
    if (held.humanLod) return human(frame)
    if (held.root.userData.posedGuardian) return posedGuardian(frame)
    if (id === 'dolphin') return dolphin(frame)
    if (held.root.userData.carried) return carried(frame)
    const motion = motions[held.kind] ?? hover
    motion(frame)
  }
  function driftApparitions(seconds: number, delta: number) {
    view.camera.updateMatrixWorld()
    HUMAN_VIEW.setFromProjectionMatrix(
      HUMAN_VIEW_PROJECTION.multiplyMatrices(
        view.camera.projectionMatrix,
        view.camera.matrixWorldInverse,
      ),
    )
    for (const [id, held] of Object.entries(actors.apparitions)) {
      if (!held) continue
      const phase = seconds + id.length
      animate({ held, phase, id, seconds, delta })
    }
  }
  return { driftApparitions }
}
