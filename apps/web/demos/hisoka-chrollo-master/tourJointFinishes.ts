import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import { flat } from '../../src/lib/scenery/arena/set'

type Surface = { colour: number; radius: number }

function jointSurface(joint: T.Object3D, style: Surface) {
  const patch = new T.Mesh(new T.SphereGeometry(style.radius, 18, 12), flat(style.colour))
  patch.scale.set(0.98, 1.08, 0.96)
  joint.add(patch)
}

export function coverJoints(
  rig: AnimatedHuman,
  options: {
    shoulder?: Surface
    elbow?: Surface
    knee?: Surface
    shoulderInset?: number
  },
) {
  for (const [i, arm] of rig.arms.entries()) {
    arm.position.x -= Math.sign(arm.position.x) * (options.shoulderInset ?? 0)
    if (options.shoulder) jointSurface(arm, options.shoulder)
    if (options.elbow) {
      const pivot = arm.getObjectByName(i === 0 ? 'elbow-left' : 'elbow-right')!
      jointSurface(pivot, options.elbow)
    }
  }
  if (options.knee) for (const knee of rig.knees) jointSurface(knee, options.knee)
}
