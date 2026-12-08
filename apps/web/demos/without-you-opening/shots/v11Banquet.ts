import * as THREE from 'three'
import { ease, face, performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc, progress, walk, type MouthAt } from '../passage'
import { royalThrone } from '../royalThrone'
import { banquet, diners } from '../sets'
import { portal } from './opticsBanquet'

export const duration = 15

function cast(scene: THREE.Scene) {
  const kacho = performer({ id: 'prince-kacho', position: [6.65, 0, -15.87] })
  const fugetsu = performer({ id: 'prince-fugetsu', position: [5.67, 0, -15.58] })
  const guard = performer({ id: 'royal-army-guard', position: [7.59, 0, -14.86] })
  scene.add(kacho.root, fugetsu.root, guard.root)
  return { kacho, fugetsu, guard }
}

function block(t: number, people: ReturnType<typeof cast>, mouth: MouthAt) {
  const { kacho, fugetsu, guard } = people
  kacho.update(t)
  fugetsu.update(t + .27)
  guard.update(t + 6.77)
  const k = progress(t, [4.3, 14.96, .68])
  const f = progress(t, [4.95, 14.96, .75])
  const permission = ease(8.66, 11.01, t)
  kacho.root.position.set(6.65 + 2.50 * k, 0, -15.87 - .07 * k)
  fugetsu.root.position.set(5.67 + 2.52 * f, 0, -15.58 + .15 * f)
  kacho.root.rotation.y = 1.14 + .43 * k
  fugetsu.root.rotation.y = 1.03 + .51 * f
  const check = arc(t, [1.5, 2.17, 3.8, 5.76])
  const offer = arc(t, [5.06, 5.68, 6.83, 8.03])
  kacho.head.rotation.y += .19 * check - .53 * offer
  fugetsu.head.rotation.y += .28 * offer
  fugetsu.head.rotation.x += .12 * arc(t, [8.9, 9.56, 9.78, 10.62])
  walk(kacho, 2.52 * k, arc(t, [4.3, 5.02, 14.55, 15.12]))
  walk(fugetsu, 2.55 * f, arc(t, [4.95, 5.7, 14.55, 15.12]))
  face(kacho, { t, mouth: mouth('kacho'), smile: .18 + .18 * offer, details: { brow: .23, mouthPress: .11 * check } })
  face(fugetsu, { t: t + .43, mouth: mouth('fugetsu'), details: { brow: .23 + .16 * check, gazeY: -.02 * offer } })
  const closes = ease(.53, 1.96, t)
  guard.root.position.set(7.58 + .29 * permission, 0, -14.75 - .46 * closes + .86 * permission)
  guard.root.rotation.y = -1.92 + .38 * permission
  guard.head.rotation.y += .29 * offer
  walk(guard, .46 * closes + .86 * permission, arc(t, [.53, .86, 1.67, 1.96]) + arc(t, [8.66, 9.10, 10.66, 11.01]))
  face(guard, { t: t + 1.33, mouth: mouth('attendant'), details: { brow: .37 - .11 * permission } })
}

function cameraMarks(t: number, camera: THREE.PerspectiveCamera, { kacho, fugetsu, guard }: ReturnType<typeof cast>) {
  const k = kacho.head.getWorldPosition(v())
  const f = fugetsu.head.getWorldPosition(v())
  const g = guard.head.getWorldPosition(v())
  const pair = k.clone().lerp(f, .47)
  if (t < 1.94) {
    frame(camera, { at: [7.78, 1.82, -13.86], look: pair.lerp(g, .13).add(v(0, -.40, 0)), fov: 57 })
  } else if (t < 4.06) {
    frame(camera, { at: [6.08, 1.66, -14.97], look: g.add(v(0, -.13, 0)), fov: 41 })
  } else if (t < 8.95) {
    frame(camera, { at: [8.06, 1.68, -16.15], look: k.lerp(f, .31).add(v(0, -.16, 0)), fov: 55 })
  } else if (t < 11.05) {
    frame(camera, { at: [7.06, 1.64, -14.54], look: f.add(v(.05, -.10, 0)), fov: 49 })
  } else {
    const rises = ease(11.1, 13.55, t)
    const along = ease(13.1, 15, t)
    const at = v(7.62, 1.82, -15.52).lerp(v(7.72, 2.35, -15.57), rises).lerp(v(7.26, 1.72, -15.70), along)
    frame(camera, { at, look: pair.add(v(.24 + .3 * along, -.28 - .18 * rises, 0)), fov: 53 + 5 * rises })
  }
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1b141a)
  const people = cast(scene)
  const guests = diners()
  scene.add(banquet(true), ...guests.map(({ root }) => root))
  royalThrone(scene)
  const door = portal(scene)
  return (t: number, speechAt: (time: number) => MouthAt) => {
    door(-.97)
    block(t, people, speechAt(11 + t))
    guests.forEach(({ update }, i) => update(11 + t * .48 + i * .35))
    cameraMarks(t, camera, people)
    renderer.render(scene, camera)
  }
}
