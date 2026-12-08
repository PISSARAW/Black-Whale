import * as THREE from 'three'
import { aftermath } from '../aftermath'
import { ease, face, performer, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, passage, walk, type MouthAt, type PassageCast } from '../passage'
import { banquet, diners } from '../sets'
import { skinExposure } from '../twoHorizonsLight'
import { portal } from './opticsBanquet'

const start = 730 / 24
export const duration = 63 - start
const head = (person: Performer) => person.head.getWorldPosition(v())

function reset(t: number, { kacho, fugetsu }: PassageCast) {
  kacho.update(t)
  fugetsu.update(t + .34)
  kacho.root.visible = true
  kacho.root.position.set(6.65, 0, -15.4)
  fugetsu.root.position.set(5.36, 0, -15.36)
  kacho.root.rotation.y = 1.19
  fugetsu.root.rotation.y = 1.02
}

function trackPact(t: number, cast: PassageCast, mouth: MouthAt) {
  const { kacho, fugetsu } = cast
  const prompted = arc(t, [34.26, 34.66, 34.95, 35.58])
  const publicMask = arc(t, [34.76, 35.08, 37.22, 38.48])
  const answers = arc(t, [35.16, 35.71, 37.71, 38.82])
  const pivot = arc(t, [35.38, 35.96, 37.46, 38.50])
  kacho.root.rotation.y -= .55 * pivot
  fugetsu.root.rotation.y -= .56 * pivot
  kacho.head.rotation.y -= .28 * pivot + .22 * prompted
  fugetsu.head.rotation.y -= .47 * pivot + .10 * answers
  fugetsu.head.rotation.x += .11 * prompted - .14 * answers
  fugetsu.rig.torso.position.y += .019 * arc(t, [34.87, 35.28, 35.54, 36.1])
  face(kacho, { t: t + 1.75, smile: .14 + .48 * publicMask, mouth: mouth('kacho'),
    look: -.57 * prompted + .34 * pivot, details: { brow: .14 + .1 * prompted } })
  face(fugetsu, { t: t + 2.42, smile: .06 + .46 * answers, look: -.57 * pivot,
    details: { brow: .25 - .12 * answers, mouthPress: .33 * prompted, eyeAsymmetry: .12 * answers } })
}

function pactLens(t: number, camera: THREE.PerspectiveCamera, { kacho, fugetsu, melody }: PassageCast) {
  const k = head(kacho)
  const f = head(fugetsu)
  const mark = k.clone().lerp(f, .46)
  if (t < 38.6) {
    const closeness = ease(start, 34.0, t)
    const relax = ease(35.98, 38.57, t)
    const at = v(12.70 - .14 * closeness + .10 * relax, 1.70 + .04 * relax, -15.16 + .14 * relax)
    frame(camera, { at, look: mark.add(v(.04, -.10 - .07 * relax, -.02)), fov: 53 - 5 * closeness + 5 * relax })
  } else {
    const follows = ease(39.25, 41.50, t)
    frame(camera, { at: [11.31 + .2 * follows, 1.72, -15.04],
      look: k.lerp(head(melody), .35 + .51 * follows).add(v(0, -.15, 0)), fov: 53 - 5 * follows })
  }
}

function reads(t: number, { melody, kacho }: PassageCast) {
  const first = arc(t, [42.69, 43.28, 44.85, 45.55])
  const detail = arc(t, [45.2, 45.75, 46.77, 47.80])
  const doubt = arc(t, [48.42, 49.22, 53.88, 55.37])
  const releases = ease(54.05, 55.54, t)
  const wantsSeen = arc(t, [44.92, 45.31, 46.45, 46.90])
  kacho.head.rotation.y -= .19 * wantsSeen
  melody.head.rotation.y += .19 * detail - .30 * doubt + .16 * releases
  melody.head.rotation.x -= .09 * first - .045 * detail + .10 * doubt
  melody.rig.figure.rotation.z += .026 * first - .035 * doubt
  face(melody, { t: t + 3.08, look: -.63 + .48 * first + .68 * detail - .42 * doubt,
    details: { brow: .12 + .47 * doubt, mouthPress: .12 + .26 * doubt, eyeAsymmetry: .17 * detail } })
}

function listenerLens(t: number, camera: THREE.PerspectiveCamera, cast: PassageCast) {
  const { kacho, fugetsu, melody, guards } = cast
  const m = head(melody)
  if (t < 47.42) {
    const emphasis = ease(43.89, 46.59, t)
    frame(camera, { at: [12.03 - .07 * emphasis, 1.65, -15.09],
      look: head(kacho).lerp(m, .34 + .18 * emphasis).add(v(0, -.11, 0)), fov: 59 })
  } else if (t < 55.75) {
    const closer = ease(49.1, 53.32, t)
    const guard = head(guards[1]!)
    const listen = 1 - ease(48.21, 49.2, t)
    frame(camera, { at: [11.25 + .37 * closer, 1.46 + .09 * listen, -14.99 - .08 * closer],
      look: m.lerp(guard, .46 * listen).add(v(.031, -.055 - .09 * listen, 0)), fov: 58 - 16 * closer })
  } else {
    const letsGo = ease(58.68, 62.91, t)
    const f = head(fugetsu)
    frame(camera, { at: [6.82 - .80 * letsGo, 1.75, -16.08],
      look: f.add(v(-.10, -.16, .01)), fov: 41 + 7 * letsGo })
  }
}

function finalExit(t: number, who: Performer) {
  const decides = ease(58.2, 59.77, t)
  const away = ease(60.2, 62.96, t)
  who.root.rotation.y = THREE.MathUtils.lerp(who.root.rotation.y, -1.75, decides)
  who.root.position.x -= .88 * away
  walk(who, .88 * away, arc(t, [60.2, 60.69, 62.43, 63.02]))
  who.head.rotation.y -= .46 * arc(t, [56.7, 57.82, 58.67, 59.77])
  who.head.rotation.x += .12 * decides
  face(who, { t: t + .27, look: .64 * (1 - decides), details: { brow: .18 + .25 * decides, mouthPress: .32 * decides } })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b1416)
  const kacho = performer({ id: 'prince-kacho', position: [6.65, 0, -15.4] })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [5.36, 0, -15.36] })
  const crowd = diners()
  scene.add(banquet(true), kacho.root, fugetsu.root, ...crowd.map(({ root }) => root))
  const swing = portal(scene)
  const native = passage(scene, { kacho, fugetsu }, camera.clone())
  const next = aftermath(scene, native.cast, camera.clone())
  const key = new THREE.PointLight(0xffdfbe, 8.5, 7.5, 1.58)
  key.position.set(11.92, 2.66, -15.48)
  scene.add(key)
  const lightMelody = skinExposure(native.cast.melody.root, false)
  return (time: number, speechAt: (time: number) => MouthAt) => {
    const t = time + start
    const speech = speechAt(t)
    swing(-.97)
    reset(t, native.cast)
    native.play(Math.min(t - 20, 20 - 1 / 24), speech)
    native.cast.guards[0]!.root.position.z = -16.24
    crowd.forEach(({ update }, i) => update(t * .5 + i * .49))
    if (t < 42) {
      trackPact(t, native.cast, speech)
      pactLens(t, camera, native.cast)
    } else {
      next(t - 40, speech)
      if (t > 47.45) kacho.root.position.z -= .96 * ease(47.45, 50.18, t)
      reads(t, native.cast)
      if (t > 55.75) finalExit(t, fugetsu)
      listenerLens(t, camera, native.cast)
    }
    lightMelody(key.position, .95 + .04 * ease(47.5, 53.7, t))
    renderer.render(scene, camera)
  }
}
