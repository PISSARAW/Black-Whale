import { Mesh, TubeGeometry } from 'three'
import { casinoHisokaPerched } from '$lib/tour/casinoEncounterBlocking'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { buildUncoveredTserriednich } from '$lib/fighting/victory/tserriednichLikeness'
import { ease, eyeTarget, mix, peak, type Actor } from './actors'
import { mark } from './casino'
import { mouthAt } from './dialogue'
import { exchangePan, projectionStyle, revisedExchange } from './revisedExchange'
import { cinemaExchangeLens } from './cinemaExchange'
import { makeActivation } from './visionLook'
import { predictedLens, surpriseLens, trainingLens } from './continuationCamera'
import { flashback, thetaMoment } from './flashbacks'
import { posePrologue, type Prologue } from './prologueMotion'
import { point } from './stage'
import cue from './continuationCues.json'
import { groundPose } from './cinemaContact'

const perch = mark(casinoHisokaPerched)
export const CONTINUATION_DURATION = cue.duration
export const continuationDark = (t: number) => ease(t, 5.57, 5.65) * (1 - ease(t, 5.68, 5.74))

function hoodOf(actor: Actor) {
  const head = actor.rig.head
  const uncovered = buildUncoveredTserriednich(head)
  const pieces = head.children
    .filter(
      (mesh) =>
        mesh.name.startsWith('tserriednich-hood') ||
        mesh.name === 'tserriednich-sunglasses' ||
        (mesh instanceof Mesh &&
          mesh.geometry instanceof TubeGeometry &&
          mesh.geometry.parameters.radius === 0.012),
    )
    .map((mesh) => ({ mesh, at: mesh.position.clone(), tilt: mesh.rotation.x }))
  head.add(uncovered)
  uncovered.visible = false
  return { uncovered, pieces }
}

function moveHood(hood: ReturnType<typeof hoodOf>, pull: number) {
  hood.uncovered.visible = pull > 0.47
  for (const { mesh, at, tilt } of hood.pieces) {
    const cloth = mesh.name === 'tserriednich-hood' || mesh.name === ''
    mesh.visible = cloth ? pull < 0.995 : pull < 0.52
    mesh.position.copy(at)
    mesh.position.y += (cloth ? 0.11 : 0.09) * pull
    mesh.position.z -= (cloth ? 0.27 : 0.017) * pull
    mesh.rotation.x = tilt - (cloth ? 0.88 : 0.37) * pull
  }
}

function notice(s: Prologue, t: number) {
  posePrologue(s, 20 + t)
  if (t < 0.59) return
  const turns = ease(t, 0.67, 2.0)
  const breath = peak(t, [1.1, 1.49, 2.29])
  const lifts = ease(t, 1.52, 3.18)
  const closes = ease(t, 4.79, 5.39)
  s.prince.root.rotation.y = mix(1.51, -0.02, turns)
  s.prince.play(t, 'idle', (rig) => {
    rig.head.rotation.y -= 1.19 * turns - 0.29 * closes
    rig.head.rotation.x -= 0.36 * lifts - 0.41 * closes
    rig.figure.rotation.z += 0.1 * peak(t, [0.64, 1.05, 1.76])
    rig.figure.position.y -= 0.045 * breath
    rig.arms[1].rotation.x = -0.12 - 0.47 * breath
    s.prince.joints.elbows[1]!.rotation.x = -0.6 * breath
  })
  groundPose(s.prince, s.prince.root.position.y, { maxDrop: 0.08 })
  s.prince.face(t, { eye: 0.97 - 0.93 * closes, brow: 0.34, mouthPress: 0.26 })
  s.hisoka.root.visible = true
  s.hisoka.root.position.copy(perch)
  s.hisoka.root.rotation.y = casinoHisokaPerched.heading!
  s.hisoka.play(t, 'idle', (rig) => {
    rig.head.rotation.x += 0.19 + 0.07 * ease(t, 2.36, 3.6)
  })
  groundPose(s.hisoka, perch.y, { maxDrop: 0.08 })
  s.hisoka.face(t, { eye: 0.84, smile: 0.16 })
}

function thetaClock(t: number) {
  if (t >= cue.thetaReplay) {
    return (
      0.93 +
      mix(0.3, 0.76, ease(t, cue.thetaReplay, cue.thetaReplayShot)) +
      0.74 * ease(t, cue.thetaReplayShot, cue.forecast)
    )
  }
  return (
    mix(0, 0.76, ease(t, cue.theta, cue.thetaShot)) + 0.46 * ease(t, cue.thetaShot, cue.thetaReplay)
  )
}

export function predictionClock(t: number) {
  const start = cue.forecast
  const descend = 13.04
  if (t < descend) return mix(0, 0.27, (t - start) / (descend - start))
  if (t < cue.strike) return mix(0.27, 1.09, (t - descend) / (cue.strike - descend))
  return 1.09 + (t - cue.strike) * 0.66
}

function speaking(t: number) {
  return mouthAt('continuation', t, 'hisoka')
}

function liftHood(s: Prologue, t: number, body: Actor) {
  const hand = s.hisoka.joints.hands[0]
  const reaches = peak(t, [16.02, 16.79, 17.68])
  if (reaches <= 0) return
  s.hisoka.rig.figure.position.y -= 0.14 * reaches
  s.hisoka.rig.figure.rotation.x += 0.27 * reaches
  groundPose(s.hisoka, 1.6, { maxDrop: 0.06 })
  const grip = eyeTarget(body, 0.12).add(point(-0.05, 0, 0.06))
  reachHumanLimb(
    { root: s.hisoka.rig.arms[0], hinge: s.hisoka.joints.elbows[0], end: hand },
    grip,
    reaches * 0.94,
  )
}

function directFace(actor: Actor, t: number) {
  actor.face(t, {
    eye: 0.86,
    smile: 0.08 + 0.2 * ease(t, cue.hood, 18.08),
    gazeY: -0.018,
    jaw: speaking(t),
  })
}

export function preparePrediction(s: Prologue, cinema = false) {
  const hood = hoodOf(s.prince)
  const doubleHood = hoodOf(s.image)
  const ink = projectionStyle(s.image)
  const restore = () => {
    moveHood(hood, 0)
    moveHood(doubleHood, 0)
  }
  return {
    restore,
    frame(t: number, replay: boolean) {
      const pull = ease(t, cue.hood - 0.54, cue.hood + 0.1)
      moveHood(hood, replay ? 0 : pull)
      moveHood(doubleHood, replay ? pull : 0)
      const clock = predictionClock(t)
      revisedExchange(s, t, replay)
      ink(replay && t < 14.92)
      liftHood(s, t, replay ? s.image : s.prince)
      directFace(s.hisoka, t)
      if (cinema && replay && t >= 15.94 && t < 17.62) s.prince.root.visible = false
      const lens = cinema
        ? cinemaExchangeLens(s, t, replay)
        : (exchangePan(t, replay) ?? predictedLens(t, clock, replay))
      return { scene: s.scene, lens, foreseen: !replay, flash: 0 }
    },
  }
}

export function continuation(s: Prologue, prediction = preparePrediction(s), cinema = false) {
  const memory = flashback('theta')
  const activation = makeActivation()
  return (t: number) => {
    if (t >= cue.forecast) return prediction.frame(t, false)
    prediction.restore()
    if (t >= 5.01 && t < cue.theta) return activation(t)
    if (t < cue.theta) {
      notice(s, t)
      return { scene: s.scene, lens: surpriseLens(s, t), foreseen: false, flash: 0 }
    }
    const clock = thetaClock(t)
    thetaMoment(memory, clock, 2.65)
    memory.shooter.face(t, { eye: 0.86, brow: 0.18, jaw: mouthAt('continuation', t, 'theta') })
    const bang = t < cue.thetaReplay ? cue.thetaShot : cue.thetaReplayShot
    return {
      scene: memory.scene,
      lens:
        cinema && t > cue.theta + 0.56
          ? { at: point(1.99, 1.73, 0.59), to: point(1.73, 0.86, 3.89), fov: 57 }
          : t < cue.thetaReplay
            ? { at: point(1.77, 4.03, 3.42), to: point(1.74, 0.66, 3.83), fov: 55 }
            : trainingLens(clock),
      foreseen: t < cue.thetaReplay,
      flash: peak(t, [bang - 0.012, bang + 0.018, bang + 0.097]),
    }
  }
}
