import type { PerspectiveCamera, WebGLRenderer } from 'three'
import { ease, face } from '../cast'
import { arc } from '../passage'
import {
  bookHand,
  eyes,
  frame,
  hallStage,
  mix,
  playHall,
  shoulderWipe,
  stepTo,
  v,
  wineGlass,
  type Hall,
} from './banquetActingStage'

export const duration = 11.5
const first = 3.06
const second = 6.32

function melodyFrame(t: number, camera: PerspectiveCamera, stage: Hall) {
  const near = ease(0.1, 2.75, t)
  const head = eyes(stage.intro.melody)
  frame(camera, {
    at: head.clone().add(v(-0.76 + 0.5 * near, -0.08 + 0.13 * near, -0.79 - 0.42 * near)),
    aim: head.clone().add(v(0.17 + 0.41 * near, -0.17 + 0.055 * near, -0.02 - 0.14 * near)),
    fov: 38 + 5 * near,
  })
}

function kingFrame(t: number, camera: PerspectiveCamera, stage: Hall) {
  const { nasubi } = stage
  const starts = ease(first + 0.34, first + 1.16, t)
  const watches = ease(first + 0.91, second - 0.32, t)
  nasubi.head.rotation.y += 0.07 + 0.82 * watches
  nasubi.head.rotation.x -= 0.026 + 0.09 * starts
  face(nasubi, {
    t: t + 2.27,
    look: 0.18 + 0.6 * starts,
    details: {
      eye: 0.68 + 0.22 * watches,
      brow: 0.13 + 0.21 * watches,
      mouthPress: 0.07 + 0.12 * watches,
    },
  })
  const head = eyes(nasubi)
  frame(camera, {
    at: head.clone().add(v(-0.42 + 1.21 * watches, -0.09 - 0.035 * watches, 1.56 - 0.45 * watches)),
    aim: head.add(v(0.11 - 0.59 * watches, -0.19 + 0.16 * starts, -0.12)),
    fov: 33 + 7 * watches,
  })
}

function exitActs(t: number, { twins, keeney }: Hall) {
  const clock = t - second
  const reveal = ease(0.9, 1.85, clock)
  const cuff = arc(clock, [0.28, 0.69, 1.07, 1.52])
  const points = arc(clock, [1.18, 1.72, 2.34, 2.85])
  keeney.root.position.set(8.82 + 0.21 * reveal, 0, -15.39 + 0.3 * reveal)
  keeney.root.rotation.y = mix(-0.85, -0.36, reveal)
  keeney.head.rotation.y += 0.48 * reveal
  keeney.head.rotation.x += 0.2 * cuff - 0.055 * points
  bookHand(keeney, 0, { at: keeney.root.localToWorld(v(0.19, 0.93, 0.28)), amount: cuff * 0.93 })
  bookHand(keeney, 1, {
    at: keeney.root.localToWorld(v(0.37 + 0.21 * points, 0.93 + 0.17 * points, 0.3)),
    yaw: 1.33,
    amount: Math.max(cuff * 0.65, points * 0.98),
    point: true,
  })
  face(keeney, {
    t: t + 7,
    look: 0.61 * points,
    details: { brow: 0.18 + 0.16 * points, mouthPress: 0.17 },
  })
  for (const [index, who] of [twins.kacho, twins.fugetsu].entries()) {
    stepTo(who, clock, {
      from: v(7.71 - 0.57 * index, 0, -16.05 + 0.23 * index),
      to: v(11.1 - 0.22 * index, 0, -15.94 + 0.15 * index),
      start: 1.43 + 0.38 * index,
      end: 5.02 + 0.14 * index,
      facing: 0.52,
    })
  }
}

function exitFrame(t: number, camera: PerspectiveCamera, stage: Hall) {
  const clock = t - second
  const drift = ease(0, 4.7, clock)
  const cross = ease(1.78, 3.62, clock)
  const aim = eyes(stage.keeney)
    .add(v(-0.02, -0.23, 0))
    .lerp(v(9.69, 1.1, -15.91), cross)
  frame(camera, {
    at: v(7.37 + 0.52 * drift, 1.55 - 0.2 * drift, -15.03 + 0.13 * drift),
    aim,
    fov: 44 + 10 * cross,
  })
}

export function build(renderer: WebGLRenderer, source: PerspectiveCamera) {
  const stage = hallStage()
  const camera = source.clone()
  const wipe = shoulderWipe(renderer)
  const glass = wineGlass()
  glass.root.position.set(-0.59, 1.68, -22.46)
  stage.scene.add(glass.root)
  return (t: number) => {
    playHall(t, stage)
    if (t < first) melodyFrame(t, camera, stage)
    else if (t < second) kingFrame(t, camera, stage)
    else {
      exitActs(t, stage)
      exitFrame(t, camera, stage)
    }
    renderer.render(stage.scene, camera)
    wipe(ease(first - 0.41, first + 0.41, t), false)
    wipe(ease(second - 0.45, second + 0.45, t), true)
  }
}
