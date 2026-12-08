import * as T from 'three'
import { actor, box, flat, interior, stage } from './stage'

const chrollo = 'chrollo-lucilfer'

function book(scene: T.Scene) {
  const prop = new T.Group()
  prop.add(
    box([0.55, 0.085, 0.36], [0, -0.035, 0], 0xb8a789),
    box([0.58, 0.025, 0.39], [0, 0.016, 0], 0x592738),
    box([0.59, 0.025, 0.39], [0, -0.081, 0], 0x371d29),
    box([0.028, 0.105, 0.39], [-0.289, -0.032, 0], 0x572a34),
  )
  const cross = new T.Group()
  cross.add(
    box([0.16, 0.005, 0.024], [0, 0.033, 0], 0xbaac92),
    box([0.024, 0.005, 0.23], [0, 0.033, 0], 0xbaac92),
  )
  prop.add(cross)
  scene.add(prop)
  return prop
}

export function treasures() {
  const scene = interior({ space: 'tier-5-area-37564', origin: [-81, 0, 19], color: 0xb38b9b })
  const model = actor(scene, { id: chrollo, position: [-0.26, 0, 0], heading: 0.39 })
  const prop = book(scene)
  prop.position.set(0.13, 1.31, 0.45)
  prop.rotation.set(0.85, 0, -0.24)
  const relics = new T.Group()
  const material = flat(0x9c805f)
  const mirror = new T.Mesh(new T.TorusGeometry(0.117, 0.012, 8, 36), material)
  mirror.scale.y = 1.37
  mirror.position.x = 0.27
  relics.add(
    mirror,
    box([0.024, 0.35, 0.024], [0, 0, 0], 0x8e95a8),
    box([0.12, 0.025, 0.026], [0, -0.105, 0], 0xb7a784),
  )
  const urn = new T.Mesh(new T.SphereGeometry(0.11, 22, 14), material)
  urn.scale.y = 1.28
  urn.position.x = -0.27
  relics.add(urn)
  relics.position.set(0.2, 1.68, -0.08)
  scene.add(relics)
  return stage(
    scene,
    {
      camera: [1.27, 1.59, 2.25],
      target: [-0.03, 1.48, 0.2],
      lens: 26,
      move: [-0.17, 0.04, -0.23],
    },
    model.update,
  )
}
