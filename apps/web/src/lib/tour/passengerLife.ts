import type { Circuit, Passenger } from './crowdFlow'
import { humanJointSlots, type HumanMotion } from '@black-whale/scene-kit/tour/humanAnimation'
import { clearView, type EncounterScene } from './npcEncounter'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { closestPointOnSegment } from '@black-whale/scene-kit/tour/geometry-math'
import type { Vector3 } from 'three'

const routines = {
  morning: { pace: 1.08, share: 0.86, activity: 'greet' },
  lunch: { pace: 1, share: 1, activity: 'wait' },
  afternoon: { pace: 0.94, share: 0.9, activity: 'talk' },
  evening: { pace: 0.83, share: 1, activity: 'talk' },
  night: { pace: 0.76, share: 0.32, activity: 'rest' },
} as const
export type Routine = keyof typeof routines
type Activity = (typeof routines)[Routine]['activity']
export interface Stop {
  partner?: number
  phase: number
  reply: boolean
  weight: number
  activity: Activity
}
export function routineAt(hour: number): Routine {
  if (hour < 6 || hour >= 22) return 'night'
  if (hour < 11.5) return 'morning'
  if (hour < 14) return 'lunch'
  if (hour < 18) return 'afternoon'
  return 'evening'
}
export function aboard(path: Circuit, index: number, routine: Routine) {
  // Keep the two members of a party on the same roster.
  const ticket = (path.seed + Math.floor(index / 2) * 37) % 100
  return ticket < 100 * routines[routine].share
}
export function paceOf(routine: Routine) {
  return routines[routine].pace
}
const ease = (n: number) => n * n * (3 - 2 * n)
const period = 20
const pause = 3.2
const ramp = 0.55

/** Integrate a trapezoidal speed profile. The dwell costs no distance and
 * the make-up speed keeps the offset bounded over arbitrarily many laps. */
export function partyClock(seconds: number, phase: number) {
  const local = (seconds + phase) % period
  const run = period - pause
  const rate = period / (run - ramp)
  let travel = 0
  if (local < ramp) travel = (local * local) / (2 * ramp)
  else if (local < run - ramp) travel = local - ramp / 2
  else if (local < run) travel = run - ramp - (run - local) ** 2 / (2 * ramp)
  else travel = run - ramp
  return { time: seconds - local + rate * travel + 1, progress: (local - run) / pause }
}
export const passengerSeed = (path: Circuit, index: number) =>
  (path.seed + index * 2654435761) >>> 0
export function routineStep(
  path: Circuit,
  index: number,
  frame: { seconds: number; routine: Routine },
) {
  const party = Math.floor(index / 2)
  const clock = partyClock(frame.seconds, ((path.seed % period) + party * 7.7) % period)
  const phase = clock.progress
  if (phase < 0) return { time: clock.time }
  const paired = party % 3 !== 1 && party * 2 + 1 < path.count
  const activity = routines[frame.routine].activity
  const stop: Stop = {
    partner: paired ? passengerSeed(path, index ^ 1) : undefined,
    phase,
    reply: index % 2 === 1,
    weight: ease(Math.min(1, phase * 5, (1 - phase) * 5)),
    activity: paired || activity === 'rest' ? activity : 'wait',
  }
  return { time: clock.time, stop }
}

interface SocialScene extends EncounterScene {
  from: Vector3
  to: Vector3
  pressure: boolean
  visitor?: Vec2
}
function interrupted(a: Passenger, b: Passenger, scene: SocialScene) {
  if (scene.room !== a.room) return false
  if (scene.pressure && Math.min(a.distance, b.distance) < 6) return true
  if (!scene.visitor) return false
  const at = closestPointOnSegment(scene.visitor, a.at, b.at)
  return Math.hypot(at[0] - scene.visitor[0], at[1] - scene.visitor[1]) < 0.52
}
function together(a: Passenger, b: Passenger, scene: SocialScene) {
  if (a.room !== b.room || !b.stop || Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 3)
    return false
  if (interrupted(a, b, scene)) return false
  scene.from.set(a.at[0], a.floor, a.at[1])
  scene.to.set(b.at[0], b.floor + 1.6, b.at[1])
  return clearView({ ...scene, room: a.room }, a.room, scene)
}
function face(person: Passenger, other: Passenger, weight: number) {
  const angle = Math.atan2(other.at[0] - person.at[0], other.at[1] - person.at[1]) - person.heading
  person.heading += weight * Math.atan2(Math.sin(angle), Math.cos(angle))
}
/** Only complete, drawn pairs exchange gestures. An unaccompanied stop is an idle. */
export function meet(people: Passenger[], scene: SocialScene) {
  let pairs = 0
  for (const person of people) {
    const stop = person.stop
    if (!stop || stop.partner === undefined || stop.activity === 'rest') continue
    const other = people.find((p) => p.seed === stop.partner && p.room === person.room)
    if (!other || !together(person, other, scene)) {
      stop.activity = 'rest'
      continue
    }
    const turn = stop.activity === 'wait' ? 0.42 : 1
    face(person, other, turn * stop.weight)
    if (!stop.reply) pairs++
  }
  return pairs
}

export function socialMotion(stop: Stop): HumanMotion {
  return (rig) => {
    const { weight, phase, reply, activity } = stop
    if (activity === 'rest') {
      rig.head.rotation.x += 0.18 * weight
      return
    }
    if (activity === 'wait') {
      rig.head.rotation.x += 0.3 * weight
      humanJointSlots(rig).elbows[0].rotation.x -= 1.1 * weight
      rig.arms[0].rotation.x -= 0.4 * weight
      return
    }
    const beat = Math.sin(Math.PI * Math.min(1, Math.max(0, phase * 2 - (reply ? 1 : 0))))
    const cue = weight * beat
    rig.head.rotation.x += 0.16 * cue
    rig.arms[1].rotation.x -= cue * (activity === 'greet' ? 1.3 : 0.55)
    humanJointSlots(rig).elbows[1].rotation.x -= cue * (activity === 'greet' ? 1.15 : 0.86)
    rig.arms[1].rotation.z += cue * 0.22
  }
}
