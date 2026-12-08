import * as T from 'three'
import { box, brass, cable, group, ink, oval, panel, steel, torus, tube } from './geometry'

export { rescueVehicle } from './rescue-vehicle'

export { flywheel, gauntlets, motorcycle, shield, winch, wristSwitch } from './defense-machines'

export const rust = 0x78483f

export const darkSteel = 0x414857

export const gold = 0xf6ad53

export const teal = 0x398b81

export const signal = 0xffc06d

export type Point = [number, number, number]

export function bolt(root: T.Object3D, at: Point, radius = 0.055) {
  return tube(root, 'hex-bolt', {
    a: at,
    b: [at[0], at[1], at[2] + radius * 0.51],
    ra: radius,
    rb: radius,
    color: steel,
    sides: 6,
  })
}

export function faceStuds(root: T.Object3D, w: number, { h, z }: { h: number; z: number }) {
  for (const x of [-w, w]) for (const y of [-h, h]) bolt(root, [x, y, z])
}

export function rotor(
  parent: T.Object3D,
  name: string,
  { radius, teeth = 12 }: { radius: number; teeth?: number },
) {
  const part = group(name, parent)
  torus(part, 'rim', { major: radius, minor: radius * 0.102, at: [0, 0, 0], color: darkSteel })
  torus(part, 'lit-ring', {
    major: radius * 0.78,
    minor: radius * 0.035,
    at: [0, 0, radius * 0.092],
    color: signal,
    metal: 0.35,
    glow: 1.3,
  })
  for (let i = 0; i < teeth; i++) {
    const spoke = group(`sector-${i + 1}`, part)
    spoke.rotation.z = (i * Math.PI * 2) / teeth
    box(spoke, 'locking-tooth', {
      size: [radius * 0.29, radius * 0.19, radius * 0.21],
      at: [0, radius * 0.967, 0],
      color: rust,
      radius: radius * 0.04,
      metal: 0.44,
    })
    if (i % 2 === 0)
      box(spoke, 'spoke', {
        size: [radius * 0.115, radius * 0.51, radius * 0.12],
        at: [0, radius * 0.51, 0],
        color: steel,
        radius: radius * 0.03,
        metal: 0.52,
      })
  }
  tube(part, 'hub', {
    a: [0, 0, -radius * 0.18],
    b: [0, 0, radius * 0.16],
    ra: radius * 0.26,
    rb: radius * 0.24,
    color: brass,
  })
  torus(part, 'hub-seal', {
    major: radius * 0.156,
    minor: radius * 0.026,
    at: [0, 0, radius * 0.166],
    color: ink,
  })
  return part
}

export function grafino() {
  const root = group('grafino')
  root.userData = { poseable: true, scale: '4 m' }
  const waist = group('waist', root, [0, 1.49, 0])
  oval(waist, 'compacted-scrap-core', {
    radii: [0.64, 0.62, 0.48],
    at: [0, 0.46, 0],
    color: darkSteel,
    metal: 0.42,
  })
  for (let i = 0; i < 8; i++) {
    const p = group(`ripped-steel-${i + 1}`, waist)
    p.rotation.y = (i * Math.PI) / 4
    panel(p, 'scrap-hull', {
      points: [
        [-0.44, 0.15],
        [-0.27, 0.64],
        [-0.08, 0.93],
        [0.44, 0.8],
        [0.49, 0.42],
        [0.25, 0.25],
        [0.03, 0.08],
      ],
      depth: 0.085,
      color: i % 3 === 0 ? rust : 0x5b5158,
      at: [0, 0, 0.47 + i * 0.006],
      bevel: 0.017,
    })
    bolt(p, [0.17, 0.65, 0.59], 0.047)
    cable(p, 'exposed-conduit', {
      points: [
        [-0.32, 0.19, 0.59],
        [-0.39, 0.51, 0.65],
        [-0.23, 0.77, 0.62],
        [-0.08, 0.79, 0.51],
      ],
      radius: 0.027,
      color: ink,
    })
  }
  const neck = group('head', waist, [0, 1.14, 0.2])
  oval(neck, 'stressed-foundry-shell', {
    radii: [0.46, 0.4, 0.42],
    at: [0, 0.035, 0],
    color: 0x383947,
    metal: 0.54,
  })
  panel(neck, 'jaw-casting', {
    points: [
      [-0.49, 0.03],
      [-0.24, -0.26],
      [0, -0.32],
      [0.27, -0.23],
      [0.46, -0.03],
      [0.36, 0.1],
      [-0.36, 0.12],
    ],
    depth: 0.09,
    color: rust,
    at: [0, 0, 0.29],
    bevel: 0.026,
  })
  for (const s of [-1, 1]) {
    const socket = box(neck, 'eye-socket', {
      size: [0.305, 0.129, 0.11],
      at: [s * 0.165, 0.07, 0.37],
      color: ink,
      radius: 0.032,
      metal: 0.46,
    })
    socket.rotation.z = s * 0.27
    for (let i = 0; i < 5; i++) {
      const lamp = oval(neck, 'filament-lamp', {
        radii: [0.022, 0.028, 0.025],
        at: [s * (0.047 + i * 0.048), 0.039 + i * 0.014, 0.431],
        color: signal,
        metal: 0.26,
      })
      lamp.material = lamp.material.clone()
      lamp.material.emissive.set(signal)
      lamp.material.emissiveIntensity = 1.6
    }
    const cheek = box(neck, 'cheek-rib', {
      size: [0.14, 0.29, 0.12],
      at: [s * 0.34, -0.07, 0.372],
      color: darkSteel,
      radius: 0.028,
      metal: 0.28,
    })
    cheek.rotation.z = -s * 0.32
  }
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 0.084
    cable(neck, 'braided-crown', {
      points: [
        [x, 0.11, -0.19],
        [x * 1.35, 0.37, -0.43],
        [x * 1.6, 0.59 + (i % 3) * 0.1, -0.18],
        [x * 1.21, 0.46, 0.08],
        [x, 0.29, 0.18],
      ],
      radius: 0.033,
      color: i % 3 === 0 ? rust : ink,
    })
  }
  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right'
    const shoulder = group(`shoulder-${label}`, waist, [side * 0.67, 0.74, 0.01])
    shoulder.rotation.z = side * 0.19
    oval(shoulder, 'bearing', {
      radii: [0.318, 0.275, 0.312],
      at: [0, 0, 0],
      color: darkSteel,
      metal: 0.47,
    })
    box(shoulder, 'plated-upper-arm', {
      size: [0.38, 0.63, 0.36],
      at: [side * 0.071, -0.26, 0],
      color: rust,
      radius: 0.065,
      metal: 0.37,
    })
    const elbow = group(`elbow-${label}`, shoulder, [side * 0.11, -0.62, 0])
    elbow.rotation.x = -0.26
    oval(elbow, 'pin', { radii: [0.216, 0.198, 0.197], at: [0, 0, 0], color: steel, metal: 0.48 })
    box(elbow, 'forearm-casing', {
      size: [0.35, 0.53, 0.42],
      at: [0, -0.24, 0.045],
      color: 0x50505b,
      radius: 0.065,
      metal: 0.42,
    })
    cable(elbow, 'pressure-line', {
      points: [
        [side * 0.14, 0.06, 0.12],
        [side * 0.26, -0.065, 0.16],
        [side * 0.21, -0.37, 0.22],
        [side * 0.085, -0.49, 0.11],
      ],
      radius: 0.03,
      color: brass,
    })
    const claw = group(`claw-${label}`, elbow, [0, -0.53, 0.1])
    oval(claw, 'palm', { radii: [0.23, 0.155, 0.21], at: [0, 0, 0], color: rust, metal: 0.33 })
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.142
      const finger = group(`finger-${i + 1}`, claw, [x, -0.06, 0.1])
      finger.rotation.z = (i - 1) * 0.14
      cable(finger, 'hook', {
        points: [
          [0, 0, 0],
          [0, -0.2, 0.06],
          [0, -0.35, 0.145],
          [0, -0.39, 0.225],
          [0, -0.315, 0.264],
        ],
        radius: 0.051,
        color: steel,
      })
    }
    const hip = group(`hip-${label}`, root, [side * 0.41, 1.36, -0.075])
    oval(hip, 'hip-bushing', {
      radii: [0.257, 0.22, 0.26],
      at: [0, 0, 0],
      color: darkSteel,
      metal: 0.41,
    })
    box(hip, 'upper-leg', {
      size: [0.31, 0.53, 0.38],
      at: [0, -0.24, 0],
      color: 0x61515a,
      radius: 0.068,
      metal: 0.37,
    })
    const knee = group(`knee-${label}`, hip, [0, -0.57, 0.026])
    oval(knee, 'knuckle', {
      radii: [0.22, 0.19, 0.24],
      at: [0, 0, 0.016],
      color: rust,
      metal: 0.31,
    })
    box(knee, 'lower-leg', {
      size: [0.355, 0.59, 0.35],
      at: [0, -0.27, 0],
      color: darkSteel,
      radius: 0.069,
      metal: 0.29,
    })
    const foot = group(`foot-${label}`, knee, [0, -0.59, 0.097])
    box(foot, 'tread', {
      size: [0.46, 0.22, 0.7],
      at: [0, -0.09, 0.104],
      color: 0x282e37,
      radius: 0.058,
      metal: 0.24,
    })
    for (let i = 0; i < 3; i++)
      box(foot, 'tooth', {
        size: [0.13, 0.14, 0.12],
        at: [(i - 1) * 0.15, -0.084, 0.461],
        color: rust,
        radius: 0.025,
        metal: 0.27,
      })
  }
  return root
}
