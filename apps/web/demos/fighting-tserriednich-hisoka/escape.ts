import { PointLight, type Vector3 } from 'three'
import { casinoHisokaOnFloor, casinoPrinceClear } from '$lib/tour/casinoEncounterBlocking'
import { CASINO_STAIR_ROOM } from '$lib/tour/casinoLayout'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import type { DoorGroupWithAnimators } from '$lib/tour/doorView'
import type { AnimatedDoor } from '$lib/tour/doorAnimator'
import { ease, eyeTarget, filmActor, mix, peak, type Actor } from './actors'
import { mark } from './casino'
import { preparePrediction } from './continuation'
import previous from './continuationCues.json'
import split from './divergenceCues.json'
import cue from './escapeCues.json'
import { addSpiral, spiralShot } from './escapeSpiral'
import { terraceHeight, type Prologue } from './prologueMotion'
import { casinoOrigin, point, surfaces } from './stage'
import { mouthAt } from './dialogue'
import { fallenGear, stageBody } from './props'
import { filmCorridor } from './filmCorridor'
import { groundPose, lockStride, stepPath, travelYaw } from './cinemaContact'

export const ESCAPE_DURATION = cue.duration
const carry = previous.forecast + split.duration - split.replay
const clear = mark(casinoPrinceClear)

export const escapeFade = (t: number) => ease(t, cue.black, 19.93)

const westAisle = stepPath(
  [
    clear,
    point(-2.13, 0, 0.32),
    point(-2.56, 0, 1.1),
    point(-2.56, 0, 2.35),
    point(-2.56, 0, 4.56),
  ],
  ({ x, z }) => terraceHeight(x, z),
)
const hallPath = stepPath(
  [
    point(-0.91, 0, 19.32),
    point(-0.94, 0, 20.47),
    point(-0.94, 0, 21.42),
    point(-0.94, 0, 23.2),
    point(-0.57, 0, 24.02),
    point(0.58, 0, 24.25),
    point(2.35, 0, 24.25),
  ],
  (at) => (at.z >= 21 ? 0 : terraceHeight(at.x, at.z)),
)

const attackerMark = mark(casinoHisokaOnFloor)
const attackerExit = stepPath(
  [attackerMark, attackerMark.clone().add(point(0, 0, -2.55))],
  ({ x, z }) => terraceHeight(x, z),
)

function address(actor: Actor, t: number) {
  const lifts = ease(t, cue.look + 0.15, 3.96)
  const notices = ease(t, 4.19, 4.52)
  const returns = ease(t, 5.45, 6.04)
  actor.rig.head.rotation.x -= 0.23 * lifts - 0.15 * notices + 0.06 * returns
  actor.rig.head.rotation.y += 0.43 * notices * (1 - returns)
  actor.rig.figure.rotation.y += 0.1 * notices * (1 - returns)
  actor.face(t, {
    eye: 0.88 - 0.16 * notices,
    gaze: 0.039 * notices * (1 - returns),
    gazeY: 0.036 * lifts - 0.041 * notices,
    smile: 0.17 - 0.09 * notices,
    jaw: t < 4.04 ? mouthAt('continuation', carry + t, 'hisoka') : mouthAt('escape', t, 'hisoka'),
  })
}

function gazeLens(s: Prologue, t: number) {
  const eyes = eyeTarget(s.hisoka, 0.01)
  const push = ease(t, cue.look, cue.reverse)
  return {
    at: eyes.clone().add(point(1.18 - 0.23 * push, 0.044, 0.7 - 0.03 * push)),
    to: eyes.clone().add(point(0, -0.032, 0)),
    fov: 32 - 4 * push,
  }
}

function counterLens(s: Prologue, t: number) {
  const drift = ease(t, cue.reverse, cue.retreat)
  const eyeline = eyeTarget(s.prince, -0.12)
  const holdsBreath = peak(t, [cue.reverse, 5.84, cue.retreat + 0.06])
  s.prince.rig.head.rotation.y -= 0.18 * holdsBreath
  s.prince.rig.head.rotation.x -= 0.17 * holdsBreath
  s.prince.rig.figure.rotation.z += 0.046 * holdsBreath
  s.prince.rig.arms[1].rotation.x -= 0.25 * holdsBreath
  s.prince.joints.elbows[1]!.rotation.x -= 0.51 * holdsBreath
  return {
    at: eyeline.clone().add(point(-1.32 + 0.1 * drift, -0.08, -0.52 - 0.43 * drift)),
    to: eyeline,
    fov: 35 + 3 * drift,
  }
}

function strideClock(distance: number) {
  return (distance / WALK_STRIDE_METRES) * WALK_STRIDE_SECONDS
}

function retreat(s: Prologue, t: number) {
  const slip = ease(t, cue.retreat, cue.hall + 0.04)
  const rise = ease(t, cue.retreat, cue.retreat + 0.47)
  const distance = slip * westAisle.length
  const at = westAisle.sample(distance)
  const hurry = ease(t, 7.1, 7.92)
  const heading = travelYaw(westAisle, distance, -1.36)
  s.prince.root.position.copy(at)
  s.prince.root.rotation.y = mix(-1.35, heading, ease(t, cue.retreat, cue.retreat + 0.7))
  s.prince.play(t, 'walk', {
    strideClock: strideClock(distance),
    motion: (rig) => {
      rig.head.rotation.y -= 0.78 * rise * (1 - ease(t, 7.81, 8.44))
      rig.figure.rotation.x += 0.11 * rise + 0.19 * hurry
      rig.figure.position.y -= 0.052 * hurry
      rig.arms[1].rotation.x = -0.27 - 0.21 * hurry
      s.prince.joints.elbows[1].rotation.x = -0.37 - 0.24 * hurry
    },
  })
  lockStride(s.prince, distance, { track: westAisle, step: 0.55, running: true })
  const follow = ease(t, cue.retreat, cue.hall)
  return {
    at: point(-2.92 + 1.04 * follow, 2.74 + 0.1 * follow, -0.57 + 3.05 * follow),
    to: at.clone().add(point(0.12, 0.94, 0.31)),
    fov: 39 + 11 * follow,
  }
}

function moveThroughDoor(actor: Actor, t: number) {
  const p = Math.max(0, Math.min(1, (t - cue.door + 0.08) / (cue.spiral - cue.door + 0.08)))
  const distance = hallPath.length * p
  const at = hallPath.sample(distance)
  actor.root.position.copy(at)
  actor.root.position.y =
    (hallPath.sample(distance - 0.25).y + at.y + hallPath.sample(distance + 0.25).y) / 3
  actor.root.rotation.y = travelYaw(hallPath, distance, actor.root.rotation.y)
  actor.play(t, 'walk', {
    strideClock: strideClock(distance),
    motion: (rig) => {
      rig.figure.rotation.x += 0.14
      rig.figure.position.y -= 0.044
      rig.arms[1].rotation.x = -0.26
    },
  })
  lockStride(actor, distance, { track: hallPath, step: 0.66, running: true })
  return at
}

function hallLens(at: Vector3, t: number) {
  if (t < cue.crossing) {
    const track = ease(t, cue.hall, cue.crossing)
    return {
      at: point(-0.61 - 0.31 * track, 1.48 + 0.14 * track, 17.49 + 1.57 * track),
      to: at.clone().add(point(-0.1, 1.08, 0.44)),
      fov: 51,
    }
  }
  const track = ease(t, cue.crossing, cue.spiral)
  return {
    at: point(
      -0.63 + 0.15 * track,
      1.53 + 0.21 * track,
      22.01 + 2.24 * ease(t, cue.crossing, cue.crossing + 0.83),
    ),
    to: at.clone().add(point(0.28, 0.91 - 0.54 * track, 0.2)),
    fov: mix(53, 65, track),
  }
}

function secureDoor(s: Prologue) {
  const group = s.scene.getObjectByName('doors-' + s.id) as DoorGroupWithAnimators
  const door = group.animatedDoors!.find((candidate) => Math.abs(candidate.center[1] - 51) < 0.2)!
  group.children[0]!.onBeforeRender = () => undefined
  return door
}

function swingDoor(door: AnimatedDoor, t: number) {
  const open = ease(t, cue.door - 0.61, cue.door + 0.36)
  const shuts = ease(t, cue.crossing + 0.67, cue.spiral + 0.33)
  for (const leaf of door.leaves) {
    leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * open * (1 - shuts)
  }
}

function lightPassage(s: Prologue) {
  for (const [x, y, z, colour, power] of [
    [-0.5, 2.74, 19.55, 0xe9bc8d, 5.5],
    [-1.2, 2.54, 23.05, 0xadc9e2, 14],
    [1.45, 1.78, 23.65, 0xfab270, 8],
  ] as const) {
    const bulb = new PointLight(colour, power, 5.5, 1.8)
    bulb.position.set(x, y, z)
    s.scene.add(bulb)
  }
}

function dressHall(s: Prologue) {
  for (const [index, x, z, yaw, pose] of [
    [2, -2.26, 23.3, 1.85, 'sit'],
    [3, 0.13, 22.45, 0.17, 'front'],
    [4, -0.4, 25.18, 1.63, 'back'],
  ] as const) {
    const fallen = filmActor('royal-patrol-2', s.scene, {
      room: s.id,
      extra: 'royal-patrol-exit-' + index,
      guard: true,
      pose: pose === 'sit' ? 'seated' : 'idle',
    })
    stageBody(fallen, { at: [x, 0, z], yaw, pose })
    fallenGear(s.scene, fallen, 0)
  }
}

function dressExit(s: Prologue) {
  const door = secureDoor(s)
  s.scene.add(surfaces(CASINO_STAIR_ROOM, casinoOrigin))
  addSpiral(s.scene)
  lightPassage(s)
  dressHall(s)
  return door
}

function exposure(t: number) {
  return 0.4 - 0.25 * ease(t, cue.hall, cue.spiral)
}

function escapeLens(s: Prologue, door: AnimatedDoor, t: number) {
  if (t < cue.look) return null
  if (t < cue.reverse) return gazeLens(s, t)
  if (t < cue.retreat) return counterLens(s, t)
  if (t < cue.hall) return retreat(s, t)
  swingDoor(door, t)
  s.key.intensity = exposure(t)
  if (t < cue.spiral) return hallLens(moveThroughDoor(s.prince, t), t)
  return spiralShot(s.prince, t)
}

function walksAway(s: Prologue, t: number) {
  const moves = attackerExit.length * ease(t, 6.77, 8.81)
  s.hisoka.root.rotation.y = mix(1.62, Math.PI, ease(t, 6.41, 7.03))
  s.hisoka.root.position.copy(attackerExit.sample(moves))
  s.hisoka.play(t, 'walk', {
    strideClock: strideClock(moves),
    motion: (rig) => {
      rig.head.rotation.x += 0.04
    },
  })
  lockStride(s.hisoka, moves, { track: attackerExit, weight: ease(t, 6.81, 7.12) })
  groundPose(s.hisoka, s.hisoka.root.position.y, { weight: 0, maxDrop: 0 })
}
export function escape(s: Prologue, prediction = preparePrediction(s)) {
  const corridor = filmCorridor()
  const door = dressExit(s)
  const lastExchange = (6.4 - 1.09) / 0.66 + previous.strike
  return (t: number) => {
    if (t >= cue.hall && t < cue.door - 0.08) return corridor(t - cue.hall)
    const beat = Math.min(carry + t, lastExchange)
    const frame = prediction.frame(beat, true)
    if (t >= cue.look) address(s.hisoka, t)
    if (t >= 6.41 && t < cue.hall) walksAway(s, t)
    const lens = escapeLens(s, door, t)
    return { ...frame, lens: lens ?? frame.lens }
  }
}
