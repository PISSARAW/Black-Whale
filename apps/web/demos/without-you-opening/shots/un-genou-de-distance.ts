import * as THREE from 'three'
import { ease, face } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { DOOR_X, DOOR_Z, magicalDoor, wormEntrance, wormTunnel } from '../wormSet'
import { touch } from '../wormMotion'
import { bedroomAtNight, fugetsuNight } from './secondWaveWormSet'
import { skinExposure } from '../twoHorizonsLight'

export const duration = 9

function behindAperture(group: THREE.Object3D) {
  group.traverse((item) => {
    if (!(item instanceof THREE.Mesh && item.material instanceof THREE.Material)) return
    const paint = item.material.clone()
    paint.stencilWrite = true
    paint.stencilRef = 1
    paint.stencilFunc = THREE.EqualStencilFunc
    paint.stencilWriteMask = 0
    item.material = paint
  })
}

function chambers(room: THREE.Object3D) {
  const threshold = magicalDoor(room)
  threshold.door.getObjectByName('magical-worm-tunnel')!.visible = false
  threshold.leaf.rotation.y = 1.47
  const length = 3.7
  const tunnel = wormTunnel(true, false)
  const end = wormEntrance(1)
  end.getObjectByName('magical-worm-destination')!.visible = false
  end.scale.set(0.97, 0.94, 0.95)
  end.position.set(0, -0.014, -length)
  behindAperture(end)
  threshold.door.add(tunnel, end)
  return { door: threshold.door, tunnel, end, length }
}

function kneels(t: number, who: ReturnType<typeof fugetsuNight>) {
  const leans = ease(0.25, 2.51, t)
  const reaches = ease(4.41, 6.1, t)
  const weight = ease(5.34, 6.65, t)
  const waits = arc(t, [2.05, 3.1, 4.18, 5.3])
  who.update(t + 22.39)
  who.root.position.set(
    DOOR_X + 0.41 - 0.16 * weight,
    0.018,
    DOOR_Z + 0.84 - 0.24 * leans - 0.14 * weight,
  )
  who.root.rotation.y = -2.72 - 0.3 * leans
  who.rig.figure.position.y -= 0.12 * weight
  who.rig.figure.rotation.x += 0.2 + 0.44 * weight
  who.head.rotation.x -= 0.42 * weight - 0.14 * waits
  who.head.rotation.y += 0.29 * leans - 0.62 * reaches
  face(who, {
    t: t + 0.62,
    look: -0.14 - 0.45 * reaches,
    details: {
      brow: 0.2 + 0.28 * waits,
      gazeY: -0.015 * leans,
      mouthPress: 0.15 + 0.18 * waits,
    },
  })
  touch(who, 0, {
    point: v(DOOR_X + 0.22, 0.063, DOOR_Z + 0.35),
    amount: 0.99 * leans,
    fingers: v(-0.11, -0.05, -0.98),
    palm: v(0, -1, 0),
    pole: v(DOOR_X + 0.51, 0.21, DOOR_Z + 0.65),
    pose: 'book',
  })
  touch(who, 1, {
    point: v(DOOR_X + 0.15, 0.46, DOOR_Z - 0.08),
    amount: 0.97 * reaches,
    fingers: v(-0.09, 0.31, -0.87),
    palm: v(0.8, -0.13, -0.37),
    pole: v(DOOR_X - 0.09, 0.35, DOOR_Z + 0.45),
    pose: 'point',
  })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, room, bedside } = bedroomAtNight()
  const who = fugetsuNight()
  const action = chambers(room)
  const ink = skinExposure(who.root, false)
  const spill = new THREE.PointLight(0xf9b774, 0.4, 4.5, 1.72)
  spill.position.set(DOOR_X - 0.17, 0.48, DOOR_Z + 0.12)
  scene.add(who.root, action.door, spill)
  return (t: number) => {
    kneels(t, who)
    const unfolds = ease(2.65, 5.37, t)
    const comesNear = ease(5.15, 6.84, t)
    const length = 1.01 + 1.21 * unfolds - 2.066 * comesNear
    action.tunnel.scale.set(1.06, 1.075, length)
    action.end.position.z = -0.035 - action.length * length
    spill.intensity = 0.62 + 5.5 * comesNear
    ink(bedside.position, 0.82 + 0.27 * comesNear)
    const settles = ease(6.97, 8.74, t)
    frame(camera, {
      at: v(
        DOOR_X - 0.23 + 0.028 * settles,
        0.46 - 0.027 * settles,
        DOOR_Z + 1.42 - 0.06 * settles,
      ),
      look: v(DOOR_X + 0.045, 0.45, DOOR_Z - 0.19),
      fov: 55 - 2 * settles,
    })
    renderer.render(scene, camera)
  }
}
