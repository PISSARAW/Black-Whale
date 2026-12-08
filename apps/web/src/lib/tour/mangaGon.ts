import type { MangaHairKit } from './mangaHair'
import type { HumanClothesBuild } from './humanClothes'
import { mangaPanel } from './mangaBody'
import { mangaScalpGeometry } from './mangaScalp'

export function mangaGonHair(kit: MangaHairKit) {
  kit.parts.push(mangaScalpGeometry(kit))
  for (let i = 0; i < 13; i++) {
    const angle = (i / 13) * Math.PI * 2
    const x = Math.sin(angle)
    const z = Math.cos(angle)
    const height = 0.44 - 0.125 * Math.abs(x) + 0.024 * Math.sin(i * 5.3)
    const base = 0.12 - 0.032 * Math.max(0, z)
    kit.lock({
      points: [
        [x * 0.109, base, z * 0.122],
        [x * 0.149, 0.225, z * 0.121],
        [x * 0.178, height * 0.87, z * 0.1 - 0.024],
        [x * 0.211 + 0.021, height, z * 0.087 - 0.061],
      ],
      width: 0.052,
      depth: 0.056,
    })
  }
  kit.lock({
    points: [
      [0.012, 0.142, 0.064],
      [0.023, 0.271, 0.035],
      [0.038, 0.393, 0.005],
      [0.065, 0.471, -0.079],
    ],
    width: 0.058,
    depth: 0.061,
  })
}

export function addGonTrackJacket(build: HumanClothesBuild) {
  const { THREE, figure, materials, frame } = build
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.069, 0.056, 26, 1, true),
    materials.accent,
  )
  collar.position.y = 1.48 * frame.neck
  collar.name = 'gon-track-jacket-collar'
  figure.add(collar)
  mangaPanel(build, {
    name: 'gon-track-jacket-zip',
    points: [
      [-0.007, 0.76],
      [0.007, 0.76],
      [0.008, 1.465],
      [-0.008, 1.465],
    ],
    lift: 0.006,
    material: materials.accent,
  })
  for (const side of [-1, 1]) {
    const pocket = (x: number, y: number) => [side * x, y] as const
    mangaPanel(build, {
      name: `gon-track-jacket-pocket-${side}`,
      points: [pocket(0.06, 0.92), pocket(0.101, 0.99), pocket(0.108, 0.978), pocket(0.067, 0.91)],
      lift: 0.007,
      material: materials.accent,
    })
  }
}
