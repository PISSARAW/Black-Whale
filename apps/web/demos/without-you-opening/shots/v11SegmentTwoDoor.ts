import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face, performer, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { bedroom } from '../quarters'
import { bareFeet } from '../worm'
import { touch } from '../wormMotion'
import { DOOR_X, DOOR_Z } from '../wormSet'

const wall = v(DOOR_X - 0.17, 0.598, DOOR_Z + 0.118)

function search(t: number, who: Performer) {
  const senses = arc(t, [0.23, 1.61, 3.62, 4.73])
  const prepares = arc(t, [4.68, 5.57, 6.44, 7.94])
  const presses = arc(t, [6.45, 7.55, 9.38, 11.54])
  const accepts = ease(9.99, 12.04, t)
  const mark = wall.clone().add(v(0.038 * presses, 0.072 * presses, 0.21 * (1 - presses)))
  who.root.position.set(DOOR_X + 0.11 - 0.075 * presses, 0.095, DOOR_Z + 0.87)
  who.root.rotation.y = Math.PI - 0.095 * accepts - 0.037 * senses
  who.update(t + 5.76)
  who.rig.figure.rotation.x += 0.015 + 0.11 * prepares + 0.12 * presses - 0.107 * accepts
  who.rig.figure.rotation.z += 0.041 * senses - 0.043 * presses
  who.rig.torso.position.y += 0.012 * prepares + 0.016 * presses
  who.head.rotation.y += 0.25 * senses - 0.16 * prepares - 0.26 * accepts
  who.head.rotation.x += 0.075 - 0.11 * prepares + 0.21 * presses - 0.13 * accepts
  face(who, {
    t: t + 0.83,
    look: 0.43 * senses + 0.41 * prepares - 0.61 * accepts,
    details: {
      brow: 0.19 + 0.22 * prepares + 0.34 * accepts,
      mouthPress: 0.07 + 0.29 * accepts,
      gazeY: -0.008 + 0.019 * prepares - 0.024 * presses,
      frown: 0.12 + 0.17 * accepts,
    },
  })
  touch(who, 0, {
    point: who.root.localToWorld(v(-0.13, 0.33, 0.48)),
    amount: 0.92,
    fingers: v(0.2, -0.51, -0.72),
    palm: v(0, -0.96, 0.2),
    pole: v(DOOR_X + 0.57, 0.41, DOOR_Z + 0.54),
  })
  const knee = humanJointSlots(who.rig)
    .knees[1].getWorldPosition(v())
    .add(v(-0.04, 0.13, 0.03))
  const reaches = Math.max(prepares, presses)
  touch(who, 1, {
    point: knee.lerp(mark, reaches),
    amount: 0.98,
    fingers: v(-0.17, 0.95 - 0.43 * presses, -0.1),
    palm: v(0, 0, -1),
    pole: v(DOOR_X - 0.37, 0.54, DOOR_Z + 0.54),
    pose: 'point',
  })
}

export const doorDuration = 10 + 7 / 24

export function door(
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  proof = false,
) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b1e25)
  const who = performer({
    id: 'prince-fugetsu',
    position: [DOOR_X, 0.095, DOOR_Z + 0.87],
    heading: Math.PI,
    pose: 'kneeling',
    royalCostume: 'fugetsu-night',
  })
  bareFeet(who)
  const fill = new THREE.HemisphereLight(0xe2ded2, 0x637597, 1.02)
  const bedside = new THREE.PointLight(0xffdbad, 12.1, 8, 1.68)
  bedside.position.set(-5.22, 2.42, 6.7)
  const skim = new THREE.PointLight(0xa6bed9, 4.8, 5, 1.52)
  skim.position.set(-7.52, 1.61, 6.29)
  scene.add(bedroom(), who.root, fill, bedside, skim)
  return (atTime: number) => {
    const t = (atTime * 13) / doorDuration
    search(t, who)
    const closes = ease(5.21, 8.44, t)
    const lifts = ease(10.04, 12.78, t)
    const head = who.head.getWorldPosition(v()).add(v(0.01, -0.07, 0))
    const at = v(DOOR_X + 1.22, 1.11, DOOR_Z + 0.23)
      .lerp(v(DOOR_X + 1.04, 0.93, DOOR_Z + 0.32), closes)
      .lerp(v(DOOR_X + 1.09, 1.16, DOOR_Z + 0.23), lifts)
    const look = head.clone().lerp(wall, 0.15 + 0.28 * closes - 0.29 * lifts)
    if (proof) {
      const watches = ease(9.95, 11.55, t)
      const finger = humanJointSlots(who.rig).hands[1]!.getWorldPosition(v()).lerp(wall, 0.52)
      const result = finger.lerp(head, watches)
      frame(camera, {
        at: v(wall.x + 0.94, 0.94 + 0.2 * watches, wall.z + 0.3 + 0.28 * watches),
        look: result,
        fov: 35 + 5 * watches,
      })
    } else frame(camera, { at, look, fov: 41 + 6 * closes - 9 * lifts })
    skim.intensity = 4.8 + 1.64 * closes - 1.4 * lifts
    renderer.render(scene, camera)
  }
}
