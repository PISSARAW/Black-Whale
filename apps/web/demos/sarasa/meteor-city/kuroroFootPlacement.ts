import * as THREE from 'three'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

function ankleFromHip(
  chain: { leg: THREE.Object3D; knee: THREE.Object3D; shoe: THREE.Object3D },
  flex: number,
) {
  return chain.shoe.position
    .clone()
    .applyAxisAngle(new THREE.Vector3(1, 0, 0), flex)
    .add(chain.knee.position)
    .multiply(chain.leg.scale)
}

export function placeKuroroFoot(
  cast: CastModel,
  target: { point: THREE.Vector3; yaw: number; pitch: number },
  side: number,
) {
  const leg = cast.rig.legs[side]
  const knee = cast.rig.knees[side]
  const shoe = cast.model.joints.feet[side]
  const parent = leg.parent!
  const chain = { leg, knee, shoe }
  const offset = parent.worldToLocal(target.point.clone()).sub(leg.position)
  const distance = offset.length()
  let low = 0.17
  let high = 2.4
  // The child rig scales the limbs along their vertical axis before hip rotation.
  for (let iteration = 0; iteration < 15; iteration++) {
    const angle = (low + high) / 2
    if (ankleFromHip(chain, angle).length() > distance) low = angle
    else high = angle
  }
  knee.rotation.x = (low + high) / 2
  leg.quaternion.setFromUnitVectors(
    ankleFromHip(chain, knee.rotation.x).normalize(),
    offset.normalize(),
  )
  const rotation = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(target.pitch, target.yaw, 0, 'YXZ'),
  )
  shoe.quaternion.copy(knee.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rotation))
}
