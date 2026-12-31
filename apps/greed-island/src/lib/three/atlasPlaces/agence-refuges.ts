import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(): THREE.Group {
  const { root, box, mesh, ovoid, tube } = atlasKit()
  root.name = 'Agence des refuges · maquette conceptuelle'

  const slate = '#344747'
  const sage = '#708781'
  const paleSage = '#a0b7a9'
  const amber = '#e9b56b'

  box('#273537', [7.2, 0.26, 4.12], [0, -0.13, 0])
  box('#526862', [7.2, 0.08, 4.12], [0, 0.04, 0])

  // Trois repères abstraits figurent le choix du lieu.
  box(slate, [1.71, 0.045, 3.64], [-2.46, 0.1025, 0])
  for (const x of [-3.02, -2.46, -1.9]) {
    box(sage, [0.012, 0.008, 3.46], [x, 0.13, 0])
  }
  for (const z of [-1.68, -1.12, -0.56, 0, 0.56, 1.12, 1.68]) {
    box(sage, [1.53, 0.008, 0.012], [-2.46, 0.13, z])
  }

  for (const z of [-1.12, 0, 1.12]) {
    const chosen = z === 0
    const color = chosen ? amber : paleSage
    const ring = mesh('cercle de repérage', () => new THREE.TorusGeometry(0.31, 0.026, 8, 24), {
      color,
      at: [-2.46, 0.156, z],
    })
    ring.rotation.x = -Math.PI / 2
    tube({ color, top: 0.11, bottom: 0.015, height: 0.21, at: [-2.46, 0.28, z], sides: 8 })
    ovoid(color, [0.15, 0.19, 0.15], { at: [-2.46, 0.456, z], angular: true })
  }

  // Le tracé relie le choix à la pièce sur le schéma.
  for (const [x, y] of [
    [-1.98, 0.14],
    [-1.72, 0.14],
    [-1.43, 0.086],
    [-1.16, 0.086],
    [-0.89, 0.086],
  ]) {
    box(amber, [0.16, 0.012, 0.045], [x, y, 0])
  }

  const refuge = atlasKit()
  refuge.root.name = 'Pièce secrète · coupe schématique'
  refuge.root.position.set(1.37, 0.08, 0)
  root.add(refuge.root)
  refuge.box('#405854', [4.08, 0.16, 3.52], [0, 0.08, 0])
  refuge.box('#83958a', [3.8, 0.036, 3.28], [0, 0.166, 0])
  refuge.box(slate, [4.08, 1.64, 0.18], [0, 0.98, -1.67])
  refuge.box(slate, [0.18, 1.64, 1.95], [-1.95, 0.98, -0.605])
  refuge.box(sage, [4.08, 0.055, 0.18], [0, 1.8275, -1.67])
  refuge.box(sage, [0.18, 0.055, 1.95], [-1.95, 1.8275, -0.605])

  // Une silhouette suffit à figurer l’occupation individuelle.
  refuge.tube({
    color: '#a9b5a0',
    top: 0.51,
    bottom: 0.51,
    height: 0.024,
    at: [0.15, 0.198, 0.27],
    sides: 24,
  })
  const figure = '#24494a'
  for (const x of [0.055, 0.245]) {
    refuge.ovoid(figure, [0.075, 0.25, 0.075], { at: [x, 0.487, 0.27] })
    refuge.ovoid(figure, [0.077, 0.05, 0.113], { at: [x, 0.26, 0.304] })
  }
  refuge.ovoid(figure, [0.235, 0.32, 0.115], { at: [0.15, 0.89, 0.27] })
  for (const side of [-1, 1]) {
    refuge.ovoid(figure, [0.065, 0.224, 0.07], {
      at: [0.15 + side * 0.216, 0.84, 0.27],
    }).rotation.z = side * 0.17
  }
  refuge.ovoid(figure, [0.138, 0.167, 0.13], { at: [0.15, 1.32, 0.27] })

  return root
}
