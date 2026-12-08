import * as T from 'three'
import { makeMangaGrafino } from '../models/manga-villains'
import { canyonX, makeCliffSet, summitY, summitZ } from './cleaners-cliff-set'
import type { Actor, block, gestureHand, Mouths, show } from './tokyoland'
import { run } from './tokyoland-chase'

type Staging = {
  red: Actor
  green: Actor
  blue: Actor
  yellow: Actor
  purple: Actor
  orange: Actor
  block: typeof block
  show: typeof show
  gestureHand: typeof gestureHand
}

export const canyonCut = 2.84
const banterCut = 5.04
const teamCut = 10.19
const silhouetteCut = 12.02
const redCut = 16.20
const lastCut = 18.72
const fps = 24
const { smoothstep } = T.MathUtils

type Shot = {
  until: number
  at: T.Vector3Tuple
  aim: T.Vector3Tuple
  drift: T.Vector3Tuple
  aimTravel?: number
  fov: number
}

const shots: Shot[] = [
  { until: banterCut, at: [3.9, 1.18, 11.9], aim: [-.04, .94, 8.12], drift: [-.65, .17, -5.3], aimTravel: -6.14, fov: 51 },
  { until: 7.72, at: [1.01, 1.48, -.82], aim: [-.16, 1.28, 1.60], drift: [.12, .03, -.08], fov: 40 },
  { until: teamCut, at: [-1.12, 1.48, -.92], aim: [.14, 1.25, 1.59], drift: [-.10, .02, -.08], fov: 40 },
  { until: silhouetteCut, at: [1.65, 1.62, 6.42], aim: [.10, 1.26, -.21], drift: [-.52, -.24, -.25], fov: 43 },
  { until: redCut, at: [.08, 1.05, 7.45], aim: [.10, 3.52, -4.65], drift: [.27, .16, -.72], fov: 45 },
  { until: lastCut, at: [1.61, 1.30, -1.89], aim: [.60, 1.47, -.06], drift: [-.11, -.025, .08], fov: 41 },
  { until: 20, at: [.41, 1.28, 6.97], aim: [.07, 3.72, -4.61], drift: [-.12, .10, -.20], fov: 43 },
]

function cameraAt(camera: T.PerspectiveCamera, time: number) {
  const index = shots.findIndex(({ until }) => time < until)
  const shot = shots[index]
  const since = index ? shots[index - 1].until : canyonCut
  const p = (time - since) / (shot.until - since)
  camera.position.set(canyonX + shot.at[0] + shot.drift[0] * p,
    shot.at[1] + shot.drift[1] * p, shot.at[2] + shot.drift[2] * p)
  camera.lookAt(canyonX + shot.aim[0], shot.aim[1], shot.aim[2] + p * (shot.aimTravel ?? 0))
  camera.fov = shot.fov
  camera.updateProjectionMatrix()
}

function arriving(stage: Staging, time: number, voice: Mouths, frame: number) {
  const clock = time - canyonCut
  run(stage.red, { x: canyonX + .64, z: 8.21, pace: -3.08, delay: 0, yaw: Math.PI - .12, phase: .12 },
    { time: 20 + time, clock, jaw: voice.red?.[frame] ?? 0, glance: -.18 })
  run(stage.green, { x: canyonX - .79, z: 9.52, pace: -3.11, delay: .04, yaw: Math.PI - .06, phase: -.23 },
    { time: 20 + time, clock, jaw: voice.green?.[frame] ?? 0, glance: .30 })
}

function banter(stage: Staging, time: number, voice: Mouths, frame: number) {
  const { purple, orange, block, gestureHand } = stage
  const tease = smoothstep(time, 5.09, 5.64) * (1 - smoothstep(time, 7.29, 7.85))
  const protest = smoothstep(time, 7.68, 8.10) * (1 - smoothstep(time, 9.75, 10.16))
  const pace = .17 * (1 - smoothstep(time, 5.85, 7.23))
  block(purple, { time: 60 + time, at: [canyonX - .74, 1.62], turn: 2.70 - .35 * tease,
    gesture: .94 * tease, stride: pace, jaw: voice.purple?.[frame] ?? 0, mood: 'challenge' })
  block(orange, { time: 60 + time, at: [canyonX + .53, 1.50], turn: -2.69 + .26 * protest,
    gesture: protest, stride: pace, jaw: voice.orange?.[frame] ?? 0, mood: 'challenge' })
  gestureHand(purple, 0, { target: [canyonX - .45, 1.34, 1.19], weight: .86 * tease, fingers: 'relaxed' })
  gestureHand(orange, 1, { target: [canyonX + .12, 1.45, 1.21], weight: .91 * protest, fingers: 'point' })
}

function muster(stage: Staging, time: number, jaw: number) {
  const forward = smoothstep(time, teamCut, silhouetteCut)
  const call = smoothstep(time, 13.72, 14.45) * (1 - smoothstep(time, 15.62, 16.15))
  const demand = smoothstep(time, 16.74, 17.25) * (1 - smoothstep(time, 18.49, 19.35))
  const team = [stage.yellow, stage.purple, stage.green, stage.red, stage.orange, stage.blue]
  team.forEach((actor, index) => {
    const x = [-3.06, -1.83, -.75, .53, 1.83, 3.09][index]
    const z = [.85, .58, .24, -.13, .41, .83][index]
    const red = actor === stage.red
    const position: [number, number] = [canyonX + x + Math.sign(x) * .23 * (1 - forward), z + 1.14 * (1 - forward)]
    stage.block(actor, { time: 60 + time, at: position, turn: Math.PI + x * .049 - .09 * demand * Number(red),
      gesture: red ? .41 * call + .60 * demand : .13 * forward,
      jaw: red ? jaw : 0, stride: .62 * (1 - forward), mood: 'challenge' })
    actor.cast.rig.head.rotation.x -= .49 * forward
    actor.cast.rig.head.rotation.z += .06 * Math.sin(time + index)
    actor.cast.rig.figure.rotation.x -= .065 * forward
  })
  stage.gestureHand(stage.red, 1, {
    target: [canyonX + .39, 1.74, -.72], weight: .76 * call + demand * .88, fingers: 'point',
  })
}

function villain(graffino: ReturnType<typeof makeMangaGrafino>, time: number) {
  const rise = smoothstep(time, 11.00, 13.38)
  graffino.root.position.set(.13, summitY - .29 + rise * .27, summitZ - .67 + rise * .57)
  graffino.head.rotation.x = .18 + .09 * smoothstep(time, 16.64, 18.06)
  graffino.head.rotation.y = Math.sin(time * 1.94) * .044
  graffino.arms.forEach(({ shoulder, elbow }, index) => {
    const side = index ? 1 : -1
    shoulder.rotation.z = side * (.25 + .22 * rise)
    elbow.rotation.x = -.43 - .09 * Math.sin(time * 2.7 + index)
  })
}

export function prepareCleanersCliff(scene: T.Scene, camera: T.PerspectiveCamera, stage: Staging) {
  const set = makeCliffSet(scene)
  const graffino = makeMangaGrafino()
  const clearSky = scene.background
  const parkFog = scene.fog
  const canyonSky = new T.Color(0xf4c6a9)
  const canyonFog = new T.Fog(0xe4b998, 20, 54)
  graffino.root.scale.setScalar(.91)
  set.add(graffino.root)

  function update(frame: number, mouths: Mouths) {
    const time = frame / fps
    const active = time >= canyonCut
    set.visible = active
    scene.background = active ? canyonSky : clearSky
    scene.fog = active ? canyonFog : parkFog
    stage.show(stage.blue, time >= teamCut)
    stage.show(stage.yellow, time >= teamCut)
    if (!active) return
    const banterShot = time >= banterCut && time < teamCut
    stage.show(stage.red, !banterShot)
    stage.show(stage.green, !banterShot)
    stage.show(stage.purple, time >= banterCut)
    stage.show(stage.orange, time >= banterCut)
    graffino.root.visible = time >= silhouetteCut
    if (time < banterCut) arriving(stage, time, mouths, frame)
    else if (banterShot) banter(stage, time, mouths, frame)
    else muster(stage, time, mouths.red?.[frame] ?? 0)
    if (graffino.root.visible) villain(graffino, time)
    cameraAt(camera, time)
  }
  return { update, graffino, set }
}
