import { humanJointSlots, type AnimatedHuman } from './humanAnimation'

/** One simulation sample. Never accumulate transforms between render frames. */
export type HumanContact =
  | { kind: 'strike'; extension: number; height: number }
  | { kind: 'brace' | 'recoil'; strength: number; zone: 'head' | 'torso' | 'arms' | 'legs' }

export function poseContact(rig: AnimatedHuman, sample: HumanContact, pinned: boolean) {
  if (sample.kind === 'strike') {
    const reach = sample.extension
    const arm = rig.arms[1]
    arm.position.z -= (1 - reach) * 0.09
    // Retain the camera rig's eye-relative aim, which accounts for body proportions.
    const pitch = pinned ? arm.rotation.x - sample.height * 0.25 : -1.56 - sample.height
    arm.rotation.x = -0.84 + reach * (pitch + 0.84)
    arm.rotation.z = -0.26 + 0.19 * reach
    humanJointSlots(rig).elbows[1].rotation.x = -1.32 + reach * 1.26
    rig.torso.rotation.y += 0.15 - reach * 0.4
    if (!pinned) {
      rig.arms[0].rotation.x = -0.85
      humanJointSlots(rig).elbows[0].rotation.x = -1.16
      rig.figure.rotation.x += reach * 0.09
    }
    return
  }
  const force = sample.strength
  if (sample.kind === 'brace' || sample.zone === 'arms') {
    rig.arms.forEach((arm) => (arm.rotation.x += 0.28 * force))
    humanJointSlots(rig).elbows.forEach((joint) => (joint.rotation.x -= 0.28 * force))
  }
  if (sample.kind === 'brace') {
    rig.torso.rotation.x += 0.12 * force
    return
  }
  // Replace the generic held pose's sideways lean, including in the worn body.
  rig.figure.rotation.z = -0.12 * force
  rig.figure.position.x = 0.055 * force
  rig.torso.rotation.x += (sample.zone === 'torso' ? 0.32 : -0.13) * force
  if (sample.zone === 'head') rig.head.rotation.x -= 0.38 * force
  if (sample.zone === 'legs') {
    rig.knees.forEach((knee) => (knee.rotation.x += 0.54 * force))
    rig.legs.forEach((leg) => (leg.rotation.x -= 0.27 * force))
    rig.figure.position.y -= 0.05 * force
  }
}
