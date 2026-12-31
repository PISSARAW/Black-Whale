import * as T from 'three'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { makeMangaGrafino } from '../models/manga-villains'
import type { Actor, block, gestureHand, Mouths, show } from './tokyoland'
import { makeTrapSet, pitX, pitZ, playPaint } from './tokyoland-trap-set'

type Staging = {
  pink: Actor
  purple: Actor
  yellow: Actor
  block: typeof block
  show: typeof show
  gestureHand: typeof gestureHand
}

const { smoothstep, lerp } = T.MathUtils
const fps = 24
const opener = 0.79
const mirrorCut = 4.29
const trackingCut = 7.08
const shoeCut = 10.71
const monsterCut = 13.42
const dropCut = 16.54
const disappear = 18.19

type Shot = {
  at: T.Vector3Tuple
  aim: T.Vector3Tuple
  drift: T.Vector3Tuple
  fov: number
  until: number
}

const shots: Shot[] = [
  {
    until: mirrorCut,
    at: [0.65, 1.49, 2.77],
    aim: [0.19, 1.14, -0.02],
    drift: [0.2, 0.04, -0.11],
    fov: 40,
  },
  {
    until: trackingCut,
    at: [pitX + 0.55, 1.52, pitZ + 1.88],
    aim: [pitX, 1.42, pitZ - 1.8],
    drift: [-0.19, 0.07, -0.46],
    fov: 37,
  },
  {
    until: shoeCut,
    at: [pitX - 1.11, 1.53, pitZ + 2.77],
    aim: [pitX - 0.09, 1.23, pitZ + 0.62],
    drift: [0.32, -0.05, -0.91],
    fov: 41,
  },
  {
    until: monsterCut,
    at: [pitX + 0.77, 0.39, pitZ + 1.02],
    aim: [pitX, 0.14, pitZ + 0.18],
    drift: [-0.16, 0.15, -0.17],
    fov: 43,
  },
  {
    until: dropCut,
    at: [pitX + 0.4, 1.39, pitZ + 1.54],
    aim: [pitX + 0.29, 1.7, pitZ - 0.67],
    drift: [-0.15, 0.08, -0.23],
    fov: 45,
  },
  {
    until: 18.41,
    at: [pitX - 0.57, 2.92, pitZ + 2.88],
    aim: [pitX + 0.04, 0.63, pitZ + 0.12],
    drift: [-0.1, 0.55, -0.65],
    fov: 44,
  },
  {
    until: 20,
    at: [pitX + 0.26, 3.56, pitZ + 0.39],
    aim: [pitX, 0.01, pitZ],
    drift: [-0.19, -0.77, -0.18],
    fov: 42,
  },
]

function cameraFrame(camera: T.PerspectiveCamera, time: number) {
  const index = Math.max(
    0,
    shots.findIndex(({ until }) => time < until),
  )
  const shot = shots[index]
  const since = index ? shots[index - 1].until : opener
  const p = (time - since) / (shot.until - since)
  camera.position.set(
    shot.at[0] + shot.drift[0] * p,
    shot.at[1] + shot.drift[1] * p,
    shot.at[2] + shot.drift[2] * p,
  )
  camera.lookAt(...shot.aim)
  camera.fov = shot.fov
  camera.updateProjectionMatrix()
}

function argument(stage: Staging, time: number, jaw: number) {
  const { pink, purple, yellow, block } = stage
  const dismiss = smoothstep(time, 1.02, 1.53) * (1 - smoothstep(time, 3.18, 3.96))
  const look = smoothstep(time, 2.52, 3.93)
  block(purple, {
    time: 20 + time,
    at: [-0.64 - 0.2 * dismiss, 0.22 - 0.16 * dismiss],
    turn: 0.84 - 1.12 * dismiss,
    gesture: dismiss,
    jaw,
    mood: 'challenge',
  })
  block(yellow, {
    time: 20 + time,
    at: [0.02, -0.21],
    turn: -0.25 * dismiss,
    gesture: 0.22 * dismiss,
    jaw: 0,
    mood: 'flustered',
  })
  block(pink, {
    time: 20 + time,
    at: [0.64 + 0.31 * look, 0.24 - 0.08 * look],
    turn: -0.94 + 2.14 * look,
    gesture: 0.15 * dismiss,
    jaw: 0,
    mood: 'friendly',
    stride: 0.38 * look,
  })
  pink.cast.rig.head.rotation.y += 0.48 * look
}

function lure(stage: Staging, time: number, jaw: number) {
  const { pink, block } = stage
  const advance = smoothstep(time, trackingCut, 11.07)
  const stride = 1 - smoothstep(time, 10.08, 11.14)
  const lean = smoothstep(time, 9.18, 11.45)
  const freeze = smoothstep(time, 11.02, 11.33)
  block(pink, {
    time: 20 + time,
    at: [pitX - 0.09 + 0.12 * advance, pitZ + lerp(1.47, -0.11, advance)],
    turn: lerp(2.44, 2.98, advance) - 0.55 * freeze,
    gesture: 0.17,
    jaw,
    mood: 'friendly',
    stride: 0.85 * stride,
  })
  pink.cast.rig.head.rotation.x += -0.12 * (1 - lean) + 0.36 * freeze
  pink.cast.rig.head.rotation.y += -0.49 * freeze
}

function frameMonster(graffino: ReturnType<typeof makeMangaGrafino>, time: number, jaw: number) {
  const rise = smoothstep(time, monsterCut - 0.2, 14.19)
  const brandish = smoothstep(time, 14.5, 15.72)
  const drawBack = smoothstep(time, 17.64, 18.71)
  graffino.root.position.x = pitX + 0.42 + 0.33 * drawBack
  graffino.root.position.y = -0.16 + 0.26 * rise
  graffino.root.position.z = pitZ - 0.88 + 0.18 * rise - 0.51 * drawBack
  graffino.body.rotation.set(0.16 - 0.24 * rise, -0.21 + 0.3 * brandish, 0.03 * Math.sin(time * 4))
  graffino.head.rotation.set(
    -0.04 + 0.14 * brandish - 0.12 * jaw,
    -0.16 + 0.16 * brandish,
    0.035 + 0.06 * jaw,
  )
  graffino.arms.forEach(({ shoulder, elbow }, index) => {
    const sign = 2 * index - 1
    shoulder.rotation.set(
      0.19 - (0.31 + 0.28 * index) * rise,
      -0.15 * sign,
      sign * (0.1 + 0.45 * brandish),
    )
    elbow.rotation.x = -0.24 - 0.32 * brandish
  })
  const mouth = graffino.head.getObjectByName('intérieur-bouche')!
  mouth.scale.y = 0.365 * (1 + 0.21 * jaw)
}

function fall(stage: Staging, time: number, jaw: number) {
  const { pink, block, gestureHand } = stage
  const slip = smoothstep(time, 16.9, disappear)
  const y = Math.max(0, time - disappear)
  const drop = Math.min(2.35, 3.2 * y * y)
  const reach = slip * (1 - smoothstep(drop, 0.48, 1.05))
  block(pink, {
    time: 20 + time,
    at: [pitX + 0.025 - 0.14 * slip, pitZ - 0.11 + 0.16 * slip],
    turn: 1.85 - 1.43 * slip,
    gesture: 0.23 * slip,
    jaw,
    mood: 'flustered',
  })
  pink.cast.model.root.position.y -= drop
  pink.cast.rig.figure.rotation.x += 0.2 * slip - 0.42 * smoothstep(drop, 0.25, 1.24)
  pink.cast.rig.figure.rotation.z -= 0.2 * slip + 0.22 * smoothstep(drop, 0.36, 1.3)
  pink.cast.rig.head.rotation.x -= 0.36 * slip
  pink.cast.rig.legs[0].rotation.x -= 0.58 * slip
  pink.cast.rig.knees[1].rotation.x += 0.63 * slip
  pink.shadow.visible = drop < 0.04
  gestureHand(pink, 0, {
    target: [pitX - 0.6, 1.45 - drop, pitZ + 0.41],
    weight: reach,
    fingers: 'relaxed',
  })
  gestureHand(pink, 1, {
    target: [pitX + 0.49, 1.67 - drop, pitZ + 0.18],
    weight: reach,
    fingers: 'guard',
  })
  drawExpressionFace(pink.face, {
    ...EXPRESSION_REST,
    eye: 1 + 0.32 * slip,
    brow: 0.2 + 0.75 * slip,
    jaw: Math.max(jaw, 0.4 * slip),
  })
}

export function prepareTokyolandTrap(scene: T.Scene, camera: T.PerspectiveCamera, stage: Staging) {
  const set = makeTrapSet(scene)
  const graffino = makeMangaGrafino()
  graffino.root.position.set(pitX + 0.42, 0.0, pitZ - 0.88)
  graffino.root.scale.setScalar(0.81)
  graffino.root.rotation.y = -0.12
  set.root.visible = false
  graffino.root.visible = false
  scene.add(graffino.root)

  return (frame: number, mouths: Mouths, aftermath = 0) => {
    const time = frame / fps
    if (time < opener) {
      set.root.visible = false
      graffino.root.visible = false
      return false
    }
    const atPark = time < mirrorCut
    set.root.visible = !atPark
    graffino.root.visible = time >= monsterCut
    stage.show(
      stage.pink,
      atPark || (time >= trackingCut && (time < monsterCut || time >= dropCut)),
    )
    stage.show(stage.purple, atPark)
    stage.show(stage.yellow, atPark)
    const jaw = mouths.pink?.[frame] ?? 0
    if (atPark) argument(stage, time, mouths.purple?.[frame] ?? 0)
    else if (time >= dropCut) fall(stage, time, jaw)
    else if (time >= trackingCut && time < monsterCut) lure(stage, time, jaw)
    if (graffino.root.visible) frameMonster(graffino, time, mouths.graffino?.[frame] ?? 0)
    graffino.root.position.y -= 2.8 * smoothstep(aftermath, 0.09, 1.16)
    playPaint(set, time + aftermath)
    const sealed = smoothstep(aftermath, 0.24, 1.53)
    set.floor.paint.scale.setScalar(Math.max(0.001, 1 - sealed))
    set.floor.light.intensity *= 1 - sealed
    cameraFrame(camera, time)
    return true
  }
}
