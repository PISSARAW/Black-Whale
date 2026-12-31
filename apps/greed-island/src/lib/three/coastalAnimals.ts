import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function shoreCrab() {
  const kit = atlasKit()
  const shell = '#9b4937'
  const joint = '#703930'
  kit.ovoid(shell, [0.2, 0.093, 0.14], { at: [0, 0.108, 0], angular: true })
  const legs: THREE.Object3D[] = []
  const claws: THREE.Object3D[] = []
  for (const side of [-1, 1]) {
    kit.ovoid('#2d2424', [0.026, 0.026, 0.023], { at: [side * 0.088, 0.18, 0.105] })
    for (let index = 0; index < 3; index++) {
      const z = 0.06 - index * 0.055
      const leg = kit.ovoid(joint, [0.105, 0.025, 0.023], { at: [side * 0.214, 0.068, z] })
      legs.push(leg)
    }
    const claw = atlasKit()
    claw.root.position.set(side * 0.155, 0.11, 0.11)
    claw.ovoid(shell, [0.062, 0.044, 0.1], { at: [0, 0, 0.068], angular: true })
    claw.ovoid('#b06647', [0.04, 0.025, 0.063], { at: [side * 0.047, -0.003, 0.105] })
    kit.root.add(claw.root)
    claws.push(claw.root)
  }
  kit.root.name = 'Crabe de Soufrabi'
  return { root: kit.root, legs, claws }
}

function gullWing(side: number) {
  const kit = atlasKit()
  kit.root.position.set(side * 0.12, 0.34, 0)
  kit.ovoid('#e5e9e5', [0.28, 0.035, 0.12], { at: [side * 0.21, 0, -0.035], angular: true })
  const tip = kit.ovoid('#667478', [0.23, 0.027, 0.073], {
    at: [side * 0.49, 0, -0.12],
    angular: true,
  })
  tip.rotation.y = side * 0.31
  return kit.root
}

export function harbourGull() {
  const kit = atlasKit()
  kit.ovoid('#e5e9e5', [0.14, 0.14, 0.25], { at: [0, 0.32, 0] })
  kit.ovoid('#f4f3e8', [0.09, 0.093, 0.091], { at: [0, 0.414, 0.155] })
  kit.ovoid('#d3ad60', [0.035, 0.025, 0.093], { at: [0, 0.385, 0.249] })
  kit.ovoid('#778788', [0.073, 0.022, 0.14], { at: [0, 0.31, -0.23] })
  const legs = [-1, 1].map((side) => {
    kit.ovoid('#2d3336', [0.015, 0.018, 0.015], { at: [side * 0.077, 0.44, 0.197] })
    const leg = atlasKit()
    leg.root.position.set(side * 0.071, 0.22, 0.043)
    leg.tube({
      color: '#b99c6b',
      top: 0.016,
      bottom: 0.02,
      height: 0.22,
      at: [0, -0.11, 0],
      sides: 5,
    })
    kit.root.add(leg.root)
    return leg.root
  })
  const wings = [-1, 1].map(gullWing)
  kit.root.add(...wings)
  kit.root.name = 'Mouette de Soufrabi'
  return { root: kit.root, wings, legs }
}

export function coastalFish(index: number) {
  const kit = atlasKit()
  const color = index % 2 ? '#75a9a4' : '#497b88'
  kit.ovoid(color, [0.067, 0.092, 0.21], { at: [0, 0, 0] })
  const tail = kit.ovoid('#87b4a9', [0.02, 0.086, 0.085], { at: [0, 0, -0.225] })
  const surface = kit.ovoid('#a9d8c6', [0.14, 0.006, 0.33], { at: [0, 0, -0.1] })
  kit.root.name = 'Poisson du littoral'
  return { root: kit.root, tail, surface }
}
