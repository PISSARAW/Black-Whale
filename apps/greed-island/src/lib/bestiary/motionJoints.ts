import type { Object3D } from 'three'
import type { CreatureCue, CreatureMotion } from './creatures'
import { bubbleBurst, pulse, smooth, type reactionBeats } from './motionTiming'

export type Joint = {
  object: Object3D
  reset: () => void
  side: number
  offset: number
  index: number
}

type Articulation = {
  motion: CreatureMotion
  angle: number
  wave: number
  strength: number
  gait?: boolean
}

export type ReactionFrame = Pick<CreatureCue, 'motion' | 'action' | 'pops'> & {
  phase: number
  angle: number
  strength: number
  contact: number
  anticipation: number
  fall: number
  collapseDecoy: boolean
  amplitude: number
}

const articulatedGroups = /^(leg|arm|flutter|fin|pincer)-/
const flyMotions: CreatureMotion[] = ['flap', 'swarm', 'hover']
const jawMotions: CreatureMotion[] = ['sing', 'gesture', 'lunge']

function moveGroup({ object, index }: Joint, { angle, strength }: Articulation) {
  const step = Math.sin(angle - index * 1.26) * strength
  const pack = object.name === 'pack-member'
  object.position.y += pack ? Math.abs(step) * 0.085 : step * 0.18
  object.position.z += step * (pack ? 0.19 : 0.1)
}

function bounce({ object }: Joint, { wave, strength }: Articulation) {
  object.scale.y *= 1 + wave * strength * 0.12
}

function openMouth({ object }: Joint, { wave, strength, motion }: Articulation) {
  if (jawMotions.includes(motion)) object.rotation.x += Math.abs(wave) * strength * 0.19
}

const articulations: Record<string, (joint: Joint, frame: Articulation) => void> = {
  leg({ object, offset }, { wave, strength, gait }) {
    if (gait) object.rotation.x += wave * offset * strength * 0.6
  },
  arm({ object, side }, { wave, strength, gait, motion }) {
    object.rotation.x += wave * side * strength * (gait ? 0.38 : 0.16)
    if (motion === 'gesture' || motion === 'heal') object.rotation.z -= side * strength * 0.27
  },
  flutter({ object, side }, { wave, strength, motion }) {
    if (flyMotions.includes(motion)) object.rotation.y += side * wave * strength * 0.92
  },
  fin({ object, side }, { wave, strength, motion }) {
    if (motion === 'swim') object.rotation.y += side * wave * strength * 0.42
  },
  tail({ object }, { wave, strength, motion }) {
    object.rotation.y += wave * strength * (motion === 'swim' ? 0.72 : 0.29)
  },
  head({ object }, { wave, strength, angle }) {
    object.rotation.x += wave * strength * 0.12
    object.rotation.y += Math.cos(angle * 0.5) * strength * 0.13
  },
  jaw: openMouth,
  mouth: openMouth,
  segment({ object, index }, { angle, strength }) {
    const ripple = Math.sin(angle - index * 0.76)
    object.position.x += ripple * strength * 0.13
    object.rotation.y += ripple * strength * 0.12
  },
  pincer({ object, side }, { wave, strength }) {
    object.rotation.y += side * Math.abs(wave) * strength * 0.34
  },
  'swarm-member': moveGroup,
  'worker-insect': moveGroup,
  'pack-member': moveGroup,
  jelly: bounce,
  bounce,
}

function jointKind(name: string) {
  return articulatedGroups.exec(name)?.[1] ?? name
}

export function animateJoint(joint: Joint, frame: Articulation) {
  articulations[jointKind(joint.object.name)]?.(joint, frame)
}

const reactions: Record<string, (joint: Joint, frame: ReactionFrame) => void> = {
  bubble({ object, index }, { phase, motion, pops, strength }) {
    object.visible =
      motion === 'bubbles' &&
      phase > 0.1 + index * 0.07 &&
      (object.userData.color !== pops || phase < bubbleBurst(index))
    object.position.y += strength * (0.17 + index * 0.17)
    object.position.z += strength * (0.11 + index * 0.2)
    object.scale.multiplyScalar(0.82 + smooth(0.12, 0.4, phase) * 0.29)
  },
  club({ object }, { action, anticipation, contact }) {
    if (action === 'swing-club') object.rotation.x += anticipation * 0.95 - contact * 1.2
  },
  head({ object }, { action, strength }) {
    if (action === 'guard-mole') object.rotation.y += strength * 0.67
  },
  jaw({ object }, { action, contact }) {
    if (action === 'exorcise') object.rotation.x += contact * 0.48
  },
  eye({ object, index }, { action, phase }) {
    if (action === 'wink' && index === 0)
      object.scale.y *= 1 - pulse(phase, [0.27, 0.45, 0.63]) * 0.87
  },
  decoy({ object }, { motion, strength, collapseDecoy, fall }) {
    if (motion === 'decoy') object.rotation.y += strength * 0.7
    if (collapseDecoy) object.rotation.z -= fall * 1.18
  },
  rat({ object }, { collapseDecoy, fall }) {
    if (collapseDecoy) object.rotation.z += fall * 0.95
  },
  'armor-head'({ object }, { motion, angle, strength }) {
    if (motion === 'decoy') object.rotation.y += Math.sin(angle) * strength * 0.25
  },
  'aura-thread'({ object }, { action, phase }) {
    object.visible = action === 'aura-thread' && phase > 0.21 && phase < 0.81
  },
  dodgeball({ object }, { phase, action }) {
    const flight = smooth(0.49, 0.79, phase)
    object.visible = action === 'dodgeball-throw' && phase > 0.15 && phase < 0.83
    object.position.z += flight * 1.15
    object.position.y += Math.sin(flight * Math.PI) * 0.31
  },
  'generation-crest'({ object }, { action, phase }) {
    object.visible = action === 'generation-shift' && phase > 0.48
    object.scale.multiplyScalar(0.45 + smooth(0.48, 0.8, phase) * 0.55)
  },
  letter({ object }, { action, phase }) {
    if (action !== 'deliver-letter') return
    const release = pulse(phase, [0.44, 0.72, 0.98])
    object.position.y -= release * 0.33
    object.position.z += release * 0.42
  },
  'pack-member'({ object, index }, { action, phase, strength, fall }) {
    if (action === 'flank') object.position.x *= 1 + strength * 0.5
    if (action !== 'fuse-devils') return
    if (index !== 1) {
      object.position.x *= 1 - fall
      object.visible = phase < 0.55 || phase > 0.82
    } else object.scale.multiplyScalar(1 + fall * 0.42)
  },
  arm({ object, side }, { action, anticipation, contact, angle, strength }) {
    if (action === 'dodgeball-throw')
      object.rotation.x += side * anticipation * 1.35 - contact * 0.87
    if (action === 'massage') object.rotation.x += Math.sin(angle * 2 + side) * strength * 0.4
    if (action === 'serve-dish') object.rotation.x -= strength * 0.64
  },
}

type Beats = ReturnType<typeof reactionBeats>

export function reactJoint(
  joint: Joint,
  frame: ReactionFrame,
  { wings, steps }: { wings: Beats; steps: Beats },
) {
  const { object, side, index } = joint
  const { phase, amplitude } = frame
  const kind = jointKind(object.name)
  if (kind === 'flutter' && wings.length) {
    const downbeat = wings.reduce(
      (peak, beat) =>
        Math.max(peak, pulse(phase, [beat.phase - 0.06, beat.phase, beat.phase + 0.065])),
      0,
    )
    object.rotation.y += side * downbeat * amplitude * 0.62
  }
  if (kind === 'pack-member' && steps.length) {
    const step = steps[index % steps.length]!.phase
    object.position.z += pulse(phase, [step - 0.1, step, step + 0.2]) * amplitude * 0.2
  }
  reactions[kind]?.(joint, frame)
}
