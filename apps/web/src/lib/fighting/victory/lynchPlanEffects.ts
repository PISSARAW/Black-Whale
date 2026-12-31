import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  TorusGeometry,
  Vector3,
} from 'three'
import type { VictoryContext } from './types'
import type { LynchPose } from './lynchPose'
import { disposeVictoryObject, ease } from '@black-whale/clash/victory/resources'

const UP = new Vector3(0, 1, 0)

function chainOrOrbit(
  ring: Mesh,
  data: {
    technique: LynchPose['plan']['technique']
    time: number
    index: number
    action: Vector3
    contact: Vector3
    fade: number
  },
) {
  const { technique, time, index, action, contact, fade } = data
  ring.visible = technique === 'chain' || technique === 'cyclotron'
  if (technique === 'chain') {
    ring.position.copy(action).lerp(contact, (index + 1) / 11)
    ring.position.y -= Math.sin((index / 10) * Math.PI) * 0.22
    ring.rotation.set(index % 2 ? 1 : 0, index % 2 ? -0.5 : 0.45, 0)
    ring.scale.setScalar(1 - ((1 - fade) * index) / 11)
    return
  }
  const theta = index * 0.63 + time * 8
  const radius = 0.16 + 0.19 * (1 - time)
  ring.position
    .copy(action)
    .add(new Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius, index * 0.013))
  ring.rotation.set(0, 0, theta)
  ring.scale.setScalar(index % 2 ? 0.28 : 0.4)
}

function cutoff(lynch: LynchPose) {
  const { scene, pose } = lynch
  const preempted =
    scene.kind === 'reversal' || ('checked' in pose && pose.checked && scene.step === 2)
  return preempted ? 1 - ease((scene.time - 0.25) / 0.18) : 1
}

export function createLynchPlanEffects() {
  const root = new Group()
  root.name = 'lynch-reconstructed-technique'
  const pigment = new MeshBasicMaterial({
    transparent: true,
    opacity: 0.77,
    color: 0xd75c75,
    depthWrite: false,
  })
  const line = new Mesh(new CylinderGeometry(0.014, 0.014, 1, 9), pigment)
  const rings = Array.from(
    { length: 10 },
    () => new Mesh(new TorusGeometry(0.082, 0.013, 6, 14), pigment),
  )
  const planet = new Mesh(new IcosahedronGeometry(0.48, 2), pigment)
  const book = new Group()
  const leaves = new Mesh(
    new BoxGeometry(0.27, 0.34, 0.044),
    new MeshLambertMaterial({ color: 0xe7d2af }),
  )
  const cover = new Mesh(
    new BoxGeometry(0.28, 0.35, 0.025),
    new MeshLambertMaterial({ color: 0x511f32 }),
  )
  cover.position.z = -0.038
  book.add(leaves, cover)
  root.add(line, ...rings, planet, book)

  function link(start: Vector3, end: Vector3) {
    const axis = end.clone().sub(start)
    line.position.copy(start).lerp(end, 0.5)
    line.scale.y = axis.length()
    line.quaternion.setFromUnitVectors(UP, axis.normalize())
  }

  return {
    sync(context: VictoryContext, lynch: LynchPose) {
      const { scene, pose, plan } = lynch
      if (scene.kind === 'present') return
      const { time, step } = scene
      const fade = ease(time / 0.17) * (1 - ease((time - 0.75) / 0.25))
      const stopped = cutoff(lynch)
      pigment.opacity =
        fade * stopped * (scene.kind === 'reconstruction' ? 0.52 + step * 0.12 : 0.8)
      const technique = plan.technique
      pigment.color.setHex(technique === 'cyclotron' ? 0xe6a051 : 0xf06e85)
      line.visible = technique === 'thread' || technique === 'distance'
      book.visible = technique === 'book' && pigment.opacity > 0.12
      planet.visible = technique === 'dance'
      const action =
        scene.kind === 'reversal'
          ? context.victim.root
              .getObjectByName(`hand-${plan.hand}`)!
              .getWorldPosition(new Vector3())
          : pose.hand
      link(action, pose.contact.clone().add(new Vector3(-0.34, -0.32, -0.12)))
      book.position.copy(action).add(new Vector3(0, 0.15, 0))
      book.quaternion.copy(context.camera.quaternion)
      cover.rotation.y = ease(time / 0.38) * -0.72 * stopped
      planet.position.copy(action).add(new Vector3(-0.28, 0.46, 0))
      planet.scale.setScalar(0.42 * ease(time / 0.62) * stopped)
      planet.rotation.y = time * 2.2
      rings.forEach((ring, i) => {
        chainOrOrbit(ring, {
          technique,
          time,
          index: i,
          action,
          contact: pose.contact,
          fade: stopped,
        })
      })
      context.add(root)
    },
    dispose: () => disposeVictoryObject(root),
  }
}
