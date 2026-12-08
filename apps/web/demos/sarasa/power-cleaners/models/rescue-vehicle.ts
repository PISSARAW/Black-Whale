import * as T from 'three'
import { box, cable, group, ink, ivory, mesh, oval, steel, tube } from './geometry'
import { darkSteel, gold, rust, teal, type Point } from './machines'

export function rescueVehicle() {
  const root = group('rescue-walker')
  root.userData = { poseable: true, scale: '12 m' }
  const body = group('chassis', root, [0, 5.75, 0.15])
  box(body, 'central-casting', {
    size: [4.8, 1.4, 3.8],
    at: [0, 0, 0],
    color: teal,
    radius: 0.29,
    metal: 0.35,
  })
  box(body, 'upper-service-deck', {
    size: [5.3, 0.34, 4.0],
    at: [0, 0.85, 0.1],
    color: rust,
    radius: 0.075,
    metal: 0.42,
  })
  box(body, 'rear-power-pack', {
    size: [3.67, 1.4, 1.36],
    at: [0, 0.4, -1.92],
    color: 0x2d5157,
    radius: 0.19,
    metal: 0.4,
  })
  const cabin = group('cabin', body, [0, 1.85, 0.9])
  box(cabin, 'cabin-shell', {
    size: [2.7, 1.64, 1.85],
    at: [0, 0, 0],
    color: teal,
    radius: 0.16,
    metal: 0.28,
  })
  box(cabin, 'windshield', {
    size: [2.54, 0.9, 0.2],
    at: [0, 0.09, 0.92],
    color: 0x203844,
    radius: 0.06,
    metal: 0.2,
  })
  for (const x of [-0.8, 0, 0.8]) {
    const glazing = box(cabin, 'windshield-lite', {
      size: [0.69, 0.67, 0.092],
      at: [x, 0.135, 1.016],
      color: 0x407580,
      radius: 0.032,
      metal: 0.31,
    })
    glazing.rotation.x = -0.12
  }
  box(cabin, 'sun-visor', {
    size: [2.95, 0.16, 2.1],
    at: [0, 0.73, 0.079],
    color: gold,
    radius: 0.069,
    metal: 0.23,
  })
  for (const side of [-1, 1]) {
    box(cabin, 'side-window', {
      size: [0.09, 0.66, 0.82],
      at: [side * 1.355, 0.11, 0.041],
      color: 0x30545c,
      radius: 0.036,
      metal: 0.34,
    })
    box(cabin, 'headlight-block', {
      size: [0.39, 0.35, 0.21],
      at: [side * 1.1, -0.54, 0.97],
      color: darkSteel,
      radius: 0.07,
      metal: 0.4,
    })
    mesh(cabin, 'lit-headlight', {
      geometry: new T.SphereGeometry(0.138, 16, 10),
      color: ivory,
      at: [side * 1.1, -0.51, 1.095],
      metal: 0.18,
      glow: 0.85,
    })
    const hip = group(side < 0 ? 'walking-link-left' : 'walking-link-right', body, [
      side * 2.15,
      -0.33,
      0,
    ])
    hip.rotation.z = side * 0.36
    oval(hip, 'suspension-gimbal', {
      radii: [0.67, 0.67, 0.67],
      at: [0, 0, 0],
      color: steel,
      metal: 0.56,
    })
    box(hip, 'upper-link', {
      size: [1.04, 2.7, 1.2],
      at: [0, -1.14, 0],
      color: gold,
      radius: 0.155,
      metal: 0.32,
    })
    tube(hip, 'hydraulic-upper', {
      a: [side * 0.65, 0.05, 0.27],
      b: [side * 0.62, -2.31, 0.29],
      ra: 0.13,
      rb: 0.105,
      color: steel,
    })
    const knee = group('knee', hip, [0, -2.36, 0])
    knee.rotation.z = -side * 0.33
    oval(knee, 'joint-bearing', {
      radii: [0.58, 0.58, 0.58],
      at: [0, 0, 0],
      color: darkSteel,
      metal: 0.43,
    })
    box(knee, 'stepped-leg', {
      size: [1.03, 2.5, 1.15],
      at: [0, -1.07, 0],
      color: teal,
      radius: 0.13,
      metal: 0.37,
    })
    for (let k = 0; k < 4; k++)
      box(knee, 'rubber-shield', {
        size: [1.13, 0.22, 0.25],
        at: [0, -0.66 - k * 0.29, 0.61],
        color: darkSteel,
        radius: 0.055,
      })
    const foot = group('tracked-foot', knee, [0, -2.36, -0.1])
    box(foot, 'rubber-track', {
      size: [1.75, 0.87, 3.12],
      at: [0, -0.35, 0.43],
      color: ink,
      radius: 0.35,
      metal: 0.15,
    })
    for (let k = 0; k < 11; k++)
      for (const y of [-0.79, 0.075]) {
        box(foot, 'track-cleat', {
          size: [1.85, 0.11, 0.19],
          at: [0, y, -0.92 + k * 0.26],
          color: darkSteel,
          radius: 0.037,
          metal: 0.27,
        })
      }
    for (const z of [-0.59, 0.08, 0.76, 1.43]) {
      tube(foot, 'track-wheel', {
        a: [-0.88, -0.36, z],
        b: [0.88, -0.36, z],
        ra: 0.325,
        rb: 0.325,
        color: steel,
      })
    }
  }
  const carriage = group('spinning-sweeper', root, [0, 1.04, 2.57])
  box(carriage, 'roller-frame', {
    size: [4.83, 1.31, 1.38],
    at: [0, 0.52, -0.22],
    color: teal,
    radius: 0.22,
    metal: 0.33,
  })
  const brush = group('roller-brush', carriage)
  tube(brush, 'roller-axle', {
    a: [-2.35, 0, 0],
    b: [2.35, 0, 0],
    ra: 0.57,
    rb: 0.57,
    color: darkSteel,
  })
  for (let s = 0; s < 11; s++) {
    const ring = group(`brush-strip-${s + 1}`, brush)
    ring.rotation.x = (s * Math.PI * 2) / 11
    for (let n = 0; n < 12; n++) {
      const block = box(ring, 'bristle-tuft', {
        size: [0.25, 0.39, 0.165],
        at: [-2.1 + n * 0.38, 0.665, 0],
        color: n % 4 === 0 ? 0xc27a3c : 0xe9a957,
        radius: 0.052,
      })
      block.rotation.z = 0.38
    }
  }
  const turret = group('crane-slew', body, [0, 2.08, -1.33])
  tube(turret, 'turntable', {
    a: [0, -0.12, 0],
    b: [0, 0.2, 0],
    ra: 0.76,
    rb: 0.69,
    color: darkSteel,
  })
  const boom = group('crane-boom', turret, [0, 0.24, 0])
  const tip: Point = [-3.68, 2.97, 1.7]
  tube(boom, 'main-box-beam', { a: [0, 0, 0], b: tip, ra: 0.31, rb: 0.2, color: gold, sides: 4 })
  tube(boom, 'hydraulic-cylinder', {
    a: [0, -0.2, -0.3],
    b: [-1.95, 1.44, 0.9],
    ra: 0.19,
    rb: 0.13,
    color: steel,
  })
  cable(boom, 'service-conduit', {
    points: [
      [0.23, -0.01, -0.12],
      [-0.55, 0.61, 0.22],
      [-2.08, 1.36, 1.07],
      [-3.4, 2.72, 1.68],
    ],
    radius: 0.047,
    color: ink,
  })
  const hook = group('crane-hook', boom, tip)
  tube(hook, 'hanger', { a: [0, 0, 0], b: [0, -1.6, 0], ra: 0.029, rb: 0.029, color: ink })
  cable(hook, 'steel-hook', {
    points: [
      [0, -1.6, 0],
      [0, -1.91, 0],
      [0, -2.04, 0.22],
      [0, -1.86, 0.36],
    ],
    radius: 0.105,
    color: steel,
  })
  return root
}
