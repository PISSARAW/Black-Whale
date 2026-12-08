import * as THREE from 'three'
import { ease, face, type Performer } from './cast'
import { arc, type MouthAt } from './passage'
import { bedroom } from './quarters'
import { rehearsal } from './rehearsal'
import { poseRoomReturn, roomReturnFrame, roomReturnStage } from './roomReturn'
import { DOOR_X, DOOR_Z, wormEntrance } from './wormSet'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function recallDoor(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x191921)
  const door = wormEntrance(1)
  door.position.z += 0.084
  const ambient = new THREE.HemisphereLight(0xe2ded2, 0x637597, 1.02)
  const lamp = new THREE.PointLight(0xf3dabc, 12.5, 9, 1.65)
  lamp.position.set(-5.17, 2.58, 6.7)
  scene.add(bedroom(), door, ambient, lamp)
  return (t: number) => {
    const drift = ease(10.33, 12.34, t)
    camera.up.set(0, 1, 0)
    camera.position.set(DOOR_X + 0.46 - 0.08 * drift, 0.92, DOOR_Z + 0.88 - 0.06 * drift)
    camera.lookAt(DOOR_X, 0.81, DOOR_Z + 0.094)
    camera.fov = 32
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
}

function responds(t: number, who: Performer, mouthAt: MouthAt) {
  const nod = arc(t, [4.12, 4.56, 4.69, 5.21])
  const ponders = ease(7.5, 8.95, t)
  const returns = ease(13.39, 15.89, t)
  const inhales = arc(t, [7.67, 8.04, 8.17, 8.68])
  who.head.rotation.x += 0.125 * nod + 0.126 * ponders - 0.166 * returns
  who.head.rotation.y += 0.055 * ponders + 0.08 * returns
  who.rig.torso.position.y += 0.01 * inhales
  if (t < 3.8) return
  face(who, {
    t: t + 20.43,
    mouth: mouthAt('fugetsu'),
    details: {
      brow: 0.2 + 0.1 * ponders - 0.07 * returns,
      gazeY: -0.005 * ponders + 0.007 * returns,
      mouthPress: 0.13 + 0.095 * ponders,
      frown: 0.075 + 0.14 * ponders - 0.065 * returns,
    },
  })
}

function steadyHand(t: number, { cast }: ReturnType<typeof roomReturnStage>) {
  const { fugetsu, seiko } = cast
  const shoulder = fugetsu.rig.arms[0].getWorldPosition(v()).add(v(-0.029, 0.05, -0.016))
  touch(seiko, 0, {
    point: shoulder,
    amount: ease(0.45, 2.4, t),
    fingers: v(0.81, -0.38, -0.28),
    palm: v(0.12, -0.97, 0.02),
    pole: seiko.root.localToWorld(v(-0.38, 0.94, 0.22)),
    pose: 'relaxed',
  })
}

function listenerFrame(t: number, camera: THREE.PerspectiveCamera, who: Performer) {
  const head = who.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 8) {
    const drift = ease(4, 8, t)
    camera.position.set(0.83 - 0.08 * drift, 1.48, -0.91 - 0.065 * drift)
    camera.lookAt(head.add(v(-0.067, -0.18, 0)))
    camera.fov = 40
  } else if (t < 12.34) {
    const drift = ease(8, 10.33, t)
    camera.position.set(0.91 - 0.075 * drift, 1.49, -0.91 - 0.105 * drift)
    camera.lookAt(head.add(v(-0.026, -0.102, 0)))
    camera.fov = 35
  } else {
    const drift = ease(12.34, 16.75, t)
    camera.position.set(0.78 - 0.084 * drift, 1.47, -0.97 - 0.16 * drift)
    camera.lookAt(head.add(v(-0.028, -0.093, 0.034)))
    camera.fov = 35 - 2 * drift
  }
  camera.updateProjectionMatrix()
}

export function rehearsalLead(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = roomReturnStage()
  const memory = recallDoor(renderer, camera)
  const readyFlute = rehearsal(renderer, camera)
  return (t: number, mouthAt: MouthAt) => {
    if (t >= 16.75) {
      readyFlute(t)
      return
    }
    if (t >= 10.33 && t < 12.34) {
      memory(t)
      return
    }
    poseRoomReturn(t + 20, stage, mouthAt)
    const { cast, scene } = stage
    cast.kaiser.head.rotation.x -= 0.052 * arc(t, [0.32, 0.98, 2.65, 3.76])
    responds(t, cast.fugetsu, mouthAt)
    steadyHand(t, stage)
    if (t < 4) roomReturnFrame(t + 20, camera, cast)
    else listenerFrame(t, camera, cast.fugetsu)
    renderer.render(scene, camera)
  }
}
