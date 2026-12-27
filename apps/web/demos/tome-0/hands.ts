import { addHumanHandRig, smoothHumanHand } from '../../src/lib/tour/humanHandRig'
import * as T from 'three'
import type { HumanProfile } from '../../src/lib/tour/humanProfiles'
export function tourHands(root: T.Object3D, profile: HumanProfile) {
  for (const side of ['left', 'right'] as const) {
    const hand = root.getObjectByName('hand-' + side)
    if (!(hand instanceof T.Mesh)) continue
    const fingers = addHumanHandRig({ THREE: T, root, profile, side })
    fingers.setDetailed(true)
    // Keep the index beside the thumb and identical proportions in every pose.
    const lengths = side === 'right' ? [1, 1.08, 1.24, 1.52] : [1.35, 1.15, 1.16, 1.12]
    fingers.fingers.forEach((finger, i) => {
      finger.proximal.scale.y = lengths[i]
    })
    smoothHumanHand(T, hand)
  }
}
