import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>

const buildings = [
  { x: -3.2, z: -1.65, angle: 0.26, scale: 1.04 },
  { x: -0.75, z: -3.35, angle: -0.1, scale: 0.88 },
  { x: 2, z: -2.95, angle: 0.15, scale: 1.06 },
  { x: 3.75, z: -0.56, angle: -0.32, scale: 0.78 },
  { x: -3.55, z: 1.22, angle: 0.52, scale: 0.76 },
]

function house({ x, z, angle, scale }: (typeof buildings)[number]) {
  const { root, box, gable } = atlasKit()
  root.position.set(x, 0, z)
  root.rotation.y = angle
  root.scale.setScalar(scale)

  box('#b2a58d', [1.73, 1.22, 1.42], [0, 0.61, 0])
  gable('#485b59', [2.03, 0.7, 1.7], [0, 1.22, 0])
  box('#626761', [0.45, 0.77, 0.04], [0, 0.385, 0.71])
  return root
}

function dialogue({ box, mesh, ovoid, tube }: Kit) {
  tube({
    color: '#aea28c',
    top: 1.83,
    bottom: 1.92,
    height: 0.12,
    at: [0.65, 0.06, 1.48],
    sides: 16,
  })
  const speakers = [
    { x: -0.07, z: 1.09, color: '#b5783c' },
    { x: 1.4, z: 1.68, color: '#486a68' },
  ]
  for (const { x, z, color } of speakers) {
    tube({ color, top: 0.17, bottom: 0.3, height: 0.62, at: [x, 0.43, z], sides: 16 })
    ovoid(color, [0.2, 0.21, 0.2], { at: [x, 0.9, z] })
  }

  // Ce pictogramme figure le dialogue, dont le contenu demeure inconnu.
  mesh(
    'parole',
    () => {
      const outline = new THREE.Shape()
        .moveTo(-0.49, -0.28)
        .lineTo(-0.38, -0.53)
        .lineTo(-0.12, -0.28)
        .lineTo(0.52, -0.28)
        .quadraticCurveTo(0.72, -0.28, 0.72, 0)
        .quadraticCurveTo(0.72, 0.28, 0.52, 0.28)
        .lineTo(-0.52, 0.28)
        .quadraticCurveTo(-0.72, 0.28, -0.72, 0)
        .quadraticCurveTo(-0.72, -0.28, -0.49, -0.28)
      return new THREE.ExtrudeGeometry(outline, { depth: 0.12, bevelEnabled: false })
    },
    { color: '#eed292', at: [0.36, 1.79, 1.15] },
  )
  for (const x of [0.05, 0.36, 0.67]) {
    box('#74542f', [0.115, 0.115, 0.025], [x, 1.79, 1.28])
  }
}

export function build(): THREE.Group {
  const kit = atlasKit()
  const { root, tube } = kit
  root.name = 'Village de l’Ancien · maquette conceptuelle'

  const base = tube({
    color: '#394746',
    top: 6.03,
    bottom: 6.22,
    height: 0.56,
    at: [0, -0.39, 0],
    sides: 8,
  })
  const surface = tube({
    color: '#7e8271',
    top: 5.94,
    bottom: 6.03,
    height: 0.11,
    at: [0, -0.055, 0],
    sides: 8,
  })
  base.rotation.y = Math.PI / 8
  surface.rotation.y = Math.PI / 8

  root.add(...buildings.map(house))
  dialogue(kit)
  return root
}
