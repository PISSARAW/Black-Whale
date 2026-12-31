import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { placeKuroroFoot } from './kuroroFootPlacement'

const { clamp, lerp, smoothstep } = THREE.MathUtils
const start = 46.49

// Distance and speed through the push-off, quick escape, and slower steps down the lane.
const travel = [
  { time: start, distance: 0, speed: 0 },
  { time: 46.84, distance: 0.25, speed: 1.42 },
  { time: 47.29, distance: 1.17, speed: 2.62 },
  { time: 48.48, distance: 4.88, speed: 3.24 },
  { time: 49.14, distance: 6.75, speed: 2.25 },
  { time: 50.54, distance: 8.73, speed: 0.76 },
  { time: 52.33, distance: 9.45, speed: 0.33 },
  { time: 55.62, distance: 10.01, speed: 0.38 },
  { time: 56.63, distance: 10.73, speed: 1.42 },
  { time: 58.76, distance: 13.63, speed: 1.29 },
  { time: 59.93, distance: 14.49, speed: 0 },
]

type Step = { time: number; support: number; lift: number }
const steps: Step[] = [
  { time: 46.72, support: 0.25, lift: 0.057 },
  { time: 47.02, support: 0.21, lift: 0.073 },
  { time: 47.3, support: 0.171, lift: 0.089 },
  { time: 47.572, support: 0.153, lift: 0.085 },
  { time: 47.83, support: 0.146, lift: 0.095 },
  { time: 48.09, support: 0.145, lift: 0.084 },
  { time: 48.34, support: 0.155, lift: 0.091 },
  { time: 48.61, support: 0.174, lift: 0.087 },
  { time: 48.903, support: 0.2, lift: 0.083 },
  { time: 49.22, support: 0.284, lift: 0.079 },
  { time: 49.61, support: 0.431, lift: 0.07 },
  { time: 50.1, support: 0.56, lift: 0.066 },
  { time: 50.58, support: 0.66, lift: 0.063 },
  { time: 51.12, support: 0.72, lift: 0.062 },
  { time: 51.76, support: 0.72, lift: 0.073 },
  { time: 52.33, support: 0.7, lift: 0.067 },
  { time: 52.98, support: 0.75, lift: 0.063 },
  { time: 53.59, support: 0.73, lift: 0.075 },
  { time: 54.23, support: 0.74, lift: 0.067 },
  { time: 54.87, support: 0.75, lift: 0.069 },
  { time: 55.51, support: 0.49, lift: 0.055 },
  { time: 56.02, support: 0.34, lift: 0.059 },
  { time: 56.42, support: 0.29, lift: 0.072 },
  { time: 56.78, support: 0.25, lift: 0.077 },
  { time: 57.12, support: 0.24, lift: 0.082 },
  { time: 57.46, support: 0.24, lift: 0.084 },
  { time: 57.8, support: 0.24, lift: 0.078 },
  { time: 58.14, support: 0.25, lift: 0.081 },
  { time: 58.48, support: 0.27, lift: 0.077 },
  { time: 58.83, support: 0.33, lift: 0.067 },
  { time: 59.23, support: Infinity, lift: 0.049 },
  { time: 59.68, support: Infinity, lift: 0.032 },
]

function travelDistance(t: number) {
  const end = travel.at(-1)!
  const index = travel.findIndex((key) => key.time > t)
  if (index < 0) return end.distance
  if (index === 0) return 0
  const a = travel[index - 1]
  const b = travel[index]
  const duration = b.time - a.time
  const u = (t - a.time) / duration
  // Hermite interpolation gives continuous position and velocity at each change of pace.
  return (
    lerp(a.distance, b.distance, u * u * (3 - 2 * u)) +
    duration * u * (1 - u) * (a.speed * (1 - u) - b.speed * u)
  )
}

export function kuroroPathAt(t: number) {
  const distance = travelDistance(t)
  const drift = 0.85 * Math.sin(smoothstep(distance, 0, 8.5) * 2.23)
  return new THREE.Vector3(0.04 + drift, 0, -0.59 - distance)
}

function headingAt(t: number) {
  const pace = kuroroPathAt(t + 0.04).sub(kuroroPathAt(t - 0.04))
  const forwardYaw = pace.lengthSq() > 0.000001 ? Math.atan2(-pace.x, -pace.z) - Math.PI : -Math.PI
  return lerp(-1.48, forwardYaw, smoothstep(t, 46.55, 47.22))
}

function footAnchor(step: Step, side: number) {
  const midstance = step.time + Math.min(0.47 * step.support, 0.26)
  const yaw = headingAt(midstance)
  const width = (side === 0 ? -1 : 1) * 0.086
  const lead = step.time >= 59.23 ? 0.046 : 0.083
  const point = kuroroPathAt(midstance)
  point.add(new THREE.Vector3(width, 0.048, lead).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw))
  return { point, yaw, strikePitch: step.time < 49.28 ? 0.085 : -0.1 }
}

function footTrack(t: number, side: number, flight: number) {
  const initial = { time: 46.12, support: side === 0 ? 0.36 : 0.59, lift: 0 }
  const track = [initial, ...steps.filter((_, index) => index % 2 === side)]
  const index = track.findLastIndex((step) => step.time <= t)
  const current = track[Math.max(index, 0)]
  const next = track[Math.max(index, 0) + 1]
  const contact = footAnchor(current, side)
  const off = current.time + current.support
  if (!next || t <= off) {
    const roll =
      smoothstep(t, off - 0.095, off) * 0.32 +
      (1 - smoothstep(t, current.time, current.time + 0.055)) * contact.strikePitch
    contact.point.y += Math.max(0, roll) * 0.092
    return { ...contact, pitch: roll }
  }

  const phase = clamp((t - off) / (next.time - off), 0, 1)
  const u = smoothstep(phase, 0.11, 0.98)
  // The heel clears the ground behind the hips before the foot swings through.
  const recovery = smoothstep(phase, 0, 0.31) * (1 - smoothstep(phase, 0.31, 0.96))
  const destination = footAnchor(next, side)
  contact.point.lerp(destination.point, u)
  const swingHeight = recovery * next.lift + (1 - smoothstep(phase, 0, 0.62)) * 0.029
  // Lift both soles in the same beat. The pelvis rises with them to keep the knees low.
  contact.point.y += lerp(swingHeight, 0.126, flight)
  return {
    point: contact.point,
    yaw: lerp(contact.yaw, destination.yaw, u),
    pitch: lerp(lerp(0.32, destination.strikePitch, u) + 0.17 * recovery, 0.11, flight),
  }
}

function stepMotion(t: number) {
  const index = steps.findLastIndex((step) => step.time <= t)
  const current = steps[index]
  const next = steps[index + 1]
  const phase = next
    ? clamp((t - (current?.time ?? start)) / (next.time - (current?.time ?? start)), 0, 1)
    : 0
  const swing = Math.cos(Math.PI * (index + phase) - 0.2)
  const armWeight = 0.91 + 0.09 * Math.sin(t * 3.4)
  const run =
    smoothstep(t, 46.49, 47.28) * (1 - smoothstep(t, 49.03, 50.05)) +
    0.8 * smoothstep(t, 55.78, 56.88) * (1 - smoothstep(t, 58.68, 59.49))
  const moving = smoothstep(t, start, 46.95) * (1 - smoothstep(t, 59.38, 59.98))
  // Each aerial beat starts at toe-off and ends on the opposing foot's contact.
  const air =
    current && next && next.time > current.time + current.support
      ? clamp(
          (t - current.time - current.support) / (next.time - current.time - current.support),
          0,
          1,
        )
      : 0
  const flight = Math.sin(Math.PI * air) ** 2
  return { phase, swing: swing * armWeight, run, moving, flight }
}

export function animateKuroroRun(
  cast: CastModel,
  t: number,
  cues: { listen: number; check: number },
) {
  const { model } = cast
  const { phase, swing, run, moving, flight } = stepMotion(t)
  const push = smoothstep(t, 46.48, 47.02) * (1 - smoothstep(t, 47.42, 48.3))
  const brake = smoothstep(t, 49.1, 49.51) * (1 - smoothstep(t, 49.64, 50.16))
  const tilt = 0.065 * moving + 0.205 * run + 0.058 * push - 0.08 * brake
  model.root.position.copy(kuroroPathAt(t))
  model.root.rotation.y = headingAt(t) - 0.47 * cues.listen
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += tilt * 0.56
      rig.figure.position.z -= 0.14 * tilt
      rig.torso.rotation.x += tilt * 0.44
      rig.figure.rotation.z += (0.018 * swing + 0.025 * push) * moving
      rig.torso.rotation.y += -swing * (0.048 * run + 0.025 * moving) + 0.32 * cues.listen
      rig.arms[0].rotation.x += swing * (0.38 * run + 0.21 * moving) - 0.16 * push
      rig.arms[0].rotation.z -= 0.1 * run
      model.joints.elbows[0].rotation.x -= 0.39 * moving + 0.49 * run - 0.11 * swing * moving
      // The free arm drives the run while the other brings the cassette in against the ribs.
      rig.arms[1].rotation.set(
        -0.4 - 0.09 * swing * moving + 0.32 * run - 0.11 * cues.check,
        0.09 * run,
        0.19 - 0.12 * run,
      )
      model.joints.elbows[1].rotation.x = -1.08 - 0.36 * run + 0.14 * cues.listen
      rig.head.rotation.x +=
        -0.47 * (1 - moving) * (1 - cues.listen) - 0.62 * tilt + 0.23 * cues.check
      rig.head.rotation.y += 0.61 * cues.listen - 0.26 * cues.check
    },
  })
  settleOn(model.root, model.joints.feet)
  const compression = Math.sin(Math.PI * smoothstep(phase, 0, 0.58))
  model.root.position.y += (0.115 * flight - 0.023 * compression - 0.02) * run - 0.013 * moving
  cast.rig.legs.forEach((_, side) => placeKuroroFoot(cast, footTrack(t, side, flight), side))
}
