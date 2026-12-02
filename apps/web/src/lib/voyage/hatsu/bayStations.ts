import * as THREE from 'three'
import { commonEntities, type BayEntity } from './bayEntities'
import type { HatsuBay } from './baySimulation'
import type { PickTarget } from './bayPicking'
import { bayActor } from './bayActors'
import { bayProp, props } from './bayProps'

type Entity = {
  root: THREE.Object3D
  aim: THREE.Vector3
  radius: number
  halfHeight?: number
  object?: THREE.Object3D
}

export function makeBayStations(parents: {
  boat: THREE.Group
  deck: THREE.Group
  pod: THREE.Group
}) {
  const { boat, deck, pod } = parents
  const entities = new Map<BayEntity, Entity>()

  function spawn(id: BayEntity) {
    const actor = bayActor(id)
    if (actor) {
      const parent = actor.onBoat ? boat : deck
      parent.add(actor.root)
      return {
        root: actor.root,
        aim: new THREE.Vector3(0, 0.85, 0),
        radius: 0.28,
        halfHeight: 0.85,
      }
    }
    const spec = props[id]
    if (spec) {
      const mesh = bayProp(spec)
      const parent = spec.onBoat ? boat : deck
      parent.add(mesh)
      return {
        root: mesh,
        aim: new THREE.Vector3(),
        radius: Math.min(0.68, Math.hypot(...spec.size) * 0.44),
      }
    }
    const root = new THREE.Group()
    boat.add(root)
    root.position.set(id === 'bow' ? 2.91 : -0.51, 0.58, 0)
    return {
      root,
      aim: new THREE.Vector3(),
      radius: id === 'bow' ? 0.5 : 0.64,
      object: id === 'hull' ? pod : undefined,
    }
  }

  function positions(game: HatsuBay) {
    const pilot = entities.get('pilot')
    const crew = entities.get('crew')
    const relief = entities.get('relief')
    if (pilot) pilot.root.position.x = 1.55 + game.animated('crew') * 0.3
    if (crew) crew.root.position.x = -3.32 + game.animated('crew') * 2.24
    if (relief) relief.root.position.x = -1.02 + game.animated('relief') * 2.16
    const identityPlate = entities.get('plate')?.root
    if (identityPlate instanceof THREE.Mesh) {
      identityPlate.material.color.set(game.world.systems.signal > 0 ? 0x84b29b : 0xc9ae6b)
    }
    const bundle = entities.get('bundle')
    if (bundle) bundle.root.visible = Boolean(game.world.systems.stored)
  }

  function update(game: HatsuBay): PickTarget<string>[] {
    if (game.intake) return []
    if (!entities.size) {
      for (const id of new Set([...commonEntities, ...game.targets])) entities.set(id, spawn(id))
    }
    positions(game)
    const result: PickTarget<string>[] = []
    for (const [id, entity] of entities) {
      if (!entity.root.visible || entity.root.parent?.visible === false) continue
      result.push({
        id,
        position: entity.root.localToWorld(entity.aim.clone()),
        radius: entity.radius,
        halfHeight: entity.halfHeight,
        object: entity.object,
      })
    }
    return result
  }

  return { update }
}
