import { Vector3, type Camera, type Object3D } from 'three'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { fightRigOf, captureFootPlant } from '@black-whale/clash/fightRig'
import { lowestFootHeight } from '@black-whale/clash/fightFootContact'
import { coreBoxes } from '@black-whale/clash/fightBodySeparation'
import { surfaceContactAt } from '@black-whale/clash/fightSurfaceContact'
import { presentedStrikePoint } from '@black-whale/clash/fightContactAlignment'
import type { FightState, FightSide } from '@black-whale/clash/types'

function sample(figure: Object3D, camera: Camera) {
  const rig = fightRigOf(humanAnimationRig(figure)!)
  const bottoms = rig.ankles.map(lowestFootHeight)
  const foot = bottoms.indexOf(Math.min(...bottoms))
  const sole = Math.abs(bottoms[foot]) <= 0.015 ? captureFootPlant(rig).contacts?.[foot] : undefined
  const points = coreBoxes(figure).flatMap((box) =>
    [box.min.x, box.max.x].flatMap((x) =>
      [box.min.y, box.max.y].flatMap((y) =>
        [box.min.z, box.max.z].map((z) => new Vector3(x, y, z)),
      ),
    ),
  )
  const extent = Math.max(...points.flatMap((p) => p.project(camera).toArray().map(Math.abs)))
  return {
    foot,
    sole,
    chest: rig.chest.quaternion.clone(),
    position: figure.getWorldPosition(new Vector3()),
    extent,
  }
}

export function diagnostics(camera: Camera) {
  const previous = new Map<FightSide, ReturnType<typeof sample>>()
  const frames: {
    frame: number
    side: FightSide
    slide: number | null
    turn: number
    travel: number
    extent: number
  }[] = []
  const contacts: { frame: number; gap: number | null }[] = []
  let sequence = -1
  function measure(state: FightState, side: FightSide, figure: Object3D) {
    recordMotion(state, side, figure)
    const impact = state.impact
    if (!impact || impact.blocked || impact.attacker !== side || sequence === impact.sequence)
      return
    sequence = impact.sequence
    const target = surfaceContactAt(figure, state.frame, sequence)
    const rig = fightRigOf(humanAnimationRig(figure)!)
    contacts.push({
      frame: state.frame,
      gap: target ? (presentedStrikePoint(rig, state[side])?.distanceTo(target) ?? null) : null,
    })
  }
  function recordMotion(state: FightState, side: FightSide, figure: Object3D) {
    const before = previous.get(side),
      now = sample(figure, camera)
    const slide =
      before?.sole && before.foot === now.foot && now.sole
        ? Math.hypot(now.sole.x - before.sole.x, now.sole.z - before.sole.z)
        : null
    frames.push({
      frame: state.frame,
      side,
      slide,
      turn: before ? before.chest.angleTo(now.chest) : 0,
      travel: before ? before.position.distanceTo(now.position) : 0,
      extent: now.extent,
    })
    previous.set(side, now)
  }
  return { measure, frames, contacts }
}
