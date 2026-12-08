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
  end.scale.set(.97, .94, .95)
  end.position.set(0, -.014, -length)
  behindAperture(end)
  threshold.door.add(tunnel, end)
  return { door: threshold.door, tunnel, end, length }
}

function kneels(t: number, who: ReturnType<typeof fugetsuNight>) {
  const leans = ease(.25, 2.51, t)
  const reaches = ease(4.41, 6.1, t)
  const weight = ease(5.34, 6.65, t)
  const waits = arc(t, [2.05, 3.1, 4.18, 5.3])
  who.update(t + 22.39)
  who.root.position.set(DOOR_X + .41 - .16 * weight, .018, DOOR_Z + .84 - .24 * leans - .14 * weight)
  who.root.rotation.y = -2.72 - .30 * leans
  who.rig.figure.position.y -= .12 * weight
  who.rig.figure.rotation.x += .20 + .44 * weight
  who.head.rotation.x -= .42 * weight - .14 * waits
  who.head.rotation.y += .29 * leans - .62 * reaches
  face(who, { t: t + .62, look: -.14 - .45 * reaches, details: {
    brow: .20 + .28 * waits, gazeY: -.015 * leans, mouthPress: .15 + .18 * waits,
  } })
  touch(who, 0, { point: v(DOOR_X + .22, .063, DOOR_Z + .35),
    amount: .99 * leans, fingers: v(-.11, -.05, -.98), palm: v(0, -1, 0),
    pole: v(DOOR_X + .51, .21, DOOR_Z + .65), pose: 'book' })
  touch(who, 1, { point: v(DOOR_X + .15, .46, DOOR_Z - .08),
    amount: .97 * reaches, fingers: v(-.09, .31, -.87), palm: v(.80, -.13, -.37),
    pole: v(DOOR_X -.09, .35, DOOR_Z + .45), pose: 'point' })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, room, bedside } = bedroomAtNight()
  const who = fugetsuNight()
  const action = chambers(room)
  const ink = skinExposure(who.root, false)
  const spill = new THREE.PointLight(0xf9b774, .4, 4.5, 1.72)
  spill.position.set(DOOR_X - .17, .48, DOOR_Z + .12)
  scene.add(who.root, action.door, spill)
  return (t: number) => {
    kneels(t, who)
    const unfolds = ease(2.65, 5.37, t)
    const comesNear = ease(5.15, 6.84, t)
    const length = 1.01 + 1.21 * unfolds - 2.066 * comesNear
    action.tunnel.scale.set(1.06, 1.075, length)
    action.end.position.z = -.035 - action.length * length
    spill.intensity = .62 + 5.5 * comesNear
    ink(bedside.position, .82 + .27 * comesNear)
    const settles = ease(6.97, 8.74, t)
    frame(camera, {
      at: v(DOOR_X - .23 + .028 * settles, .46 - .027 * settles, DOOR_Z + 1.42 - .06 * settles),
      look: v(DOOR_X + .045, .45, DOOR_Z - .19),
      fov: 55 - 2 * settles,
    })
    renderer.render(scene, camera)
  }
}
