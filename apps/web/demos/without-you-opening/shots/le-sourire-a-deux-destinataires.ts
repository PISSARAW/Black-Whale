import * as THREE from 'three'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, passage, type MouthAt } from '../passage'
import { banquet, diners } from '../sets'
import { litActor } from './routeMusicHall'
import score from './secondWaveCoreScore.json'

const cue = score['le-sourire-a-deux-destinataires']
export const duration = cue.duration
const security = v(9.63, 2.27, -14.8)
const rail = new THREE.CatmullRomCurve3([
  v(12.73, 1.58, -15.02),
  v(12.49, 1.67, -14.85),
  v(11.1, 1.99, -14.86),
  security,
])

function turnToTheLens(
  t: number,
  { kacho, fugetsu }: ReturnType<typeof passage>['cast'],
  mouths: MouthAt,
) {
  const prompt = arc(t, [13.57, 14.19, 14.48, 15.1])
  const holds = arc(t, [14.05, 15.18, 17.05, 18.28])
  const swallow = arc(t, [14.62, 14.88, 15.03, 15.27])
  const delayed = arc(t, [15.06, 15.75, 17.43, 18.79])
  kacho.root.rotation.y -= 1.92 * holds
  kacho.head.rotation.y -= 0.43 * holds + 0.27 * prompt
  kacho.head.rotation.x -= 0.16 * prompt
  fugetsu.root.rotation.y -= 2.14 * holds
  fugetsu.head.rotation.y -= 0.52 * holds + 0.15 * delayed
  fugetsu.head.rotation.x -= 0.09 * swallow + 0.13 * delayed
  fugetsu.rig.torso.position.y += 0.015 * swallow
  face(kacho, {
    t: t + 20,
    smile: 0.14 + 0.45 * holds,
    mouth: mouths('kacho'),
    look: -0.45 * prompt,
  })
  face(fugetsu, {
    t: t + 20.34,
    smile: 0.51 * delayed,
    mouth: mouths('fugetsu'),
    details: { brow: 0.24 - 0.11 * delayed, mouthPress: 0.33 * swallow },
  })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b141c)
  const kacho = performer({
    id: 'prince-kacho',
    position: [6.65, 0, -15.4],
    heading: 1.19,
    royalCostume: 'twins-banquet',
  })
  const fugetsu = performer({
    id: 'prince-fugetsu',
    position: [5.36, 0, -15.36],
    heading: 1.02,
    royalCostume: 'twins-banquet',
  })
  const blockade = passage(scene, { kacho, fugetsu }, camera)
  const lamp = new THREE.SpotLight(0xffe0b9, 12, 7, 0.55, 0.84, 1.4)
  lamp.position.set(10.7, 3.36, -15.41)
  lamp.target.position.set(11.13, 1.57, -15.51)
  scene.add(
    banquet(true),
    kacho.root,
    fugetsu.root,
    lamp,
    lamp.target,
    ...diners().map(({ root }) => root),
  )
  litActor(kacho.root)
  litActor(fugetsu.root)
  return (t: number, speechAt: (time: number) => MouthAt) => {
    const local = t + cue.offset
    kacho.update(20 + local)
    fugetsu.update(20 + local)
    kacho.root.position.set(6.65, 0, -15.4)
    fugetsu.root.position.set(5.36, 0, -15.36)
    kacho.root.rotation.y = 1.19
    fugetsu.root.rotation.y = 1.02
    const mouths = speechAt(local)
    blockade.play(local, mouths)
    turnToTheLens(local, blockade.cast, mouths)
    const rise = ease(11.98, 16.7, local)
    const at = rail.getPoint(rise)
    const look = kacho.head.getWorldPosition(v()).lerp(fugetsu.head.getWorldPosition(v()), 0.57)
    look.add(v(0.06, -0.065 - 0.14 * rise, 0))
    frame(camera, { at, look, fov: 55 - 7 * rise })
    lamp.intensity = 6 + 10 * ease(13.86, 15.48, local)
    renderer.render(scene, camera)
  }
}
