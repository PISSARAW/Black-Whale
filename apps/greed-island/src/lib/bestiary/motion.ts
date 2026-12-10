import type { Group, Object3D } from 'three'
import type { CreatureCue, CreatureMotion } from './creatures'

type Pose = {
  x?: number
  y?: number
  z?: number
  yaw?: number
  pitch?: number
  roll?: number
  stretch?: number
  size?: number
}
type Gesture = (phase: number, arc: number) => Pose

const gestures: Record<CreatureMotion, Gesture> = {
  lunge: (_phase, arc) => ({ z: arc * 0.53, pitch: arc * 0.22, y: arc * 0.06 }),
  hide: (_phase, arc) => ({ z: -arc * 0.65, yaw: arc * -1.1, size: 1 - arc * 0.32 }),
  hop: (phase, arc) => ({
    x: Math.sin(phase * 9 * Math.PI) * arc * 0.52,
    y: Math.abs(Math.sin(phase * 7 * Math.PI)) * arc * 0.5,
  }),
  bubbles: (phase, arc) => ({ pitch: Math.sin(phase * 9 * Math.PI) * arc * 0.11, z: -arc * 0.2 }),
  decoy: (phase, arc) => ({ x: Math.sin(phase * 3 * Math.PI) * arc * 0.3, yaw: arc * -0.75 }),
  hover: (phase, arc) => ({
    y: arc * (0.28 + Math.sin(phase * 6 * Math.PI) * 0.1),
    yaw: arc * 0.55,
  }),
  flap: (phase, arc) => ({
    y: arc * (0.4 + Math.sin(phase * 10 * Math.PI) * 0.1),
    roll: Math.sin(phase * 4 * Math.PI) * arc * 0.17,
  }),
  swim: (phase, arc) => ({
    x: Math.sin(phase * 4 * Math.PI) * arc * 0.38,
    yaw: Math.sin(phase * 6 * Math.PI) * arc * 0.5,
    y: arc * 0.11,
  }),
  swarm: (phase, arc) => ({
    x: Math.sin(phase * 4 * Math.PI) * arc * 0.3,
    y: arc * 0.25,
    yaw: Math.sin(phase * 3 * Math.PI) * arc * 0.6,
  }),
  pack: (phase, arc) => ({
    z: arc * (0.32 + Math.sin(phase * 6 * Math.PI) * 0.16),
    yaw: Math.sin(phase * 4 * Math.PI) * arc * 0.35,
  }),
  heal: (phase, arc) => ({
    y: arc * 0.22,
    stretch: 1 + arc * 0.08,
    yaw: Math.sin(phase * Math.PI * 2) * 0.18,
  }),
  gesture: (phase, arc) => ({ pitch: Math.sin(phase * 4 * Math.PI) * arc * 0.17, yaw: arc * 0.3 }),
  still: () => ({}),
  faint: (_phase, arc) => ({ y: -arc * 0.06, roll: arc * 1.24, size: 1 - arc * 0.18 }),
  stun: (phase, arc) => ({
    roll: Math.sin(phase * 9 * Math.PI) * arc * 0.23,
    stretch: 1 - arc * 0.22,
  }),
  sing: (phase, arc) => ({ y: arc * 0.12, roll: Math.sin(phase * 5 * Math.PI) * arc * 0.14 }),
}

export const motionDuration = 1800

function animatedPart(object: Object3D) {
  return (
    object.name === 'rat' ||
    /bubble|flutter-(left|right)|worker-insect|decoy|swarm-member|pack-member|mouth/i.test(
      object.name,
    )
  )
}

export function createCreatureMotion(model: Group) {
  const parts: {
    object: Object3D
    y: number
    x: number
    z: number
    yaw: number
    roll: number
    scale: number
    visible: boolean
  }[] = []
  model.traverse((object) => {
    if (object !== model && animatedPart(object))
      parts.push({
        object,
        x: object.position.x,
        y: object.position.y,
        z: object.position.z,
        yaw: object.rotation.y,
        roll: object.rotation.z,
        scale: object.scale.x,
        visible: object.visible,
      })
  })
  return (motion: CreatureMotion, progress: number, pops?: CreatureCue['pops']) => {
    const arc = Math.sin(progress * Math.PI)
    const collapseDecoy = motion === 'faint' && model.name === 'rat'
    const pose = collapseDecoy ? {} : gestures[motion](progress, arc)
    model.position.set(pose.x ?? 0, pose.y ?? 0, pose.z ?? 0)
    model.rotation.set(pose.pitch ?? 0, pose.yaw ?? 0, pose.roll ?? 0)
    model.scale.set(pose.size ?? 1, (pose.size ?? 1) * (pose.stretch ?? 1), pose.size ?? 1)
    for (const [index, { object, x, y, z, yaw, roll, scale, visible }] of parts.entries()) {
      object.position.set(x, y, z)
      object.rotation.y = yaw
      object.rotation.z = roll
      object.scale.x = scale
      object.visible = visible
      if (motion === 'bubbles' && object.name.includes('bubble')) {
        object.position.y = y + arc * (0.25 + 0.17 * index)
        object.position.z = z + arc * 0.15 * index
        object.scale.x = scale * (1 + arc * Math.sin(progress * 14 + index) * 0.5)
        if (pops && object.userData.color === pops) {
          const burst = 0.36 + index * 0.035
          object.visible = visible && progress < burst
        }
      }
      if (motion === 'flap' && object.name.startsWith('flutter')) {
        const side = object.name.endsWith('left') ? 1 : -1
        object.rotation.y = yaw + Math.sin(progress * Math.PI * 23) * arc * side * 0.9
      }
      if (motion === 'decoy' && object.name.includes('decoy')) {
        object.rotation.y = yaw + arc * 0.63
        object.position.z = z + arc * 0.24
      }
      if (collapseDecoy && (object.name === 'decoy' || object.name === 'rat')) {
        object.rotation.z = roll + arc * (object.name === 'rat' ? 0.95 : -1.08)
      }
      if (motion === 'swarm' && /swarm-member|worker-insect/.test(object.name)) {
        object.position.y = y + arc * Math.sin(progress * 18 + index * 2) * 0.25
        object.position.x = x + arc * Math.cos(progress * 18 + index * 2) * 0.18
      }
      if (motion === 'pack' && object.name.includes('pack-member')) {
        object.position.z = z + arc * Math.cos(progress * 10 + index) * 0.25
      }
      if (motion === 'sing' && object.name.includes('mouth')) {
        object.scale.x = scale * (1 + arc * 0.25 * Math.sin(progress * 22))
      }
    }
  }
}
