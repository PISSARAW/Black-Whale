import * as T from 'three'
import { reach, part } from './returnCast'

// The keypad faces local +Z. Keep the receiver against the right ear,
// with the microphone forward and the palm on the battery cover.
export function holdPhone(
  ...[owner, phone, lift = 1, ear = 1]: [
    owner: T.Object3D,
    phone: T.Object3D,
    lift?: number,
    ear?: number,
  ]
) {
  phone.position.set(0.16 + 0.064 * lift, -0.425 + 0.258 * lift, 0.33)
  phone.position.lerp(new T.Vector3(0.213, -0.065, 0.058), ear)
  phone.rotation.set(-0.12 - 0.46 * ear, -2.98 + 0.28 * lift + 0.9 * ear, 0.05 * (1 - ear), 'XYZ')
  reach(owner, 'right', phone.localToWorld(new T.Vector3(0.008, -0.054, -0.043)), [1, -1, 0.4])
  const palm = part(owner, 'hand-right')
  palm.quaternion
    .copy(palm.parent!.getWorldQuaternion(new T.Quaternion()).invert())
    .multiply(phone.getWorldQuaternion(new T.Quaternion()))
    .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 2.19))
  for (let i = 0; i < 4; i++) {
    const bone = part(palm, 'hand-right-finger-' + i + '-proximal')
    if (bone) bone.rotation.x = 0.12
  }
}
