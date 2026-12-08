import * as T from 'three'
import { drawExpressionFace } from '$lib/tour/expressions/faceRig'
import { EXPRESSION_REST } from '$lib/tour/expressions/types'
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
const opener = .79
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
  { until: mirrorCut, at: [.65, 1.49, 2.77], aim: [.19, 1.14, -.02], drift: [.20, .04, -.11], fov: 40 },
  { until: trackingCut, at: [pitX + .55, 1.52, pitZ + 1.88], aim: [pitX, 1.42, pitZ - 1.8], drift: [-.19, .07, -.46], fov: 37 },
  { until: shoeCut, at: [pitX - 1.11, 1.53, pitZ + 2.77], aim: [pitX - .09, 1.23, pitZ + .62], drift: [.32, -.05, -.91], fov: 41 },
  { until: monsterCut, at: [pitX + .77, .39, pitZ + 1.02], aim: [pitX, .14, pitZ + .18], drift: [-.16, .15, -.17], fov: 43 },
  { until: dropCut, at: [pitX + .40, 1.39, pitZ + 1.54], aim: [pitX + .29, 1.70, pitZ - .67], drift: [-.15, .08, -.23], fov: 45 },
  { until: 18.41, at: [pitX - .57, 2.92, pitZ + 2.88], aim: [pitX + .04, .63, pitZ + .12], drift: [-.10, .55, -.65], fov: 44 },
  { until: 20, at: [pitX + .26, 3.56, pitZ + .39], aim: [pitX, .01, pitZ], drift: [-.19, -.77, -.18], fov: 42 },
]

function cameraFrame(camera: T.PerspectiveCamera, time: number) {
  const index = Math.max(0, shots.findIndex(({ until }) => time < until))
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
  block(purple, { time: 20 + time, at: [-.64 - .20 * dismiss, .22 - .16 * dismiss], turn: .84 - 1.12 * dismiss,
    gesture: dismiss, jaw, mood: 'challenge' })
  block(yellow, { time: 20 + time, at: [.02, -.21], turn: -.25 * dismiss,
    gesture: .22 * dismiss, jaw: 0, mood: 'flustered' })
  block(pink, { time: 20 + time, at: [.64 + .31 * look, .24 - .08 * look], turn: -.94 + 2.14 * look,
    gesture: .15 * dismiss, jaw: 0, mood: 'friendly', stride: .38 * look })
  pink.cast.rig.head.rotation.y += .48 * look
}

function lure(stage: Staging, time: number, jaw: number) {
  const { pink, block } = stage
  const advance = smoothstep(time, trackingCut, 11.07)
  const stride = 1 - smoothstep(time, 10.08, 11.14)
  const lean = smoothstep(time, 9.18, 11.45)
  const freeze = smoothstep(time, 11.02, 11.33)
  block(pink, {
    time: 20 + time, at: [pitX - .09 + .12 * advance, pitZ + lerp(1.47, -.11, advance)],
    turn: lerp(2.44, 2.98, advance) - .55 * freeze, gesture: .17, jaw, mood: 'friendly', stride: .85 * stride,
  })
  pink.cast.rig.head.rotation.x += -.12 * (1 - lean) + .36 * freeze
  pink.cast.rig.head.rotation.y += -.49 * freeze
}

function frameMonster(graffino: ReturnType<typeof makeMangaGrafino>, time: number, jaw: number) {
  const rise = smoothstep(time, monsterCut - .2, 14.19)
  const brandish = smoothstep(time, 14.5, 15.72)
  const drawBack = smoothstep(time, 17.64, 18.71)
  graffino.root.position.x = pitX + .42 + .33 * drawBack
  graffino.root.position.y = -.16 + .26 * rise
  graffino.root.position.z = pitZ - .88 + .18 * rise - .51 * drawBack
  graffino.body.rotation.set(.16 - .24 * rise, -.21 + .30 * brandish, .03 * Math.sin(time * 4))
  graffino.head.rotation.set(-.04 + .14 * brandish - .12 * jaw, -.16 + .16 * brandish, .035 + .06 * jaw)
  graffino.arms.forEach(({ shoulder, elbow }, index) => {
    const sign = 2 * index - 1
    shoulder.rotation.set(.19 - (.31 + .28 * index) * rise, -.15 * sign, sign * (.10 + .45 * brandish))
    elbow.rotation.x = -.24 - .32 * brandish
  })
  const mouth = graffino.head.getObjectByName('intérieur-bouche')!
  mouth.scale.y = .365 * (1 + .21 * jaw)
}

function fall(stage: Staging, time: number, jaw: number) {
  const { pink, block, gestureHand } = stage
  const slip = smoothstep(time, 16.90, disappear)
  const y = Math.max(0, time - disappear)
  const drop = Math.min(2.35, 3.2 * y * y)
  const reach = slip * (1 - smoothstep(drop, .48, 1.05))
  block(pink, {
    time: 20 + time, at: [pitX + .025 - .14 * slip, pitZ - .11 + .16 * slip],
    turn: 1.85 - 1.43 * slip, gesture: .23 * slip, jaw, mood: 'flustered',
  })
  pink.cast.model.root.position.y -= drop
  pink.cast.rig.figure.rotation.x += .20 * slip - .42 * smoothstep(drop, .25, 1.24)
  pink.cast.rig.figure.rotation.z -= .20 * slip + .22 * smoothstep(drop, .36, 1.3)
  pink.cast.rig.head.rotation.x -= .36 * slip
  pink.cast.rig.legs[0].rotation.x -= .58 * slip
  pink.cast.rig.knees[1].rotation.x += .63 * slip
  pink.shadow.visible = drop < .04
  gestureHand(pink, 0, { target: [pitX - .6, 1.45 - drop, pitZ + .41], weight: reach, fingers: 'relaxed' })
  gestureHand(pink, 1, { target: [pitX + .49, 1.67 - drop, pitZ + .18], weight: reach, fingers: 'guard' })
  drawExpressionFace(pink.face, {
    ...EXPRESSION_REST, eye: 1 + .32 * slip, brow: .2 + .75 * slip, jaw: Math.max(jaw, .40 * slip),
  })
}

export function prepareTokyolandTrap(scene: T.Scene, camera: T.PerspectiveCamera, stage: Staging) {
  const set = makeTrapSet(scene)
  const graffino = makeMangaGrafino()
  graffino.root.position.set(pitX + .42, .0, pitZ - .88)
  graffino.root.scale.setScalar(.81)
  graffino.root.rotation.y = -.12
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
    stage.show(stage.pink, atPark || time >= trackingCut && (time < monsterCut || time >= dropCut))
    stage.show(stage.purple, atPark)
    stage.show(stage.yellow, atPark)
    const jaw = mouths.pink?.[frame] ?? 0
    if (atPark) argument(stage, time, mouths.purple?.[frame] ?? 0)
    else if (time >= dropCut) fall(stage, time, jaw)
    else if (time >= trackingCut && time < monsterCut) lure(stage, time, jaw)
    if (graffino.root.visible) frameMonster(graffino, time, mouths.graffino?.[frame] ?? 0)
    graffino.root.position.y -= 2.8 * smoothstep(aftermath, .09, 1.16)
    playPaint(set, time + aftermath)
    const sealed = smoothstep(aftermath, .24, 1.53)
    set.floor.paint.scale.setScalar(Math.max(.001, 1 - sealed))
    set.floor.light.intensity *= 1 - sealed
    cameraFrame(camera, time)
    return true
  }
}
