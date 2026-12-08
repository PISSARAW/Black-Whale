import * as THREE from 'three'
import type { HatsuBay } from './baySimulation'
import type { PickTarget } from './bayPicking'
import type { DebrisId } from './blinky'

const debrisOrigins = {
  driftwood: new THREE.Vector3(-3.62, 0.3, -0.42),
  rope: new THREE.Vector3(-3.06, 0.27, 0.7),
}
const nozzle = new THREE.Vector3(-4.05, 1.09, 0.35)

export function createBlinkyView(boat: THREE.Group) {
  const wood = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.22, 0.38),
    new THREE.MeshStandardMaterial({ color: '#b67d50', roughness: 0.86 }),
  )
  const rope = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.24, 0.067, 42, 8),
    new THREE.MeshStandardMaterial({ color: '#d8b484', roughness: 0.87 }),
  )
  wood.rotation.y = -0.52
  const fish = new THREE.Group()
  const skin = new THREE.MeshStandardMaterial({ color: '#679caa', roughness: 0.56 })
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10).scale(1.3, 0.38, 0.44), skin)
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.24, 3), skin)
  tail.rotation.z = -Math.PI / 2
  tail.position.x = -0.39
  fish.add(body, tail)
  boat.add(wood, rope, fish)
  const pieces = { driftwood: wood, rope }

  function placeDebris(id: DebrisId, game: HatsuBay) {
    const mesh = pieces[id]
    const draw = game.intake?.draw
    const age = draw?.id === id ? (game.time - draw.started) / (draw.until - draw.started) : 0
    mesh.visible = Boolean(game.intake?.has(id))
    mesh.position.copy(debrisOrigins[id]).lerp(nozzle, age * age)
    mesh.scale.setScalar(1 - age * 0.86)
  }

  return function update(game: HatsuBay, waterTime: number): PickTarget<string>[] {
    placeDebris('driftwood', game)
    placeDebris('rope', game)
    fish.visible = Boolean(game.intake)
    fish.position.set(
      -2.2 + 0.27 * Math.sin(waterTime * 2.4),
      -0.04,
      1.57 + 0.12 * Math.cos(waterTime * 2),
    )
    fish.rotation.y = 0.22 * Math.sin(waterTime * 4)
    if (!game.intake || game.intake.draw || game.intake.clear) return []
    return (['driftwood', 'rope', 'fish'] as const).flatMap((id) => {
      const mesh = id === 'fish' ? fish : pieces[id]
      return mesh.visible
        ? [{ id, position: mesh.getWorldPosition(new THREE.Vector3()), radius: 0.36 }]
        : []
    })
  }
}
