import { roomActivity, localGesture } from './roomActivity'
import type { Space } from '@black-whale/scene-kit/tour/types'
import type { Object3D, Vector3 } from 'three'
import { clearView, Encounter, type EncounterScene } from './npcEncounter'
import type { Apparition } from './apparitions'
import type {
  AnimatedHuman,
  HumanMotion,
  HumanPose,
} from '@black-whale/scene-kit/tour/humanAnimation'
import { tourTemperament } from '@black-whale/scene-kit/tour/expressions/temperament'

const styles = {
  watch: { reach: 6, sweep: 0.48, tilt: 0.02, dip: 0.035 },
  assess: { reach: 5, sweep: 0.28, tilt: 0.07, dip: 0.085 },
  welcome: { reach: 4, sweep: 0.17, tilt: 0.04, dip: 0.19 },
  quiet: { reach: 3.5, sweep: 0.21, tilt: 0.12, dip: 0.06 },
}
type Style = keyof typeof styles
type Human = NonNullable<Apparition['human']>
const roles: Partial<Record<Human['role'], Style>> = {
  guard: 'watch',
  'nen-guard': 'watch',
  hunter: 'assess',
  fighter: 'assess',
  steward: 'welcome',
}

function eligible(seen: Apparition) {
  if (seen.kind !== 'avatar' || seen.hidden || !seen.human) return false
  if (seen.human.needled || seen.human.firstPerson || seen.human.role === 'silent-majority')
    return false
  return seen.id.startsWith('dining-visit-') || /^cast:[^:]+$/.test(seen.id)
}

/** Reuse the posted identity. No catalogue lookup or new appearance in the ship. */
export function presenceProfile(seen: Apparition) {
  if (!eligible(seen) || !seen.human) return
  const identity = seen.human.identity ?? seen.id
  let seed = 0
  for (const letter of identity) seed = (seed * 31 + letter.charCodeAt(0)) >>> 0
  const temperament = tourTemperament(identity)
  return {
    room: seen.spaceId,
    style: roles[seen.human.role] ?? ('quiet' as Style),
    phase: (seed % 997) / 997,
    period: 7 + (seed % 41) * 0.1,
    side: seed % 2 ? 1 : -1,
    gain: temperament.intensity * (temperament.bodyResponse ?? 1),
  }
}
type Profile = NonNullable<ReturnType<typeof presenceProfile>>
function smooth(x: number) {
  const u = Math.min(1, Math.max(0, x))
  return u * u * (3 - 2 * u)
}
function beat(t: number, start: number, end: number) {
  return smooth((t - start) / 0.07) * smooth((end - t) / 0.09)
}

/** Front cone in local space. Neither a person behind the actor nor one on the next floor draws a glance. */
function attention(root: Object3D, camera: Vector3, reach: number) {
  const x = camera.x - root.position.x,
    z = camera.z - root.position.z
  const distance = Math.hypot(x, z)
  const angle = Math.atan2(x, z) - root.rotation.y
  const yaw = Math.atan2(Math.sin(angle), Math.cos(angle))
  const height = camera.y - root.position.y - 1.6
  const weight =
    smooth((reach - distance) / 1.5) *
    smooth((1.45 - Math.abs(yaw)) / 0.65) *
    smooth(1.6 - Math.abs(height)) *
    smooth(distance / 0.55)
  return {
    weight,
    yaw: Math.max(-0.74, Math.min(0.74, yaw)),
    pitch: -Math.atan2(height, Math.max(1.6, distance)),
  }
}

const encounters = new WeakMap<Object3D, Encounter>()
export function forgetVisitor(root: Object3D) {
  encounters.delete(root)
}
export function encounterFor(
  root: Object3D,
  profile: Profile,
  input: { scene: EncounterScene; camera: Vector3; seconds: number },
) {
  let encounter = encounters.get(root)
  if (!encounter) {
    encounter = new Encounter()
    encounters.set(root, encounter)
  }
  const obs = attention(root, input.camera, styles[profile.style].reach)
  if (
    obs.weight > 0 &&
    !clearView(input.scene, profile.room, { from: root.position, to: input.camera })
  )
    obs.weight = 0
  return encounter.update(profile.style, { seconds: input.seconds, ...obs })
}

interface Take {
  room?: Space
  reaction?: ReturnType<typeof encounterFor>
  seconds: number
  pose: HumanPose
  camera: Vector3
}

/** Sample from the visual clock only. The animation rig resets these joints before each take. */
export function presenceMotion(
  profile: Profile,
  root: Object3D,
  take: Take,
): HumanMotion | undefined {
  if (!['idle', 'guard', 'seated', 'walk'].includes(take.pose)) return
  const style = styles[profile.style]
  const time = take.seconds / profile.period + profile.phase
  const t = time - Math.floor(time)
  const look = take.reaction ?? attention(root, take.camera, style.reach)
  const walking = take.pose === 'walk'
  const gain = profile.gain * (walking ? 0.36 : 1)
  const glance = look.weight * (take.reaction ? 1 : 1 - beat(t, 0.6, 0.87))
  const scan = profile.side * style.sweep * (beat(t, 0.07, 0.36) - 0.66 * beat(t, 0.56, 0.91))
  const turn = gain * (scan * (1 - glance) + look.yaw * glance)
  const nod = beat(t, 0.29, 0.46)
  const breath = Math.sin(time * Math.PI * 4)
  return (rig: AnimatedHuman) => {
    rig.head.rotation.y += turn * 0.8
    rig.head.rotation.x +=
      gain *
      (glance * look.pitch + style.dip * nod + (take.reaction?.nod ?? 0) * 0.22 + breath * 0.018)
    rig.head.rotation.z += gain * style.tilt * profile.side * beat(t, 0.14, 0.52)
    rig.torso.rotation.y += turn * 0.2
    if (walking) return
    rig.torso.rotation.x += gain * (0.012 * breath + 0.22 * style.dip * nod)
    if (take.pose !== 'idle') return
    if (take.room)
      localGesture(rig, roomActivity(take.room), gain * (1 - glance) * beat(t, 0.48, 0.83))
    const arm = rig.arms[profile.side > 0 ? 1 : 0]
    arm.rotation.x -= gain * 0.12 * beat(t, 0.22, 0.57)
    arm.rotation.z += profile.side * gain * 0.045 * breath
  }
}
