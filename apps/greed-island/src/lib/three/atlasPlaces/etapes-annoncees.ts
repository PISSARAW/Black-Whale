import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

const plateOutline = [
  [-11, -7],
  [11, -7],
  [12.5, -5.5],
  [12.5, 5.5],
  [11, 7],
  [-11, 7],
  [-12.5, 5.5],
  [-12.5, -5.5],
] as const

function plate(scale: number, depth: number) {
  const shape = new THREE.Shape(
    plateOutline.map(([x, z]) => new THREE.Vector2(x * scale, -z * scale)),
  )
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2)
}

export function build(): THREE.Group {
  const { root, mesh, box, tube } = atlasKit()
  root.name = 'Deux haltes anonymes · schéma de parcours'

  mesh('socle', () => plate(1, 0.76), '#344b47', [0, -0.83, 0])
  mesh('filet', () => plate(0.985, 0.12), '#997c52', [0, -0.18, 0])
  mesh('surface', () => plate(0.956, 0.12), '#617768', [0, -0.12, 0])

  // Les deux repères ont le même symbole de gîte. Leur espacement relève de la composition.
  const stops = [new THREE.Vector3(-5.3, 0, 0.3), new THREE.Vector3(5, 0, -0.55)]
  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-10.8, 0, 2.65),
    stops[0],
    new THREE.Vector3(0, 0, 1.3),
    stops[1],
    new THREE.Vector3(10.85, 0, -2.6),
  ])
  for (const [index, point] of route.getSpacedPoints(27).entries()) {
    if (stops.some((stop) => stop.distanceToSquared(point) < 2.45 ** 2)) continue
    const tangent = route.getTangentAt(index / 27)
    const dash = box('#d7c498', [0.48, 0.075, 0.26], [point.x, 0.038, point.z])
    dash.rotation.y = Math.atan2(-tangent.z, tangent.x)
    dash.name = 'Pavé du chemin des haltes'
  }

  for (const { x, z } of stops) {
    tube('#465d52', 2.23, 2.32, 0.23, [x, 0.115, z], 48)
    tube('#92704b', 1.92, 1.89, 0.6, [x, 0.49, z], 48)
    tube('#d0a967', 2.05, 2, 0.16, [x, 0.83, z], 48)
    tube('#36524e', 1.89, 1.91, 0.095, [x, 0.926, z], 48)

    // Pictogramme de couchage gravé en relief sur le médaillon.
    const ivory = '#f2dfb6'
    box(ivory, [2.4, 0.075, 0.25], [x, 1.01, z + 0.5])
    box(ivory, [0.2, 0.075, 1.47], [x - 1.1, 1.01, z + 0.07])
    box(ivory, [0.2, 0.075, 0.55], [x + 1.1, 1.01, z + 0.53])
    box(ivory, [0.47, 0.075, 0.58], [x - 0.64, 1.01, z - 0.09])
    box(ivory, [1.32, 0.075, 0.72], [x + 0.34, 1.01, z - 0.019])
  }

  return root
}
