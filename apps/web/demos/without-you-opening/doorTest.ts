import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, performer, type Performer } from './cast'
import { arc } from './passage'
import { bedroom } from './quarters'
import { bareFeet } from './worm'
import { touch } from './wormMotion'
import { DOOR_X, DOOR_Z } from './wormSet'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const towardWall = v(0, 0, -1)

function restHands(who: Performer, grip: number) {
  const { knees } = humanJointSlots(who.rig)
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    const knee = knees[i].getWorldPosition(v())
    touch(who, i, {
      point: knee.add(v(side * 0.037, 0.186 - 0.021 * grip, 0.032)),
      amount: 0.92,
      fingers: v(-side * 0.1, -0.75, -0.42),
      palm: v(0, -0.91, 0.12),
      pole: who.root.localToWorld(v(-side * 0.34, 0.45, 0.1)),
      pose: grip > 0.5 ? 'book' : 'relaxed',
    })
  }
}

function waitForDoor(t: number, who: Performer) {
  const breath = arc(t, [2.7, 4.0, 4.67, 5.78])
  const tries = arc(t, [11.48, 12.56, 14.12, 15.84])
  const wait = arc(t, [14.14, 14.89, 16.34, 17.28])
  const settles = ease(16.05, 18.09, t)
  const searching = arc(t, [16.13, 16.72, 17.09, 18.05])
  const eyeArc = arc(t, [6.59, 7.66, 9.41, 10.93])
  const trace = ease(18.73, 19.9, t) * (1 - 0.62 * ease(20.78, 22.46, t))
  who.root.position.set(
    DOOR_X + 0.035 - 0.011 * tries,
    0.095,
    DOOR_Z + 0.91 - 0.038 * tries - 0.22 * trace,
  )
  who.root.rotation.y = Math.PI - 0.046 * breath
  who.update(t + 5.76)
  who.rig.figure.rotation.x += 0.04 + 0.147 * tries - 0.064 * settles
  who.rig.figure.rotation.z += 0.018 * breath - 0.035 * settles
  who.rig.torso.position.y += 0.019 * breath + 0.015 * wait - 0.012 * settles
  who.head.rotation.x += 0.121 + 0.068 * eyeArc - 0.119 * wait + 0.1 * settles
  who.head.rotation.y += 0.064 * eyeArc - 0.17 * searching
  who.head.rotation.z -= 0.072 * searching
  who.head.rotation.x += 0.16 * trace
  face(who, {
    t: t + 0.62,
    look: 0.2 * breath + 0.43 * eyeArc - 0.46 * searching,
    details: {
      brow: 0.163 - 0.08 * tries + 0.16 * settles,
      gazeY: -0.007 + 0.006 * wait,
      frown: 0.12 + 0.17 * settles,
      mouthPress: 0.15 + 0.13 * tries,
      eyeAsymmetry: 0.047 * searching,
    },
  })
  restHands(who, tries)
  touch(who, 1, {
    point: v(DOOR_X - 0.18, 0.51 + 0.085 * trace, DOOR_Z + 0.118),
    amount: 0.98 * trace,
    fingers: v(-0.18, 0.9, -0.05),
    palm: v(0, 0, -1),
    pole: v(DOOR_X - 0.45, 0.59, DOOR_Z + 0.52),
  })
}

function frame(t: number, camera: THREE.PerspectiveCamera, who: Performer) {
  const head = who.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 7) {
    camera.position.set(-8.94, 1.37, 7.02)
    camera.lookAt(DOOR_X + 0.03, 0.66, 6.13)
    camera.fov = 43
  } else if (t < 11.5) {
    const slide = ease(7.13, 11.48, t)
    camera.position.set(-5.6 - 0.06 * slide, 1.12, 5.96 + 0.06 * slide)
    camera.lookAt(head.add(v(-0.02, -0.051, 0)))
    camera.fov = 39
  } else if (t < 16) {
    camera.position.set(-5.94, 1.23, 7.6)
    camera.lookAt(DOOR_X - 0.01, 0.71, DOOR_Z)
    camera.fov = 46
  } else if (t < 19) {
    const drift = ease(16.01, 18.96, t)
    camera.position.set(-7.83 + 0.072 * drift, 1.13, 6.11)
    camera.lookAt(head.add(v(0, -0.055, -0.018)))
    camera.fov = 38
  } else {
    const drift = ease(19, 22.5, t)
    camera.position.set(DOOR_X - 0.93 + 0.07 * drift, 1.08 - 0.055 * drift, 6.97)
    camera.lookAt(v(DOOR_X - 0.06, 0.79, DOOR_Z + 0.39).addScaledVector(towardWall, 0.015))
    camera.fov = 51
  }
  camera.updateProjectionMatrix()
}

export function doorTest(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b1e25)
  const who = performer({
    id: 'prince-fugetsu',
    position: [DOOR_X, 0.095, DOOR_Z + 0.91],
    heading: Math.PI,
    pose: 'kneeling',
    royalCostume: 'fugetsu-night',
  })
  bareFeet(who)
  const ambient = new THREE.HemisphereLight(0xe2ded2, 0x637597, 1.02)
  const soft = new THREE.PointLight(0xf3dabc, 12.5, 9, 1.65)
  soft.position.set(-5.17, 2.58, 6.7)
  const rear = new THREE.PointLight(0xa6bed9, 8.2, 8, 1.61)
  rear.position.set(-8.08, 2.04, 8.73)
  scene.add(bedroom(), who.root, ambient, soft, rear)
  return (t: number) => {
    waitForDoor(t, who)
    frame(t, camera, who)
    renderer.render(scene, camera)
  }
}
