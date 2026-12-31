import { Box3, Vector3 } from 'three'
import { levelFightFoot } from '@black-whale/clash/fightFootContact'
import { reachFightFoot } from '@black-whale/clash/fightFootReach'
import { groundVictoryActor } from './actors'
import { ease } from '@black-whale/clash/victory/resources'
import type { VictoryActor, VictoryContext } from './types'

const UP = new Vector3(0, 1, 0)
const FEET = ['left', 'right'] as const
const SIDES = [-1, 1] as const

export interface LynchBlocking {
  x: number
  z: number
  yaw: number
  dip: number
  motion?: { x: number; z: number; phase: number; lead: number }
}

export function placeLynchActor(actor: VictoryActor, mark: LynchBlocking) {
  groundVictoryActor(actor)
  const anchors = FEET.map((side) => {
    const root = actor.root.getObjectByName(`hip-${side}`)!
    const hinge = actor.root.getObjectByName(`knee-${side}`)!
    const end = hinge.children[1]
    const ankle = actor.root.worldToLocal(end.getWorldPosition(new Vector3()))
    // Heel and toe stay on a shared stance line until that foot takes a step.
    return { root, hinge, end, ankle }
  })
  const { motion } = mark
  const travel = ease(motion?.phase ?? 0)
  actor.root.rotation.y = mark.yaw
  actor.root.position.x = mark.x + (motion?.x ?? 0) * travel
  actor.root.position.z = mark.z + (motion?.z ?? 0) * travel
  actor.root.position.y -= mark.dip
  actor.root.updateWorldMatrix(true, true)
  anchors.forEach(({ root, hinge, end, ankle }, index) => {
    const phase = Math.max(
      0,
      Math.min(1, (motion?.phase ?? 0) * 2 - Number(index !== motion?.lead)),
    )
    const stride = ease(phase)
    ankle.z += SIDES[index] * 0.09
    ankle
      .applyAxisAngle(UP, mark.yaw)
      .add(
        new Vector3(
          mark.x + (motion?.x ?? 0) * stride,
          0.055 * Math.sin(Math.PI * phase),
          mark.z + (motion?.z ?? 0) * stride,
        ),
      )
    reachFightFoot({ root, hinge, end }, ankle)
    levelFightFoot(end)
  })
}

export function lynchTorsoContact(actor: VictoryActor, direction: number, height?: number) {
  const bounds = new Box3().setFromObject(actor.root.getObjectByName('torso')!)
  const contact = bounds.getCenter(new Vector3())
  contact.x = direction > 0 ? bounds.min.x - 0.017 : bounds.max.x + 0.017
  contact.y =
    height === undefined
      ? contact.y
      : Math.max(bounds.min.y + 0.04, Math.min(bounds.max.y - 0.027, height))
  contact.z += direction * 0.035
  return contact
}

export function lynchHome(context: VictoryContext) {
  const { centre, hero, victim } = context
  const gap =
    0.41 +
    victim.width * 0.08 -
    Math.min(0.14, Math.max(0, hero.height - victim.height - 0.2) * 0.25)
  return { x: centre + 0.3 - gap, rivalX: centre + 0.3 }
}
