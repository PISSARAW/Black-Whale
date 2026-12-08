import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { canyonX } from './cleaners-cliff-set'

const { smoothstep: ease, lerp } = T.MathUtils
const purple = 0x7d319c
const origin = new T.Vector3(0.97, 0.31, -1.83)

export function makeBarrage(set: T.Group) {
  const root = group('bac et trop-plein au pied de la falaise', set)
  const tank = group('bac', root, [1.01, 0.04, -2.7])
  const base = box(tank, 'fond', { size: [2.78, 0.16, 1.49], at: [0, 0.08, 0], color: 0x4c6972 })
  for (const x of [-1.34, 1.34])
    box(tank, 'garde', { size: [0.13, 0.57, 1.54], at: [x, 0.36, 0], color: 0x6a8c94 })
  box(tank, 'garde arrière', { size: [2.78, 0.57, 0.12], at: [0, 0.36, -0.72], color: 0x6a8c94 })
  const grate = group('grille', root, [origin.x, 0.01, origin.z - 0.13])
  for (let i = 0; i < 10; i++) {
    box(grate, 'barreau fixe', {
      size: [0.055, 0.6, 0.058],
      at: [-0.91 + i * 0.203, 0.32, 0],
      color: 0x4e565d,
    })
  }
  const plate = group('plaque coincée', root, [origin.x, origin.y, origin.z])
  box(plate, 'tôle rouillée', {
    size: [2.01, 0.66, 0.16],
    at: [0, 0, 0],
    color: 0xa86847,
    radius: 0.023,
    metal: 0.23,
  })
  for (let i = 0; i < 4; i++)
    box(plate, 'nervure', {
      size: [0.08, 0.68, 0.067],
      at: [-0.71 + i * 0.45, 0, 0.097],
      color: 0xce9169,
    })
  const pipe = tube(root, 'trop-plein côté parc', {
    a: [2.13, 0.15, -1.58],
    b: [4.57, 0.32, -0.18],
    ra: 0.14,
    rb: 0.14,
    color: purple,
  })
  const pool = group('nappe de pression', root)
  const ripples = Array.from({ length: 16 }, (_, i) =>
    oval(pool, 'film d’encre', {
      radii: [0.18 + (i % 5) * 0.1, 0.016, 0.34],
      at: [0, 0, 0],
      color: purple,
      metal: 0.22,
    }),
  )
  const wave = group('contact du Clean Sweep', root)
  const foam = Array.from({ length: 36 }, (_, i) =>
    oval(wave, 'écume et traînée', {
      radii: [0.12 + (i % 3) * 0.04, 0.09, 0.26],
      at: [0, 0, 0],
      color: 0xe9f9e9,
      metal: 0.18,
    }),
  )
  const tether = tube(root, 'ligne de Purple', {
    a: [-1.72, 0.32, -0.42],
    b: [2.42, 0.32, -1.88],
    ra: 0.02,
    rb: 0.02,
    color: 0xbe65d8,
  })
  const lamp = new T.PointLight(0xffe6ba, 0, 7)
  root.add(lamp)
  lamp.position.set(origin.x, 1.1, origin.z + 0.2)
  function update(cue: { time: number; strike: number; push?: number; cable?: boolean }) {
    const { time, strike, push = 0, cable = false } = cue
    const age = time - strike
    const launch = ease(age, 0.17, 0.99)
    const pressure = 1 - ease(age, 0.22, 1.23)
    plate.position.copy(origin)
    plate.position.y += launch * 1.34 + push * 0.07
    plate.position.z -= launch * 1.22 + push * 0.14
    plate.rotation.set(-0.11 + launch * 1.59, -0.05 + push * 0.45 - launch * 0.31, launch * 0.62)
    pipe.scale.x = 0.55 + pressure * 0.45
    base.material.emissive.setHex(0x413aca)
    base.material.emissiveIntensity = 0.28 * pressure
    tether.visible = cable
    pool.visible = pressure > 0.01
    for (const [i, patch] of ripples.entries()) {
      const flow = (time * 0.94 + 0.613 * i) % 1
      patch.position.set(
        0.9 + Math.sin(i * 3.182) * (0.8 + 0.17 * push),
        0.03 + i * 0.001,
        lerp(1.38, -1.66, flow),
      )
      patch.scale.x = (0.12 + (i % 5) * 0.1) * (0.25 + pressure * 0.75)
      patch.scale.z = 0.2 + pressure * 0.24
    }
    wave.visible = age >= -0.14 && age <= 1.73
    if (!wave.visible) {
      lamp.intensity = 0
      return
    }
    const front = ease(age, -0.14, 0.38)
    const scatter = ease(age, 0.24, 1.37)
    lamp.intensity = 48 * (1 - scatter) * ease(age, 0.04, 0.18)
    for (const [i, bubble] of foam.entries()) {
      const seed = i * 2.399
      bubble.position.set(
        origin.x + Math.cos(seed) * (0.37 + front * 1.02 + scatter * 0.36),
        0.18 + Math.abs(Math.sin(seed)) * (0.1 + 0.75 * scatter),
        lerp(1.79, origin.z - 0.64, front) + Math.sin(seed) * (0.27 + 0.65 * scatter),
      )
      bubble.rotation.z = Math.sin(i * 1.31) * scatter
      bubble.scale.setScalar((0.12 + (i % 7) * 0.028) * (1 + 1.1 * front - 0.92 * scatter))
    }
  }
  return { root, update }
}

export function barrageCamera(
  camera: T.PerspectiveCamera,
  cue: { time: number; hit: number; beat: number },
) {
  const { time, hit, beat } = cue
  const drift = 0.18 * Math.sin(time * 1.06)
  const views = [
    { from: [4.7, 2.41, 5.5], aim: [0.4, 0.58, -0.28], fov: 47 },
    { from: [-4.7, 0.85, 3.14], aim: [-1.54, 0.52, 0.03], fov: 37 },
    { from: [4.07, 1.29, 4.3], aim: [0.68, 0.68, -0.42], fov: 43 },
    { from: [-3.6, 1.15, 3.89], aim: [-1.07, 0.79, -0.09], fov: 41 },
    { from: [3.62, 1.69, 3.85], aim: [0.52, 1.0, -0.67], fov: 41 },
  ]
  const view = views[beat]
  camera.up.set(0, 1, 0)
  camera.position.set(canyonX + view.from[0] + drift, view.from[1] + 0.12 * hit, view.from[2])
  camera.lookAt(canyonX + view.aim[0], view.aim[1], view.aim[2])
  camera.fov = view.fov
  camera.updateProjectionMatrix()
}
