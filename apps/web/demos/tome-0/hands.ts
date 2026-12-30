import { addHumanHandRig } from '../../src/lib/tour/humanHandRig'
import * as T from 'three'
import type { HumanProfile } from '../../src/lib/tour/humanProfiles'
export function tourHands(root: T.Object3D, profile: HumanProfile) {
  for (const side of ['left', 'right'] as const) {
    const hand = root.getObjectByName('hand-' + side)
    if (!(hand instanceof T.Mesh)) continue
    const fingers = addHumanHandRig({ THREE: T, root, profile, side })
    fingers.setDetailed(true)
  }
}
