import type { FightJoint, FightPose } from './fightPose'
import type { MoveTimeline } from './keyPoseTimeline'
import type { MoveSlot } from './types'

const joints: FightJoint[] = [
  'pelvis',
  'leadHip',
  'rearHip',
  'leadKnee',
  'rearKnee',
  'leadFoot',
  'rearFoot',
]
const cache = new WeakMap<MoveTimeline, Map<MoveSlot, MoveTimeline>>()

/** Render-only support for upper-body clips. Keep the original data for auditing and gameplay. */
export function supportedTimeline(timeline: MoveTimeline, slot: MoveSlot): MoveTimeline {
  if (!/^(standing|low|air)(Light|Heavy)$/.test(slot)) return timeline
  const bySlot = cache.get(timeline) ?? new Map<MoveSlot, MoveTimeline>()
  const existing = bySlot.get(slot)
  if (existing) return existing
  const supported = timeline.some((key) => joints.some((joint) => key.pose[joint]))
    ? timeline
    : timeline.map((key) => ({ ...key, pose: { ...support(slot, key.phase), ...key.pose } }))
  bySlot.set(slot, supported)
  cache.set(timeline, bySlot)
  return supported
}

function support(slot: MoveSlot, phase: MoveTimeline[number]['phase']): FightPose {
  const scale = slot.endsWith('Heavy') ? 1 : 0.65
  const weight = phase === 'startup' ? -1 : phase === 'active' ? 1 : 0.25
  if (slot.startsWith('air')) {
    const tuck = scale * (weight > 0 ? 0.18 : 0.1)
    return {
      leadHip: [-tuck, 0, 0],
      leadKnee: [tuck * 1.35, 0, 0],
      rearHip: [tuck * 0.4, 0, 0],
      rearKnee: [tuck * 0.5, 0, 0],
    }
  }
  const flex = scale * (slot.startsWith('low') ? 0.07 : 0.14)
  const lead = flex * (1 + weight * 0.6)
  const rear = flex * (1 - weight * 0.6)
  return {
    pelvis: [0, -weight * scale * 0.045, 0],
    leadHip: [-lead / 2, 0, 0],
    leadKnee: [lead, 0, 0],
    leadFoot: [-lead / 2, 0, 0],
    rearHip: [-rear / 2, 0, 0],
    rearKnee: [rear, 0, 0],
    rearFoot: [-rear / 2, 0, 0],
  }
}
