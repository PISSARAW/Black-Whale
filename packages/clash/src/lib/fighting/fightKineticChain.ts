import { addPoses, scalePose, type FightPose } from './fightPose'
import type { AttackWeightTransfer } from './fightWeightTransfer'

/** Load the support before rotating the trunk. Both offsets vanish at contact. */
export function windUp(pose: FightPose, transfer: AttackWeightTransfer | undefined, p: number) {
  if (!transfer || p <= 0 || p >= 1) return pose
  const load = pulse(p, transfer.peak)
  const drive = pulse(p, transfer.peak + (1 - transfer.peak) * 0.46)
  const yaw = transfer.load.body?.[1] ?? 0
  const turn = yaw * (load - 0.8 * drive)
  return addPoses(pose, scalePose(transfer.load, 0.54 * load), {
    pelvis: [0, turn * 0.68, 0],
    chest: [0, -turn * 0.38, 0],
    head: [0, -turn * 0.22, 0],
    leadClavicle: [0, 0, -0.018 * turn],
    rearClavicle: [0, 0, 0.018 * turn],
  })
}
function pulse(t: number, peak: number) {
  const x = t < peak ? t / peak : (1 - t) / (1 - peak)
  return x * x * (3 - 2 * x)
}
