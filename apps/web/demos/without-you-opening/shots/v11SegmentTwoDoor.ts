import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { ease, face, performer, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { bedroom } from '../quarters'
import { bareFeet } from '../worm'
import { touch } from '../wormMotion'
import { DOOR_X, DOOR_Z } from '../wormSet'

const wall = v(DOOR_X - .17, .598, DOOR_Z + .118)

function search(t: number, who: Performer) {
  const senses = arc(t, [.23, 1.61, 3.62, 4.73])
  const prepares = arc(t, [4.68, 5.57, 6.44, 7.94])
  const presses = arc(t, [6.45, 7.55, 9.38, 11.54])
  const accepts = ease(9.99, 12.04, t)
  const mark = wall.clone().add(v(.038 * presses, .072 * presses, .21 * (1 - presses)))
  who.root.position.set(DOOR_X + .11 - .075 * presses, .095, DOOR_Z + .87)
  who.root.rotation.y = Math.PI - .095 * accepts - .037 * senses
  who.update(t + 5.76)
  who.rig.figure.rotation.x += .015 + .11 * prepares + .12 * presses - .107 * accepts
  who.rig.figure.rotation.z += .041 * senses - .043 * presses
  who.rig.torso.position.y += .012 * prepares + .016 * presses
  who.head.rotation.y += .25 * senses - .16 * prepares - .26 * accepts
  who.head.rotation.x += .075 - .11 * prepares + .21 * presses - .13 * accepts
  face(who, { t: t + .83, look: .43 * senses + .41 * prepares - .61 * accepts,
    details: { brow: .19 + .22 * prepares + .34 * accepts, mouthPress: .07 + .29 * accepts,
      gazeY: -.008 + .019 * prepares - .024 * presses, frown: .12 + .17 * accepts } })
  touch(who, 0, { point: who.root.localToWorld(v(-.13, .33, .48)), amount: .92,
    fingers: v(.2, -.51, -.72), palm: v(0, -.96, .2), pole: v(DOOR_X + .57, .41, DOOR_Z + .54) })
  const knee = humanJointSlots(who.rig).knees[1].getWorldPosition(v()).add(v(-.04, .13, .03))
  const reaches = Math.max(prepares, presses)
  touch(who, 1, { point: knee.lerp(mark, reaches), amount: .98,
    fingers: v(-.17, .95 - .43 * presses, -.1), palm: v(0, 0, -1),
    pole: v(DOOR_X - .37, .54, DOOR_Z + .54), pose: 'point' })
}

export const doorDuration = 10 + 7 / 24

export function door(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, proof = false) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b1e25)
  const who = performer({ id: 'prince-fugetsu', position: [DOOR_X, .095, DOOR_Z + .87],
    heading: Math.PI, pose: 'kneeling', royalCostume: 'fugetsu-night' })
  bareFeet(who)
  const fill = new THREE.HemisphereLight(0xe2ded2, 0x637597, 1.02)
  const bedside = new THREE.PointLight(0xffdbad, 12.1, 8, 1.68)
  bedside.position.set(-5.22, 2.42, 6.70)
  const skim = new THREE.PointLight(0xa6bed9, 4.8, 5, 1.52)
  skim.position.set(-7.52, 1.61, 6.29)
  scene.add(bedroom(), who.root, fill, bedside, skim)
  return (atTime: number) => {
    const t = atTime * 13 / doorDuration
    search(t, who)
    const closes = ease(5.21, 8.44, t)
    const lifts = ease(10.04, 12.78, t)
    const head = who.head.getWorldPosition(v()).add(v(.01, -.07, 0))
    const at = v(DOOR_X + 1.22, 1.11, DOOR_Z + .23)
      .lerp(v(DOOR_X + 1.04, .93, DOOR_Z + .32), closes)
      .lerp(v(DOOR_X + 1.09, 1.16, DOOR_Z + .23), lifts)
    const look = head.clone().lerp(wall, .15 + .28 * closes - .29 * lifts)
    if (proof) {
      const watches = ease(9.95, 11.55, t)
      const finger = humanJointSlots(who.rig).hands[1]!.getWorldPosition(v()).lerp(wall, .52)
      const result = finger.lerp(head, watches)
      frame(camera, { at: v(wall.x + .94, .94 + .20 * watches, wall.z + .3 + .28 * watches),
        look: result, fov: 35 + 5 * watches })
    } else frame(camera, { at, look, fov: 41 + 6 * closes - 9 * lifts })
    skim.intensity = 4.8 + 1.64 * closes - 1.4 * lifts
    renderer.render(scene, camera)
  }
}
