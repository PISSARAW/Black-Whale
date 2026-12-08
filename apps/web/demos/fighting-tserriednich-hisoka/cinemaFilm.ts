import { Color, HemisphereLight, PointLight } from 'three'
import { ease, eyeTarget, peak } from './actors'
import cut from './cinemaCues.json'
import { makeCoda } from './cinemaCoda'
import { contactShadow } from './cinemaContact'
import { cinemaCaption, setCinemaVoice } from './cinemaVoices'
import { continuation, preparePrediction } from './continuation'
import before from './continuationCues.json'
import { divergence } from './divergence'
import { escape } from './escape'
import { prologueLens } from './prologueCamera'
import { posePrologue, type Prologue } from './prologueMotion'
import { point } from './stage'

export const CINEMA_DURATION = cut.duration
const CINEMA_FPS = 24

function exchangeClock(t: number, starts: number) {
  return 11 + (Math.round(t * CINEMA_FPS) - Math.ceil(starts * CINEMA_FPS)) / CINEMA_FPS
}

function cinemaLighting(s: Prologue) {
  s.scene.fog = s.scene.fog?.clone() ?? null
  if (s.scene.fog) s.scene.fog.color = new Color(0x2d2732)
  s.scene.add(new HemisphereLight(0xb9b4c3, 0x746255, 0.22))
  for (const [x, y, z, colour, intensity] of [
    [-3.67, 3.84, 1.41, 0xffcc93, 3.7],
    [-1.15, 3.57, -0.24, 0x88cecf, 5.4],
  ] as const) {
    const light = new PointLight(colour, intensity, 4.3, 1.7)
    light.position.set(x, y, z)
    s.scene.add(light)
  }
  const shadows = [s.prince, s.image, s.hisoka].map((body) => ({
    body,
    plane: contactShadow(s.scene, 0.92),
  }))
  return () => {
    for (const { body, plane } of shadows) {
      const at = body.root.position
      plane.visible = body.root.visible && at.y < 1.72
      plane.position.set(at.x, at.y + 0.022, at.z)
    }
  }
}

function opening(s: Prologue, t: number) {
  const moment = (t * 17.59) / cut.seat
  posePrologue(s, moment)
  const lens = prologueLens(s, moment)
  const alert = peak(t, [4.23, 5.06, 6.0])
  const listens = peak(t, [10.03, 10.53, 11.3])
  s.prince.rig.head.rotation.x += 0.19 * alert
  s.prince.rig.arms[1].rotation.x -= 0.18 * listens
  s.prince.joints.elbows[1]!.rotation.x -= 0.39 * listens
  if (t > 3.65 && t < 4.85) {
    const wound = eyeTarget(s.patrol[0], -0.12)
    lens.at = wound.clone().add(point(-0.92 + 0.15 * alert, 1.24, 0.52))
    lens.to = wound.clone().add(point(0.21, -0.13, 0.07))
    lens.fov = 47
  }
  return { scene: s.scene, lens, foreseen: false, flash: 0 }
}

function makeCuts(s: Prologue) {
  const prediction = preparePrediction(s, true)
  const entrance = continuation(s, prediction, true)
  const witness = divergence(s, prediction)
  const after = escape(s, prediction)
  const coda = makeCoda()
  return (t: number) => {
    if (t < cut.seat) return opening(s, t)
    if (t < cut.theta) return entrance(0.65 + ((t - cut.seat) * 5) / (cut.theta - cut.seat))
    if (t < cut.forecast) {
      const source =
        before.theta +
        ((t - cut.theta) * (before.forecast - before.theta)) / (cut.forecast - cut.theta)
      return entrance(source)
    }
    if (t < cut.replay) return prediction.frame(exchangeClock(t, cut.forecast), false)
    if (t < cut.memory) return prediction.frame(exchangeClock(t, cut.replay), true)
    if (t < cut.gaze) return witness(1 + ((t - cut.memory) * 11.35) / (cut.gaze - cut.memory))
    if (t < cut.hall) return after(4 + t - cut.gaze)
    return coda(t)
  }
}

export function makeCinemaFilm(s: Prologue) {
  const lighting = cinemaLighting(s)
  const frame = makeCuts(s)
  return (t: number) => {
    setCinemaVoice(t)
    const shot = frame(t)
    lighting()
    return shot
  }
}

export function cinemaTitle(t: number) {
  if (t >= cut.theta && t < cut.theta + 0.8) return 'ROOM 1004  ·  THETA'
  if (t >= cut.forecast && t < cut.forecast + 0.83) return 'TEN SECONDS AHEAD'
  if (t >= cut.replay && t < cut.replay + 0.72) return 'PRESENT'
  if (t >= cut.memory && t < cut.memory + 0.77) return 'ROOM 1004  ·  BENJAMIN'
  return ''
}

export function cinemaCutFlash(t: number) {
  return Math.max(
    peak(t, [18.56, 18.68, 18.8]),
    peak(t, [21.35, 21.49, 21.6]),
    peak(t, [23.74, 23.86, 23.98]),
    peak(t, [33.04, 33.16, 33.29]),
  )
}

export const cinemaFade = (t: number) =>
  Math.max(1 - ease(t, 0, 0.36), ease(t, 79.48, CINEMA_DURATION))
export const cinemaDialogue = cinemaCaption
