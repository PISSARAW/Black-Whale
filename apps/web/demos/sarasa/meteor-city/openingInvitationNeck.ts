import * as THREE from 'three'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

const { clamp } = THREE.MathUtils
const tracked = new WeakMap<CastModel, { base: THREE.Vector3; stem?: THREE.Mesh; y: number }>()

export function softenInvitationNeck(cast: CastModel) {
  const { figure, head, torso } = cast.rig
  let neutral = tracked.get(cast)
  if (!neutral) {
    const stem = figure.children.find((part): part is THREE.Mesh<THREE.CylinderGeometry> => {
      if (!(part instanceof THREE.Mesh) || !(part.geometry instanceof THREE.CylinderGeometry))
        return false
      return (
        part.geometry.parameters.radiusTop === 0.058 &&
        part.geometry.parameters.radiusBottom === 0.074
      )
    })
    neutral = { base: head.position.clone(), stem, y: stem?.position.y ?? 0 }
    tracked.set(cast, neutral)
  }
  const pitch = clamp(head.rotation.x, -0.24, 0.25)
  const yaw = clamp(head.rotation.y - 0.32 * torso.rotation.y, -0.61, 0.61)
  const roll = clamp(head.rotation.z, -0.12, 0.12)
  head.rotation.set(pitch, yaw + 0.32 * torso.rotation.y, roll, 'YXZ')
  // Keep the bottom of the neck seated in the collar as the head tips.
  head.position.copy(neutral.base)
  head.position.y -= 0.053 + 0.01 * Math.abs(pitch)
  head.position.x += 0.016 * roll
  head.position.z += 0.038 * pitch
  if (neutral.stem) {
    neutral.stem.position.y = neutral.y - 0.016
    neutral.stem.scale.y = 0.87
  }
}
