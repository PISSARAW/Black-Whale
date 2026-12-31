import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function edgeSquirrel(second: boolean) {
  const kit = atlasKit()
  const coat = second ? '#9a523a' : '#b56b43'
  const pale = '#d9b286'
  kit.ovoid(coat, [0.107, 0.123, 0.195], { at: [0, 0.16, -0.024] })
  kit.ovoid(pale, [0.089, 0.095, 0.12], { at: [0, 0.11, 0.067] })
  kit.ovoid(coat, [0.092, 0.09, 0.11], { at: [0, 0.241, 0.126] })
  kit.ovoid('#4b382d', [0.024, 0.019, 0.031], { at: [0, 0.227, 0.225] })
  const paws: THREE.Object3D[] = []
  for (const side of [-1, 1]) {
    kit.ovoid(coat, [0.029, 0.058, 0.028], { at: [side * 0.059, 0.322, 0.104] })
    kit.ovoid('#2d2421', [0.018, 0.019, 0.017], { at: [side * 0.072, 0.262, 0.17] })
    for (const z of [-0.105, 0.118]) {
      paws.push(kit.ovoid('#84543b', [0.043, 0.039, 0.066], { at: [side * 0.067, 0.048, z] }))
    }
  }
  const tail = atlasKit()
  tail.root.position.set(0, 0.13, -0.178)
  const base = tail.ovoid(coat, [0.09, 0.14, 0.076], { at: [0, 0.12, -0.078] })
  base.rotation.x = -0.45
  const brush = tail.ovoid(coat, [0.099, 0.18, 0.091], { at: [0, 0.274, -0.121] })
  brush.rotation.x = 0.18
  tail.ovoid(pale, [0.061, 0.09, 0.059], { at: [0, 0.4, -0.09] })
  kit.root.add(tail.root)
  kit.root.name = 'Écureuil de la lisière d’Aiai'
  return { root: kit.root, tail: tail.root, paws }
}

function butterflyWing(side: number, palette: [string, string]) {
  const kit = atlasKit()
  const large = kit.ovoid(palette[0], [0.076, 0.008, 0.088], { at: [side * 0.069, 0, 0.037] })
  large.rotation.y = side * 0.33
  kit.ovoid(palette[1], [0.054, 0.008, 0.064], { at: [side * 0.061, -0.002, -0.042] })
  kit.ovoid('#4f392e', [0.015, 0.003, 0.018], { at: [side * 0.107, 0.008, 0.055] })
  return kit.root
}

export function vergeButterfly(index: number) {
  const kit = atlasKit()
  const colors: [string, string][] = [
    ['#dfb353', '#bd8348'],
    ['#edddbf', '#c4b598'],
    ['#ce9656', '#b96b4a'],
  ]
  kit.ovoid('#49362e', [0.013, 0.019, 0.063], { at: [0, 0, 0] })
  const wings = [-1, 1].map((side) => butterflyWing(side, colors[index % colors.length]))
  kit.root.add(...wings)
  kit.root.scale.setScalar(1.35)
  kit.root.name = 'Papillon de la lisière d’Aiai'
  return { root: kit.root, wings }
}
