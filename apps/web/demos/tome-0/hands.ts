import { addHumanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import * as T from 'three'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
export function tourHands(root: T.Object3D, profile: HumanProfile) {
  for (const side of ['left', 'right'] as const) {
    const hand = root.getObjectByName('hand-' + side)
    if (!(hand instanceof T.Mesh)) continue
    const fingers = addHumanHandRig({ THREE: T, root, profile, side })
    fingers.setDetailed(true)
  }
}
