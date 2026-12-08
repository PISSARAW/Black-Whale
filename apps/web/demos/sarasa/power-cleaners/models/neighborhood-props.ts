import * as T from 'three'
import { cable, group, ink, ivory, mesh, oval, torus, tube } from './geometry'

export function playBall() {
  const root = group('market-play-ball')
  oval(root, 'stitched-ball', {
    radii: [0.15, 0.15, 0.15],
    at: [0, 0, 0],
    color: 0xa37e59,
    metal: 0.04,
  })
  for (let i = 0; i < 3; i++) {
    const seam = torus(root, 'stitched-seam', {
      major: 0.147,
      minor: 0.003,
      at: [0, 0, 0],
      color: 0x615044,
      metal: 0.03,
    })
    seam.rotation.set(0.51 + i * 0.94, i * 1.07, 0)
  }
  return root
}

export function dog() {
  const root = group('stray-dog')
  const coat = 0x9c7658
  const body = group('spine', root, [0, 0.43, 0])
  oval(body, 'ribcage', { radii: [0.2, 0.21, 0.38], at: [0, 0, 0], color: coat })
  oval(body, 'breast', { radii: [0.19, 0.25, 0.23], at: [0, -0.01, 0.22], color: ivory })
  oval(body, 'back-saddle', { radii: [0.198, 0.138, 0.3], at: [0, 0.083, -0.065], color: 0x765540 })
  const head = group('head', body, [0, 0.18, 0.4])
  oval(head, 'skull', { radii: [0.151, 0.155, 0.16], at: [0, 0, 0], color: coat })
  oval(head, 'muzzle', { radii: [0.114, 0.087, 0.133], at: [0, -0.05, 0.137], color: ivory })
  oval(head, 'nose', { radii: [0.067, 0.054, 0.038], at: [0, -0.022, 0.244], color: ink })
  for (const s of [-1, 1]) {
    const ear = oval(head, 'ear', {
      radii: [0.067, 0.152, 0.073],
      at: [s * 0.121, 0.018, -0.015],
      color: 0x624b3e,
    })
    ear.rotation.z = s * 0.29
    oval(head, 'eye', { radii: [0.024, 0.027, 0.013], at: [s * 0.073, 0.026, 0.13], color: ink })
    for (const z of [-0.24, 0.24]) {
      const leg = group(z < 0 ? 'rear-leg' : 'front-leg', body, [s * 0.125, -0.08, z])
      tube(leg, 'leg', { a: [0, 0, 0], b: [0, -0.32, -0.02], ra: 0.068, rb: 0.039, color: coat })
      oval(leg, 'paw', { radii: [0.068, 0.039, 0.096], at: [0, -0.328, 0.023], color: ivory })
    }
  }
  const tail = group('tail', body, [0, 0.09, -0.326])
  cable(tail, 'tail-shape', {
    points: [
      [0, 0, 0],
      [0, 0.065, -0.14],
      [0.04, 0.215, -0.33],
      [0.093, 0.326, -0.38],
    ],
    radius: 0.036,
    color: coat,
  })
  return root
}

export function waterBowl() {
  const root = group('dog-water-bowl')
  const ring = [
    new T.Vector2(0, 0),
    new T.Vector2(0.143, 0),
    new T.Vector2(0.198, 0.09),
    new T.Vector2(0.193, 0.097),
    new T.Vector2(0.177, 0.093),
    new T.Vector2(0.129, 0.021),
    new T.Vector2(0, 0.021),
  ]
  mesh(root, 'enamel-bowl', {
    geometry: new T.LatheGeometry(ring, 32),
    color: 0x6a8da4,
    at: [0, 0, 0],
    metal: 0.21,
  })
  const surface = tube(root, 'water-surface', {
    a: [0, 0.065, 0],
    b: [0, 0.071, 0],
    ra: 0.167,
    rb: 0.167,
    color: 0x668faa,
    sides: 32,
  })
  surface.material = surface.material.clone()
  surface.material.roughness = 0.13
  return root
}
