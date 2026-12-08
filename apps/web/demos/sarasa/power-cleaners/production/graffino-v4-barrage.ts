import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { canyonX } from './cleaners-cliff-set'

const { smoothstep: ease, lerp } = T.MathUtils
const purple = 0x7d319c
const origin = new T.Vector3(.97, .31, -1.83)

export function makeBarrage(set: T.Group) {
  const root = group('bac et trop-plein au pied de la falaise', set)
  const tank = group('bac', root, [1.01, .04, -2.70])
  const base = box(tank, 'fond', [2.78, .16, 1.49], [0, .08, 0], 0x4c6972)
  for (const x of [-1.34, 1.34]) box(tank, 'garde', [.13, .57, 1.54], [x, .36, 0], 0x6a8c94)
  box(tank, 'garde arrière', [2.78, .57, .12], [0, .36, -.72], 0x6a8c94)
  const grate = group('grille', root, [origin.x, .01, origin.z - .13])
  for (let i = 0; i < 10; i++) {
    box(grate, 'barreau fixe', [.055, .60, .058], [-.91 + i * .203, .32, 0], 0x4e565d)
  }
  const plate = group('plaque coincée', root, [origin.x, origin.y, origin.z])
  box(plate, 'tôle rouillée', [2.01, .66, .16], [0, 0, 0], 0xa86847, .023, .23)
  for (let i = 0; i < 4; i++) box(plate, 'nervure', [.08, .68, .067], [-.71 + i * .45, 0, .097], 0xce9169)
  const pipe = tube(root, 'trop-plein côté parc', [2.13, .15, -1.58], [4.57, .32, -.18], .14, .14, purple)
  const pool = group('nappe de pression', root)
  const ripples = Array.from({ length: 16 }, (_, i) =>
    oval(pool, 'film d’encre', [.18 + (i % 5) * .10, .016, .34], [0, 0, 0], purple, .22))
  const wave = group('contact du Clean Sweep', root)
  const foam = Array.from({ length: 36 }, (_, i) =>
    oval(wave, 'écume et traînée', [.12 + i % 3 * .04, .09, .26], [0, 0, 0], 0xe9f9e9, .18))
  const tether = tube(root, 'ligne de Purple', [-1.72, .32, -.42], [2.42, .32, -1.88], .020, .020, 0xbe65d8)
  const lamp = new T.PointLight(0xffe6ba, 0, 7)
  root.add(lamp)
  lamp.position.set(origin.x, 1.1, origin.z + .2)
  function update(cue: { time: number; strike: number; push?: number; cable?: boolean }) {
    const { time, strike, push = 0, cable = false } = cue
    const age = time - strike
    const launch = ease(age, .17, .99)
    const pressure = 1 - ease(age, .22, 1.23)
    plate.position.copy(origin)
    plate.position.y += launch * 1.34 + push * .07
    plate.position.z -= launch * 1.22 + push * .14
    plate.rotation.set(-.11 + launch * 1.59, -.05 + push * .45 - launch * .31, launch * .62)
    pipe.scale.x = .55 + pressure * .45
    base.material.emissive.setHex(0x413aca)
    base.material.emissiveIntensity = .28 * pressure
    tether.visible = cable
    pool.visible = pressure > .01
    for (const [i, patch] of ripples.entries()) {
      const flow = (time * .94 + .613 * i) % 1
      patch.position.set(.9 + Math.sin(i * 3.182) * (.8 + .17 * push), .03 + i * .001,
        lerp(1.38, -1.66, flow))
      patch.scale.x = (.12 + (i % 5) * .10) * (.25 + pressure * .75)
      patch.scale.z = .20 + pressure * .24
    }
    wave.visible = age >= -.14 && age <= 1.73
    if (!wave.visible) {
      lamp.intensity = 0
      return
    }
    const front = ease(age, -.14, .38)
    const scatter = ease(age, .24, 1.37)
    lamp.intensity = 48 * (1 - scatter) * ease(age, .04, .18)
    for (const [i, bubble] of foam.entries()) {
      const seed = i * 2.399
      bubble.position.set(origin.x + Math.cos(seed) * (.37 + front * 1.02 + scatter * .36),
        .18 + Math.abs(Math.sin(seed)) * (.10 + .75 * scatter),
        lerp(1.79, origin.z - .64, front) + Math.sin(seed) * (.27 + .65 * scatter))
      bubble.rotation.z = Math.sin(i * 1.31) * scatter
      bubble.scale.setScalar((.12 + (i % 7) * .028) * (1 + 1.1 * front - .92 * scatter))
    }
  }
  return { root, update }
}

export function barrageCamera(camera: T.PerspectiveCamera, cue: { time: number; hit: number; beat: number }) {
  const { time, hit, beat } = cue
  const drift = .18 * Math.sin(time * 1.06)
  const views = [
    { from: [4.7, 2.41, 5.5], aim: [.4, .58, -.28], fov: 47 },
    { from: [-4.7, .85, 3.14], aim: [-1.54, .52, .03], fov: 37 },
    { from: [4.07, 1.29, 4.3], aim: [.68, .68, -.42], fov: 43 },
    { from: [-3.6, 1.15, 3.89], aim: [-1.07, .79, -.09], fov: 41 },
    { from: [3.62, 1.69, 3.85], aim: [.52, 1.0, -.67], fov: 41 },
  ]
  const view = views[beat]
  camera.up.set(0, 1, 0)
  camera.position.set(canyonX + view.from[0] + drift, view.from[1] + .12 * hit, view.from[2])
  camera.lookAt(canyonX + view.aim[0], view.aim[1], view.aim[2])
  camera.fov = view.fov
  camera.updateProjectionMatrix()
}
