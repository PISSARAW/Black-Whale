import * as THREE from 'three'
import {
  buildHumanFigure,
  HUMAN_LOD_DISTANCE,
  type HumanFigure,
  type HumanLook,
} from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile, type HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import type { WardrobeEdition } from '../expeditionWardrobe'
import type { ActorPose } from '../localPatrol'
import { residentStride, streetPerson } from './streetPerson'

export type PedestrianLook = { id: string } & (
  | { profile: Partial<HumanProfile> }
  | { build: (edition: WardrobeEdition) => HumanFigure; alternate: boolean }
)

function buildTourPedestrian(look: PedestrianLook, edition: WardrobeEdition) {
  if ('build' in look) return look.build(edition)
  const { id, profile } = look
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    spaceId: 'greed-island',
    tierId: 'field',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human: { role: 'witness', identity: id, pose: 'idle', aura: 'none' },
  }
  const materials = new Map<string, THREE.MeshBasicMaterial>()
  const model = buildHumanFigure({
    THREE,
    seen,
    profile: { ...humanProfile(seen), ...profile },
    glow(color, opacity) {
      const key = `${color}:${opacity}`
      const existing = materials.get(key)
      if (existing) return existing
      const material = new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
      materials.set(key, material)
      return material
    },
  })
  return model
}

function tourPedestrian(look: PedestrianLook) {
  const root = new THREE.Group()
  const models = new Map<WardrobeEdition, HumanFigure>()
  let wardrobe: WardrobeEdition = 1
  let active: HumanFigure | undefined
  function selectModel() {
    const key = 'build' in look && look.alternate ? wardrobe : 1
    let model = models.get(key)
    if (!model) {
      model = buildTourPedestrian(look, key)
      model.root.name = `tour:${look.id}`
      root.add(model.root)
      models.set(key, model)
    }
    if (active && active !== model) active.root.visible = false
    model.root.visible = true
    active = model
    return model
  }
  return {
    root,
    setWardrobe(edition: WardrobeEdition) {
      wardrobe = edition
    },
    animate(pose: ActorPose, time: number, gap = 0) {
      const model = selectModel()
      const far = gap > HUMAN_LOD_DISTANCE
      model.lod.near.visible = !far
      model.lod.far.visible = far
      if (far) return

      const walking = pose.speed > 0.035
      const strideClock =
        (pose.stride * WALK_STRIDE_SECONDS) / (WALK_STRIDE_METRES * model.turns.scale.y)
      model.animate(time, walking ? 'walk' : 'idle', {
        strideClock,
        transitionKey: walking ? 'walk' : pose.alert ? 'notice' : 'idle',
        motion({ head, torso, arms, joints }) {
          if (pose.alert && !walking) {
            head.rotation.x += 0.1
            if (joints?.elbows[1]) joints.elbows[1].rotation.x -= 0.2
          }
          const jog = Math.max(0, Math.min(1, (pose.speed - 1.15) / 0.85))
          torso.rotation.x += jog * 0.09
          for (const arm of arms) arm.rotation.x *= 1 + jog * 0.36
        },
      })
    },
  }
}

export function fieldPedestrian(
  color: THREE.ColorRepresentation,
  index: number,
  look?: PedestrianLook,
) {
  if (look) return tourPedestrian(look)
  const actor = streetPerson(color, index)
  return {
    root: actor.root,
    setWardrobe: undefined,
    animate(pose: ActorPose) {
      residentStride(actor, pose.stride * 8.6, pose)
    },
  }
}
