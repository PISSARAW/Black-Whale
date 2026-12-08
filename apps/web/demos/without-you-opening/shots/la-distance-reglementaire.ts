import * as THREE from 'three'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, progress, walk, type MouthAt } from '../passage'
import { banquet, diners } from '../sets'
import { portal } from './opticsBanquet'
import { practical, spoken, type Speech, type SpeechAt } from './secondWaveJustice'

export const duration = 11
const speech: Speech[] = [['attendant', .15, 1.893], ['kacho', 3.53, 5.187], ['fugetsu', 7.36, 8.902]]

function sisters(t: number, cast: { kacho: ReturnType<typeof performer>; fugetsu: ReturnType<typeof performer> }, mouth: MouthAt) {
  const { kacho, fugetsu } = cast
  const wait = arc(t, [.30, 1.23, 2.36, 3.51])
  const together = ease(7.49, 9.08, t)
  const k = progress(t, [1.81, 10.63, .46])
  const f = progress(t, [2.52, 10.63, .43])
  kacho.update(t + .81)
  fugetsu.update(t + .32)
  kacho.root.position.set(6.67 + 2.44 * k - .11 * wait, 0, -15.87 - .28 * together)
  fugetsu.root.position.set(5.64 + 3.47 * f, 0, -15.58 + .22 * together)
  kacho.root.rotation.y = 1.56 - .17 * wait
  fugetsu.root.rotation.y = 1.47 + .09 * together
  kacho.head.rotation.y -= .5 * arc(t, [3.09, 3.62, 4.53, 5.63])
  fugetsu.head.rotation.y += .34 * arc(t, [4.74, 5.41, 6.07, 7.18])
  walk(kacho, 2.24 * k, arc(t, [1.80, 2.13, 10.12, 10.64]) * (1 - .52 * wait))
  walk(fugetsu, 3.04 * f, arc(t, [2.53, 3.08, 10.23, 10.64]))
  face(kacho, { t, mouth: mouth('kacho'), details: { brow: .17, mouthPress: .15 } })
  face(fugetsu, { t: t + .34, mouth: mouth('fugetsu'), details: { brow: .25, mouthPress: .18 } })
}

function guardAt(t: number, guard: ReturnType<typeof performer>, mouth: MouthAt) {
  guard.update(t + 4.43)
  const block = ease(.18, 1.42, t)
  const yields = ease(7.30, 8.42, t)
  guard.root.position.set(7.43 + .38 * yields, 0, -14.88 - .68 * block + 1.04 * yields)
  guard.root.rotation.y = -1.73 + .25 * yields
  guard.head.rotation.y += .32 * arc(t, [2.5, 3.47, 5.3, 6.16])
  walk(guard, .68 * block + 1.04 * yields, arc(t, [.18, .41, 1.27, 1.43]) + arc(t, [7.31, 7.61, 8.23, 8.45]))
  face(guard, { t: t + 3, mouth: mouth('attendant'), details: { brow: .32 } })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b141b)
  const kacho = performer({ id: 'prince-kacho', position: [6.67, 0, -15.87] })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [5.64, 0, -15.58] })
  const guard = performer({ id: 'royal-army-guard', position: [7.43, 0, -14.88], heading: -1.73 })
  const guests = diners().filter(({ root }) => root.position.x < 4.9)
  scene.add(banquet(true), guard.root, kacho.root, fugetsu.root, ...guests.map(({ root }) => root))
  const door = portal(scene)
  practical(scene, { at: v(8.89, 2.78, -15.60), color: 0xffd09b, intensity: 14 })
  practical(scene, { at: v(6.60, 3.13, -16.74), color: 0xccd8fa, intensity: 4.7 })
  const gold = new THREE.SpotLight(0xffe0a0, 10, 5.2, .28, .62, 1.18)
  gold.position.set(8.68, 3.1, -15.705)
  gold.target.position.set(8.39, 0, -15.705)
  scene.add(gold, gold.target)
  const overhead = new THREE.Plane(v(0, -1, 0), 9.4)
  renderer.clippingPlanes = [overhead]
  return (t: number, speechAt?: SpeechAt) => {
    door(-.91 - .06 * ease(7.2, 8.68, t))
    const mouth = speechAt?.(t) ?? spoken(t, speech)
    sisters(t, { kacho, fugetsu }, mouth)
    guardAt(t, guard, mouth)
    guests.forEach((guest, i) => guest.update(8.3 + i * .62 + t * .19))
    const rise = ease(.08, 8.94, t)
    const jog = ease(6.82, 11, t)
    const at = v(7.84 + .26 * jog, 1.56 + 5.1 * rise, -13.96 - 1.78 * rise)
    const look = v(6.5 + 1.67 * rise, 1.17 * (1 - rise), -15.73 - .035 * rise)
    overhead.constant = 9.4 - 7.35 * ease(1.14, 5.12, t)
    frame(camera, { at, look, fov: 45 + 4.5 * rise })
    camera.up.set(0, 1 - rise, -rise)
    camera.lookAt(look)
    renderer.render(scene, camera)
  }
}
