import type { Group, Object3D } from 'three'
import {
  creatureMovement,
  type CreatureCue,
  type CreatureId,
  type CreatureMotion,
} from './creatures'
import { bubbleBurst, reactionBeats } from './motionTiming'

type Cue = Pick<CreatureCue, 'motion' | 'pops' | 'action'>
type Pose = { x?: number; y?: number; z?: number; yaw?: number; pitch?: number; roll?: number }
type Gesture = (phase: number, arc: number, wave: number) => Pose

const gestures: Record<CreatureMotion, Gesture> = {
  lunge: (_phase, arc) => ({ z: arc * 0.53, pitch: arc * 0.19 }),
  hide: (_phase, arc) => ({ z: -arc * 0.65, yaw: -arc * 0.75 }),
  hop: (_phase, arc, wave) => ({ x: wave * arc * 0.46, y: Math.abs(wave) * arc * 0.36 }),
  bubbles: (_phase, arc) => ({ pitch: -arc * 0.11, z: -arc * 0.2 }),
  decoy: (_phase, arc) => ({ yaw: -arc * 0.11 }),
  hover: (_phase, arc, wave) => ({ y: arc * (0.25 + wave * 0.08), yaw: wave * arc * 0.37 }),
  flap: (_phase, arc, wave) => ({ y: arc * (0.39 + wave * 0.07), roll: wave * arc * 0.12 }),
  swim: (_phase, arc, wave) => ({ x: wave * arc * 0.34, yaw: wave * arc * 0.49, y: arc * 0.11 }),
  swarm: (_phase, arc, wave) => ({ x: wave * arc * 0.24, y: arc * 0.2, yaw: wave * arc * 0.35 }),
  pack: (_phase, arc) => ({ z: arc * 0.27 }),
  heal: (_phase, arc) => ({ y: arc * 0.2 }),
  gesture: (_phase, arc, wave) => ({ pitch: wave * arc * 0.13, yaw: arc * 0.28 }),
  still: () => ({}),
  faint: (_phase, arc) => ({ roll: arc * 1.24 }),
  stun: (_phase, arc, wave) => ({ roll: wave * arc * 0.18 }),
  sing: (_phase, arc, wave) => ({ y: arc * 0.1, roll: wave * arc * 0.12 }),
}

const animated =
  /^(head|armor-head|eye|arm-(left|right)|leg(?:-front|-back)?-(left|right)|tail|jaw|mouth|club|letter|bubble|(?:flutter|fin)-(left|right)|pincer-(left|right)|segment|swarm-member|pack-member|decoy|rat|jelly|bounce|worker-insect|aura-thread|dodgeball|generation-crest)$/
const turn = Math.PI * 2

function smooth(from: number, to: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

function pulse(phase: number, rise: number, peak: number, release: number) {
  return smooth(rise, peak, phase) * (1 - smooth(peak, release, phase))
}

function restPose(object: Object3D) {
  const position = object.position.clone()
  const rotation = object.rotation.clone()
  const scale = object.scale.clone()
  const visible = object.visible
  return () => {
    object.position.copy(position)
    object.rotation.copy(rotation)
    object.scale.copy(scale)
    object.visible = visible
  }
}

export function createCreatureMotion(model: Group, id: CreatureId) {
  const profile = creatureMovement[id]
  const resetModel = restPose(model)
  const joints: {
    object: Object3D
    reset: () => void
    side: number
    offset: number
    index: number
  }[] = []
  const count = new Map<string, number>()
  model.traverse((object) => {
    if (object === model || !animated.test(object.name)) return
    const name = object.name === 'bubble' ? `bubble-${object.userData.color}` : object.name
    const index = count.get(name) ?? 0
    count.set(name, index + 1)
    const side = name.endsWith('left') ? -1 : 1
    const offset = name.includes('back') ? -side : side
    joints.push({ object, reset: restPose(object), side, offset, index })
  })

  function reset() {
    resetModel()
    for (const joint of joints) joint.reset()
  }

  function poseBody(pose: Pose, gain = 1) {
    model.position.x += (pose.x ?? 0) * gain
    model.position.y += (pose.y ?? 0) * gain
    model.position.z += (pose.z ?? 0) * gain
    model.rotation.x += (pose.pitch ?? 0) * gain
    model.rotation.y += (pose.yaw ?? 0) * gain
    model.rotation.z += (pose.roll ?? 0) * gain
  }

  function articulation(motion: CreatureMotion, angle: number, strength: number, gait = false) {
    const wave = Math.sin(angle)
    for (const { object, side, offset, index } of joints) {
      const name = object.name
      if (name.startsWith('leg-') && gait) {
        object.rotation.x += wave * offset * strength * 0.6
      } else if (name.startsWith('arm-')) {
        object.rotation.x += wave * side * strength * (gait ? 0.38 : 0.16)
        if (motion === 'gesture' || motion === 'heal') object.rotation.z -= side * strength * 0.27
      } else if (
        name.startsWith('flutter-') &&
        (motion === 'flap' || motion === 'swarm' || motion === 'hover')
      ) {
        object.rotation.y += side * wave * strength * 0.92
      } else if (name.startsWith('fin-') && motion === 'swim') {
        object.rotation.y += side * wave * strength * 0.42
      } else if (name === 'tail') {
        object.rotation.y += wave * strength * (motion === 'swim' ? 0.72 : 0.29)
      } else if (name === 'head') {
        object.rotation.x += wave * strength * 0.12
        object.rotation.y += Math.cos(angle * 0.5) * strength * 0.13
      } else if (name === 'jaw' || name === 'mouth') {
        if (motion === 'sing' || motion === 'gesture' || motion === 'lunge') {
          object.rotation.x += Math.abs(wave) * strength * 0.19
        }
      } else if (name === 'segment') {
        const ripple = Math.sin(angle - index * 0.76)
        object.position.x += ripple * strength * 0.13
        object.rotation.y += ripple * strength * 0.12
      } else if (name.startsWith('pincer-')) {
        object.rotation.y += side * Math.abs(wave) * strength * 0.34
      } else if (name === 'swarm-member' || name === 'worker-insect' || name === 'pack-member') {
        const step = Math.sin(angle - index * 1.26) * strength
        object.position.y += name === 'pack-member' ? Math.abs(step) * 0.085 : step * 0.18
        object.position.z += step * (name === 'pack-member' ? 0.19 : 0.1)
      } else if (name === 'jelly' || name === 'bounce') {
        object.scale.y *= 1 + wave * strength * 0.12
      }
    }
  }

  function idle(seconds: number) {
    reset()
    const angle = seconds * profile.cadence * turn
    const strength = profile.amplitude * 0.28
    const wave = Math.sin(angle)
    const floating = ['hover', 'flap', 'swarm', 'swim'].includes(profile.idle)
    poseBody({ y: floating ? 0.13 + wave * 0.08 : 0, yaw: wave * 0.07 }, strength)
    if (!floating) model.scale.y *= 1 + wave * strength * 0.045
    articulation(profile.idle, angle, strength)
    for (const { object } of joints) if (object.name === 'bubble') object.visible = false
  }

  function locomote(phase: number) {
    reset()
    if (phase <= 0 || phase >= 1) return
    const motion = profile.locomotion
    const strength = Math.sin(phase * Math.PI) * profile.amplitude
    const angle = ((phase * profile.cueDuration) / 1000) * profile.cadence * turn
    poseBody(gestures[motion](phase, strength, Math.sin(angle)))
    const grounds =
      motion === 'lunge' || motion === 'gesture' || motion === 'pack' || motion === 'hide'
    if (grounds) model.position.z += Math.sin(phase * turn) * strength * 0.2
    articulation(motion, angle, strength, grounds)
  }

  function fieldStride({ stride, speed, alert }: { stride: number; speed: number; alert: boolean }) {
    reset()
    const angle = stride * 9.5
    const gait = Math.min(1, speed / 1.3)
    const running = Math.max(0, Math.min(1, (speed - 1.5) / 1.35))
    const lift = id === 'puffball' ? 0.31 + running * 0.15 : 0.055 + running * 0.075
    poseBody({ y: Math.abs(Math.sin(angle)) * gait * lift, pitch: running * 0.15 })
    articulation(alert ? 'lunge' : profile.locomotion, angle, gait * (0.68 + running * 0.48), true)
    for (const { object } of joints) {
      if (object.name === 'bubble') object.visible = false
      if (alert && object.name === 'jaw') object.rotation.x += 0.34
    }
  }

  function react({ motion, action, pops }: Cue) {
    const beats = reactionBeats(motion, action, pops)
    const impacts = beats.filter(({ kind }) => kind === 'impact' || kind === 'surge')
    const wings = beats.filter(({ kind }) => kind === 'wing')
    const steps = beats.filter(({ kind }) => kind === 'step')
    return (phase: number) => {
      reset()
      if (phase <= 0 || phase >= 1) return
      const envelope = Math.sin(phase * Math.PI)
      const strength = envelope * profile.amplitude
      const angle = ((phase * profile.cueDuration) / 1000) * profile.cadence * turn
      const contact = impacts.reduce(
        (peak, beat) =>
          Math.max(peak, pulse(phase, beat.phase - 0.11, beat.phase, beat.phase + 0.14)),
        0,
      )
      const anticipation = pulse(phase, 0.02, 0.23, 0.44)
      const fall = pulse(phase, 0.29, 0.66, 0.96)
      const collapseDecoy = motion === 'faint' && id === 'rat'
      const horseEscape = motion === 'bubbles' && pops ? pulse(phase, 0.54, 0.78, 0.99) : 0
      if (!collapseDecoy) {
        const arc = motion === 'faint' ? fall : motion === 'lunge' ? contact : envelope
        if (action === 'ricochet' || action === 'catch-ricochet') {
          const next = impacts.findIndex((beat) => phase < beat.phase)
          const previous = next === 0 ? 0 : impacts.at(next < 0 ? -1 : next - 1)!.phase
          const finish = next < 0 ? 1 : impacts[next]!.phase
          const hop = (phase - previous) / (finish - previous)
          const side = next % 2 === 0 ? 1 : -1
          model.position.x += side * Math.sin(hop * Math.PI) * strength * 0.62
          if (next >= 0 || action === 'ricochet')
            model.position.y += Math.sin(hop * Math.PI) * strength * 0.46
          else model.scale.y *= 1 - fall * 0.2
        } else poseBody(gestures[motion](phase, arc * profile.amplitude, Math.sin(angle)))
        if (motion === 'lunge') model.position.z -= anticipation * 0.1
        if (motion === 'stun' || action === 'elastic-impact') model.scale.y *= 1 - contact * 0.18
      }
      if (horseEscape) poseBody({ z: -0.5, yaw: -0.91 }, horseEscape * profile.amplitude)
      articulation(
        motion,
        angle,
        strength,
        motion === 'lunge' || motion === 'pack' || motion === 'hide' || horseEscape > 0,
      )
      if (action === 'teleport-self' || action === 'teleport-target') {
        model.visible = phase < 0.41 || phase > 0.48
        model.position.x += (phase < 0.43 ? -0.24 : 0.38) * strength
      }
      if (action === 'drop-from-tree') model.position.y += pulse(phase, 0.03, 0.28, 0.6) * 0.48
      if (action === 'box-dart') model.position.x += Math.sin(phase * turn * 2) * strength * 0.24
      if (action === 'burrow') model.position.y -= fall * 0.28
      if (action === 'generation-shift') model.scale.multiplyScalar(1 - fall * 0.22)

      for (const { object, side, index } of joints) {
        const name = object.name
        if (name.startsWith('flutter-') && wings.length) {
          const downbeat = wings.reduce(
            (peak, beat) =>
              Math.max(peak, pulse(phase, beat.phase - 0.06, beat.phase, beat.phase + 0.065)),
            0,
          )
          object.rotation.y += side * downbeat * profile.amplitude * 0.62
        }
        if (name === 'pack-member' && steps.length) {
          const step = steps[index % steps.length]!.phase
          object.position.z += pulse(phase, step - 0.1, step, step + 0.2) * profile.amplitude * 0.2
        }
        if (name === 'bubble') {
          object.visible =
            motion === 'bubbles' &&
            phase > 0.1 + index * 0.07 &&
            (object.userData.color !== pops || phase < bubbleBurst(index))
          object.position.y += strength * (0.17 + index * 0.17)
          object.position.z += strength * (0.11 + index * 0.2)
          object.scale.multiplyScalar(0.82 + smooth(0.12, 0.4, phase) * 0.29)
        } else if (name === 'club' && action === 'swing-club') {
          object.rotation.x += anticipation * 0.95 - contact * 1.2
        } else if (name === 'head' && action === 'guard-mole') {
          object.rotation.y += strength * 0.67
        } else if (name === 'jaw' && action === 'exorcise') {
          object.rotation.x += contact * 0.48
        } else if (name === 'eye' && action === 'wink' && index === 0) {
          object.scale.y *= 1 - pulse(phase, 0.27, 0.45, 0.63) * 0.87
        } else if (name === 'decoy') {
          if (motion === 'decoy') object.rotation.y += strength * 0.7
          if (collapseDecoy) object.rotation.z -= fall * 1.18
        } else if (name === 'rat' && collapseDecoy) {
          object.rotation.z += fall * 0.95
        } else if (name === 'armor-head' && motion === 'decoy') {
          object.rotation.y += Math.sin(angle) * strength * 0.25
        } else if (name === 'aura-thread') {
          object.visible = action === 'aura-thread' && phase > 0.21 && phase < 0.81
        } else if (name === 'dodgeball') {
          const flight = smooth(0.49, 0.79, phase)
          object.visible = action === 'dodgeball-throw' && phase > 0.15 && phase < 0.83
          object.position.z += flight * 1.15
          object.position.y += Math.sin(flight * Math.PI) * 0.31
        } else if (name === 'generation-crest') {
          object.visible = action === 'generation-shift' && phase > 0.48
          object.scale.multiplyScalar(0.45 + smooth(0.48, 0.8, phase) * 0.55)
        } else if (name === 'letter' && action === 'deliver-letter') {
          const release = pulse(phase, 0.44, 0.72, 0.98)
          object.position.y -= release * 0.33
          object.position.z += release * 0.42
        } else if (name === 'pack-member' && action === 'fuse-devils') {
          if (index !== 1) {
            object.position.x *= 1 - fall
            object.visible = phase < 0.55 || phase > 0.82
          } else object.scale.multiplyScalar(1 + fall * 0.42)
        } else if (name === 'pack-member' && action === 'flank') {
          object.position.x *= 1 + strength * 0.5
        } else if (name.startsWith('arm-')) {
          if (action === 'dodgeball-throw')
            object.rotation.x += side * anticipation * 1.35 - contact * 0.87
          if (action === 'massage') object.rotation.x += Math.sin(angle * 2 + side) * strength * 0.4
          if (action === 'serve-dish') object.rotation.x -= strength * 0.64
        }
      }
    }
  }

  return { reset, idle, locomote, react, fieldStride, duration: profile.cueDuration }
}
