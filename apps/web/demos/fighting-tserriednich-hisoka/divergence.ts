import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { ease, eyeTarget, filmActor, mix, peak } from './actors'
import { preparePrediction } from './continuation'
import before from './continuationCues.json'
import cue from './divergenceCues.json'
import { benjaminMoment, flashback, type Flashback } from './flashbacks'
import type { Prologue } from './prologueMotion'
import { point } from './stage'
import { mouthAt } from './dialogue'
import { groundPose, lockStride, stepPath } from './cinemaContact'

export const DIVERGENCE_DURATION = cue.duration

function replayTime(t: number) {
  return before.forecast + t - cue.replay
}

export function divergenceChapter(t: number) {
  return t >= cue.benjamin && t < cue.replay ? 'BENJAMIN  ·  ROOM 1004' : ''
}

function makeMemory() {
  const room = flashback('benjamin')
  const salkov = filmActor('salkov', room.scene, { room: room.id, guard: true })
  const patrol = [-0.72, 0.66].map((x, index) => {
    const soldier = filmActor('royal-patrol-1', room.scene, {
      room: room.id,
      extra: 'benjamin-escort-' + index,
      guard: true,
    })
    soldier.root.position.set(x, 0, 9.93)
    soldier.root.rotation.y = -Math.PI / 2
    return soldier
  })
  salkov.root.position.set(-4.72, 0, 7.48)
  salkov.root.rotation.y = 0.61
  return { ...room, salkov, patrol }
}

type Memory = ReturnType<typeof makeMemory>
const witnessTrack = stepPath([point(-4.72, 0, 7.48), point(-3.84, 0, 8.04)], () => 0)

function witness(room: Memory, t: number) {
  const look = ease(t, cue.shot - 0.12, cue.shot + 0.45)
  const moves = ease(t, 5.27, 5.95)
  const presses = ease(t, 5.81, 6.18)
  const distance = witnessTrack.length * moves
  room.salkov.root.position.copy(witnessTrack.sample(distance))
  room.salkov.root.rotation.y = 1.0
  room.salkov.play(t, 'idle', (rig) => {
    rig.head.rotation.x += 0.24 * look + 0.15 * moves
    rig.head.rotation.y += 0.32 * (1 - look) - 0.24 * moves
    rig.figure.position.y -= 0.58 * moves
    rig.figure.rotation.x += 0.35 * presses
    rig.arms[0].rotation.x -= 0.71 * moves
    rig.legs[0].rotation.x -= 1.01 * moves
    rig.legs[1].rotation.x -= 0.84 * moves
    rig.knees[0].rotation.x += 1.47 * moves
    rig.knees[1].rotation.x += 1.26 * moves
  })
  lockStride(room.salkov, distance, {
    track: witnessTrack,
    step: 0.47,
    weight: (1 - presses) * ease(t, 5.28, 5.49),
  })
  groundPose(room.salkov, 0, { body: true })
  if (presses > 0) {
    const grip = room.copy.rig.figure.localToWorld(point(0.14, 1.06, 0.083))
    reachHumanLimb(
      {
        root: room.salkov.rig.arms[0],
        hinge: room.salkov.joints.elbows[0]!,
        end: room.salkov.joints.hands[0]!,
      },
      grip,
      presses,
    )
    room.copy.rig.head.rotation.x -= 0.045 * presses
  }
  room.salkov.face(t, {
    eye: 0.9,
    brow: 0.29 * look,
    gazeY: -0.03 * look,
    mouthPress: 0.25,
    jaw: mouthAt('benjamin', t, 'salkov'),
  })
}

function memoryClock(t: number) {
  if (t <= cue.shot) return 0.76 * ease(t, cue.benjamin, cue.shot)
  return 0.76 + 1.17 * ease(t, cue.shot, cue.witness) + 0.91 * ease(t, cue.jamb, cue.replay)
}

function lowerArm(room: Flashback, t: number) {
  const relax = ease(t, cue.shot + 0.79, cue.witness + 0.3)
  room.shooter.rig.arms[1].rotation.x += 1.2 * relax
  room.shooter.joints.elbows[1].rotation.x -= 0.32 * relax
  room.shooter.rig.head.rotation.x += 0.22 * relax
}

function executionLens(t: number) {
  const draw = ease(t, cue.benjamin, cue.shot)
  const down = ease(t, cue.shot + 0.05, cue.witness)
  return {
    at: point(
      -0.34 - 1.15 * draw - 0.57 * down,
      1.55 + 0.09 * draw - 0.31 * down,
      6.52 + 0.09 * draw,
    ),
    to: point(-3.09, 1.23 - 0.53 * down, 8.61),
    fov: 39 + 9 * down,
  }
}

function witnessLens(room: Memory, t: number) {
  const eyes = eyeTarget(room.salkov, -0.2)
  const drift = ease(t, cue.witness, cue.jamb)
  return {
    at: point(-4.58 + 0.3 * drift, 1.14 + 0.15 * drift, 6.93 - 0.06 * drift),
    to: eyes.clone().lerp(point(-3.1, 0.35, 8.69), 0.52),
    fov: 45,
  }
}

function revealLens(t: number) {
  const slide = ease(t, cue.jamb, cue.reveal + 1.22)
  const settle = ease(t, cue.reveal + 1.55, cue.replay)
  return {
    at: point(-0.82 - 2.01 * slide + 0.1 * settle, 1.87 + 0.05 * slide, 6.06 + 0.14 * settle),
    to: point(-3.13 - 0.39 * slide, 1.06 - 0.03 * slide, 8.77 - 0.04 * settle),
    fov: mix(40, 50, slide),
  }
}

function memoryLens(room: Memory, t: number) {
  if (t < cue.witness) return executionLens(t)
  if (t < cue.jamb) return witnessLens(room, t)
  return revealLens(t)
}

function blockRealPrince(room: Memory, t: number) {
  room.prince.root.visible = t >= cue.jamb
  room.prince.root.position.set(-3.49, 0, 9.55)
  groundPose(room.prince, 0)
}

function salkovAside(room: Memory, t: number) {
  const offers = ease(t, 1.33, 2.95)
  room.shooter.root.visible = false
  room.copy.root.visible = false
  room.prince.root.visible = true
  room.prince.root.position.set(-3.75, 0, 8.24)
  room.prince.root.rotation.y = -2.2
  room.salkov.root.position.set(-4.72, 0, 7.48)
  room.salkov.root.rotation.y = 0.91
  room.prince.play(t, 'idle', (rig) => {
    rig.head.rotation.x += 0.19
    rig.arms[1].rotation.x -= 0.47 * offers
  })
  room.prince.face(t, { eye: 0.89, brow: 0.2, jaw: mouthAt('benjamin', t, 'prince') })
  room.salkov.play(t, 'idle', (rig) => {
    rig.head.rotation.x += 0.13 * offers
    rig.arms[1].rotation.x -= 0.62 * offers
    room.salkov.joints.elbows[1].rotation.x = -0.8 * offers
  })
  room.salkov.face(t, { eye: 0.91, brow: 0.31 * offers })
  return { at: point(-3.45, 1.73, 5.86), to: point(-4.21, 1.46, 7.95), fov: 44 }
}

function memoryShot(room: Memory, t: number) {
  benjaminMoment(room, memoryClock(t))
  blockRealPrince(room, t)
  lowerArm(room, t)
  witness(room, t)
  const prelude = t < cue.shot - 0.22
  room.shooter.root.visible = !prelude
  for (const soldier of room.patrol) {
    soldier.root.visible = !prelude
    soldier.play(t, 'idle')
  }
  return {
    scene: room.scene,
    lens: prelude ? salkovAside(room, t) : memoryLens(room, t),
    foreseen: false,
    flash: peak(t, [cue.shot - 0.019, cue.shot + 0.011, cue.shot + 0.102]),
  }
}

export function divergence(s: Prologue, prediction = preparePrediction(s)) {
  const memory = makeMemory()
  return (t: number) => {
    if (t < cue.benjamin) return prediction.frame(before.duration + t, false)
    if (t < cue.replay) return memoryShot(memory, t)
    return prediction.frame(replayTime(t), true)
  }
}
