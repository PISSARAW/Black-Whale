import type { AnimatedHuman } from '@black-whale/scene-kit/tour/humanAnimation'
import type { Space, SpaceCategory } from '@black-whale/scene-kit/tour/types'

type Activity = 'round' | 'check' | 'service' | 'rest' | 'observe' | 'listen'
const activity: Record<SpaceCategory, Activity> = {
  military: 'round',
  prison: 'round',
  evacuation: 'round',
  mafia: 'observe',
  corridor: 'observe',
  ceremonial: 'listen',
  administrative: 'check',
  medical: 'check',
  public: 'listen',
  storage: 'service',
  infrastructure: 'service',
  residential: 'rest',
  quarters: 'rest',
  room: 'observe',
}

/** Small idle actions only. No added people or props and no change of position. */
export function roomActivity(space: Space): Activity {
  if (/-(kitchen|laundry|pantry|workshop)(-|$)/.test(space.id)) return 'service'
  if (/-(bedroom|dormitory)(-|$)/.test(space.id)) return 'rest'
  if (/-(clinic|office|reception)(-|$)/.test(space.id)) return 'check'
  return activity[space.category]
}
export function localGesture(rig: AnimatedHuman, action: Activity, weight: number) {
  switch (action) {
    case 'round':
      rig.head.rotation.y -= 0.46 * weight
      rig.torso.rotation.y -= 0.16 * weight
      break
    case 'check':
      rig.head.rotation.x += 0.28 * weight
      rig.arms[0].rotation.x -= 0.48 * weight
      if (rig.joints) rig.joints.elbows[0].rotation.x -= 0.77 * weight
      break
    case 'service':
      rig.torso.rotation.x += 0.11 * weight
      rig.arms[1].rotation.x -= 0.65 * weight
      break
    case 'rest':
      rig.head.rotation.z += 0.13 * weight
      rig.torso.rotation.x += 0.075 * weight
      break
    case 'listen':
      rig.head.rotation.y += 0.31 * weight
      rig.head.rotation.z -= 0.09 * weight
      break
    case 'observe':
      rig.head.rotation.y += 0.24 * weight
      rig.head.rotation.x -= 0.08 * weight
  }
}
