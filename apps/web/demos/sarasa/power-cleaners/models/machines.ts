import * as T from 'three'
import {
  box,
  brass,
  cable,
  group,
  ink,
  ivory,
  mesh,
  oval,
  panel,
  steel,
  torus,
  tube,
} from './geometry'

const rust = 0x78483f
const darkSteel = 0x414857
const gold = 0xf6ad53
const teal = 0x398b81
const signal = 0xffc06d
type Point = [number, number, number]

function bolt(root: T.Object3D, at: Point, radius = 0.055) {
  return tube(root, 'hex-bolt', at, [at[0], at[1], at[2] + radius * 0.51], radius, radius, steel, 6)
}

function faceStuds(root: T.Object3D, w: number, h: number, z: number) {
  for (const x of [-w, w]) for (const y of [-h, h]) bolt(root, [x, y, z])
}

function rotor(parent: T.Object3D, name: string, radius: number, teeth = 12) {
  const part = group(name, parent)
  torus(part, 'rim', radius, radius * 0.102, [0, 0, 0], darkSteel)
  torus(part, 'lit-ring', radius * 0.78, radius * 0.035, [0, 0, radius * 0.092], signal, 0.35, 1.3)
  for (let i = 0; i < teeth; i++) {
    const spoke = group(`sector-${i + 1}`, part)
    spoke.rotation.z = (i * Math.PI * 2) / teeth
    box(
      spoke,
      'locking-tooth',
      [radius * 0.29, radius * 0.19, radius * 0.21],
      [0, radius * 0.967, 0],
      rust,
      radius * 0.04,
      0.44,
    )
    if (i % 2 === 0)
      box(
        spoke,
        'spoke',
        [radius * 0.115, radius * 0.51, radius * 0.12],
        [0, radius * 0.51, 0],
        steel,
        radius * 0.03,
        0.52,
      )
  }
  tube(
    part,
    'hub',
    [0, 0, -radius * 0.18],
    [0, 0, radius * 0.16],
    radius * 0.26,
    radius * 0.24,
    brass,
  )
  torus(part, 'hub-seal', radius * 0.156, radius * 0.026, [0, 0, radius * 0.166], ink)
  return part
}

export function grafino() {
  const root = group('grafino')
  root.userData = { poseable: true, scale: '4 m' }
  const waist = group('waist', root, [0, 1.49, 0])
  oval(waist, 'compacted-scrap-core', [0.64, 0.62, 0.48], [0, 0.46, 0], darkSteel, 0.42)
  for (let i = 0; i < 8; i++) {
    const p = group(`ripped-steel-${i + 1}`, waist)
    p.rotation.y = (i * Math.PI) / 4
    panel(
      p,
      'scrap-hull',
      [
        [-0.44, 0.15],
        [-0.27, 0.64],
        [-0.08, 0.93],
        [0.44, 0.8],
        [0.49, 0.42],
        [0.25, 0.25],
        [0.03, 0.08],
      ],
      0.085,
      i % 3 === 0 ? rust : 0x5b5158,
      [0, 0, 0.47 + i * 0.006],
      0.017,
    )
    bolt(p, [0.17, 0.65, 0.59], 0.047)
    cable(
      p,
      'exposed-conduit',
      [
        [-0.32, 0.19, 0.59],
        [-0.39, 0.51, 0.65],
        [-0.23, 0.77, 0.62],
        [-0.08, 0.79, 0.51],
      ],
      0.027,
      ink,
    )
  }
  const neck = group('head', waist, [0, 1.14, 0.2])
  oval(neck, 'stressed-foundry-shell', [0.46, 0.4, 0.42], [0, 0.035, 0], 0x383947, 0.54)
  panel(
    neck,
    'jaw-casting',
    [
      [-0.49, 0.03],
      [-0.24, -0.26],
      [0, -0.32],
      [0.27, -0.23],
      [0.46, -0.03],
      [0.36, 0.1],
      [-0.36, 0.12],
    ],
    0.09,
    rust,
    [0, 0, 0.29],
    0.026,
  )
  for (const s of [-1, 1]) {
    const socket = box(
      neck,
      'eye-socket',
      [0.305, 0.129, 0.11],
      [s * 0.165, 0.07, 0.37],
      ink,
      0.032,
      0.46,
    )
    socket.rotation.z = s * 0.27
    for (let i = 0; i < 5; i++) {
      const lamp = oval(
        neck,
        'filament-lamp',
        [0.022, 0.028, 0.025],
        [s * (0.047 + i * 0.048), 0.039 + i * 0.014, 0.431],
        signal,
        0.26,
      )
      lamp.material = lamp.material.clone()
      lamp.material.emissive.set(signal)
      lamp.material.emissiveIntensity = 1.6
    }
    const cheek = box(
      neck,
      'cheek-rib',
      [0.14, 0.29, 0.12],
      [s * 0.34, -0.07, 0.372],
      darkSteel,
      0.028,
      0.28,
    )
    cheek.rotation.z = -s * 0.32
  }
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 0.084
    cable(
      neck,
      'braided-crown',
      [
        [x, 0.11, -0.19],
        [x * 1.35, 0.37, -0.43],
        [x * 1.6, 0.59 + (i % 3) * 0.1, -0.18],
        [x * 1.21, 0.46, 0.08],
        [x, 0.29, 0.18],
      ],
      0.033,
      i % 3 === 0 ? rust : ink,
    )
  }
  for (const side of [-1, 1]) {
    const label = side < 0 ? 'left' : 'right'
    const shoulder = group(`shoulder-${label}`, waist, [side * 0.67, 0.74, 0.01])
    shoulder.rotation.z = side * 0.19
    oval(shoulder, 'bearing', [0.318, 0.275, 0.312], [0, 0, 0], darkSteel, 0.47)
    box(
      shoulder,
      'plated-upper-arm',
      [0.38, 0.63, 0.36],
      [side * 0.071, -0.26, 0],
      rust,
      0.065,
      0.37,
    )
    const elbow = group(`elbow-${label}`, shoulder, [side * 0.11, -0.62, 0])
    elbow.rotation.x = -0.26
    oval(elbow, 'pin', [0.216, 0.198, 0.197], [0, 0, 0], steel, 0.48)
    box(elbow, 'forearm-casing', [0.35, 0.53, 0.42], [0, -0.24, 0.045], 0x50505b, 0.065, 0.42)
    cable(
      elbow,
      'pressure-line',
      [
        [side * 0.14, 0.06, 0.12],
        [side * 0.26, -0.065, 0.16],
        [side * 0.21, -0.37, 0.22],
        [side * 0.085, -0.49, 0.11],
      ],
      0.03,
      brass,
    )
    const claw = group(`claw-${label}`, elbow, [0, -0.53, 0.1])
    oval(claw, 'palm', [0.23, 0.155, 0.21], [0, 0, 0], rust, 0.33)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.142
      const finger = group(`finger-${i + 1}`, claw, [x, -0.06, 0.1])
      finger.rotation.z = (i - 1) * 0.14
      cable(
        finger,
        'hook',
        [
          [0, 0, 0],
          [0, -0.2, 0.06],
          [0, -0.35, 0.145],
          [0, -0.39, 0.225],
          [0, -0.315, 0.264],
        ],
        0.051,
        steel,
      )
    }
    const hip = group(`hip-${label}`, root, [side * 0.41, 1.36, -0.075])
    oval(hip, 'hip-bushing', [0.257, 0.22, 0.26], [0, 0, 0], darkSteel, 0.41)
    box(hip, 'upper-leg', [0.31, 0.53, 0.38], [0, -0.24, 0], 0x61515a, 0.068, 0.37)
    const knee = group(`knee-${label}`, hip, [0, -0.57, 0.026])
    oval(knee, 'knuckle', [0.22, 0.19, 0.24], [0, 0, 0.016], rust, 0.31)
    box(knee, 'lower-leg', [0.355, 0.59, 0.35], [0, -0.27, 0], darkSteel, 0.069, 0.29)
    const foot = group(`foot-${label}`, knee, [0, -0.59, 0.097])
    box(foot, 'tread', [0.46, 0.22, 0.7], [0, -0.09, 0.104], 0x282e37, 0.058, 0.24)
    for (let i = 0; i < 3; i++)
      box(foot, 'tooth', [0.13, 0.14, 0.12], [(i - 1) * 0.15, -0.084, 0.461], rust, 0.025, 0.27)
  }
  return root
}

export function rescueVehicle() {
  const root = group('rescue-walker')
  root.userData = { poseable: true, scale: '12 m' }
  const body = group('chassis', root, [0, 5.75, 0.15])
  box(body, 'central-casting', [4.8, 1.4, 3.8], [0, 0, 0], teal, 0.29, 0.35)
  box(body, 'upper-service-deck', [5.3, 0.34, 4.0], [0, 0.85, 0.1], rust, 0.075, 0.42)
  box(body, 'rear-power-pack', [3.67, 1.4, 1.36], [0, 0.4, -1.92], 0x2d5157, 0.19, 0.4)
  const cabin = group('cabin', body, [0, 1.85, 0.9])
  box(cabin, 'cabin-shell', [2.7, 1.64, 1.85], [0, 0, 0], teal, 0.16, 0.28)
  box(cabin, 'windshield', [2.54, 0.9, 0.2], [0, 0.09, 0.92], 0x203844, 0.06, 0.2)
  for (const x of [-0.8, 0, 0.8]) {
    const glazing = box(
      cabin,
      'windshield-lite',
      [0.69, 0.67, 0.092],
      [x, 0.135, 1.016],
      0x407580,
      0.032,
      0.31,
    )
    glazing.rotation.x = -0.12
  }
  box(cabin, 'sun-visor', [2.95, 0.16, 2.1], [0, 0.73, 0.079], gold, 0.069, 0.23)
  for (const side of [-1, 1]) {
    box(
      cabin,
      'side-window',
      [0.09, 0.66, 0.82],
      [side * 1.355, 0.11, 0.041],
      0x30545c,
      0.036,
      0.34,
    )
    box(
      cabin,
      'headlight-block',
      [0.39, 0.35, 0.21],
      [side * 1.1, -0.54, 0.97],
      darkSteel,
      0.07,
      0.4,
    )
    mesh(
      cabin,
      'lit-headlight',
      new T.SphereGeometry(0.138, 16, 10),
      ivory,
      [side * 1.1, -0.51, 1.095],
      0.18,
      0.85,
    )
    const hip = group(side < 0 ? 'walking-link-left' : 'walking-link-right', body, [
      side * 2.15,
      -0.33,
      0,
    ])
    hip.rotation.z = side * 0.36
    oval(hip, 'suspension-gimbal', [0.67, 0.67, 0.67], [0, 0, 0], steel, 0.56)
    box(hip, 'upper-link', [1.04, 2.7, 1.2], [0, -1.14, 0], gold, 0.155, 0.32)
    tube(
      hip,
      'hydraulic-upper',
      [side * 0.65, 0.05, 0.27],
      [side * 0.62, -2.31, 0.29],
      0.13,
      0.105,
      steel,
    )
    const knee = group('knee', hip, [0, -2.36, 0])
    knee.rotation.z = -side * 0.33
    oval(knee, 'joint-bearing', [0.58, 0.58, 0.58], [0, 0, 0], darkSteel, 0.43)
    box(knee, 'stepped-leg', [1.03, 2.5, 1.15], [0, -1.07, 0], teal, 0.13, 0.37)
    for (let k = 0; k < 4; k++)
      box(knee, 'rubber-shield', [1.13, 0.22, 0.25], [0, -0.66 - k * 0.29, 0.61], darkSteel, 0.055)
    const foot = group('tracked-foot', knee, [0, -2.36, -0.1])
    box(foot, 'rubber-track', [1.75, 0.87, 3.12], [0, -0.35, 0.43], ink, 0.35, 0.15)
    for (let k = 0; k < 11; k++)
      for (const y of [-0.79, 0.075]) {
        box(
          foot,
          'track-cleat',
          [1.85, 0.11, 0.19],
          [0, y, -0.92 + k * 0.26],
          darkSteel,
          0.037,
          0.27,
        )
      }
    for (const z of [-0.59, 0.08, 0.76, 1.43]) {
      tube(foot, 'track-wheel', [-0.88, -0.36, z], [0.88, -0.36, z], 0.325, 0.325, steel)
    }
  }
  const carriage = group('spinning-sweeper', root, [0, 1.04, 2.57])
  box(carriage, 'roller-frame', [4.83, 1.31, 1.38], [0, 0.52, -0.22], teal, 0.22, 0.33)
  const brush = group('roller-brush', carriage)
  tube(brush, 'roller-axle', [-2.35, 0, 0], [2.35, 0, 0], 0.57, 0.57, darkSteel)
  for (let s = 0; s < 11; s++) {
    const ring = group(`brush-strip-${s + 1}`, brush)
    ring.rotation.x = (s * Math.PI * 2) / 11
    for (let n = 0; n < 12; n++) {
      const block = box(
        ring,
        'bristle-tuft',
        [0.25, 0.39, 0.165],
        [-2.1 + n * 0.38, 0.665, 0],
        n % 4 === 0 ? 0xc27a3c : 0xe9a957,
        0.052,
      )
      block.rotation.z = 0.38
    }
  }
  const turret = group('crane-slew', body, [0, 2.08, -1.33])
  tube(turret, 'turntable', [0, -0.12, 0], [0, 0.2, 0], 0.76, 0.69, darkSteel)
  const boom = group('crane-boom', turret, [0, 0.24, 0])
  const tip: Point = [-3.68, 2.97, 1.7]
  tube(boom, 'main-box-beam', [0, 0, 0], tip, 0.31, 0.2, gold, 4)
  tube(boom, 'hydraulic-cylinder', [0, -0.2, -0.3], [-1.95, 1.44, 0.9], 0.19, 0.13, steel)
  cable(
    boom,
    'service-conduit',
    [
      [0.23, -0.01, -0.12],
      [-0.55, 0.61, 0.22],
      [-2.08, 1.36, 1.07],
      [-3.4, 2.72, 1.68],
    ],
    0.047,
    ink,
  )
  const hook = group('crane-hook', boom, tip)
  tube(hook, 'hanger', [0, 0, 0], [0, -1.6, 0], 0.029, 0.029, ink)
  cable(
    hook,
    'steel-hook',
    [
      [0, -1.6, 0],
      [0, -1.91, 0],
      [0, -2.04, 0.22],
      [0, -1.86, 0.36],
    ],
    0.105,
    steel,
  )
  return root
}

export function flywheel() {
  const root = group('power-flywheel')
  rotor(root, 'flywheel-rotor', 1.45).position.y = 1.6
  for (const s of [-1, 1]) {
    const half = group(s < 0 ? 'coupler-orange' : 'coupler-purple', root, [s * 1.43, 1.57, 0])
    box(
      half,
      'bearing-housing',
      [0.54, 0.58, 0.75],
      [0, 0, 0],
      s < 0 ? 0xce652c : 0x7d56ad,
      0.095,
      0.34,
    )
    faceStuds(half, 0.158, 0.17, 0.383)
    tube(half, 'coupling-pin', [0, 0, 0.02], [-s * 0.21, 0, 0.02], 0.178, 0.18, steel)
  }
  return root
}

export function motorcycle() {
  const root = group('clean-yellow-utility-bike')
  root.userData = { poseable: true }
  for (const [name, z] of [
    ['rear', -0.9],
    ['front', 1.03],
  ] as const) {
    const wheel = group(`wheel-${name}`, root, [0, 0.42, z])
    wheel.rotation.y = Math.PI / 2
    torus(wheel, 'tire', 0.34, 0.097, [0, 0, 0], ink, 0.08)
    torus(wheel, 'alloy-rim', 0.28, 0.031, [0, 0, 0], steel, 0.58)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 2 * Math.PI
      tube(
        wheel,
        'spoke',
        [0, 0, 0],
        [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0],
        0.013,
        0.018,
        steel,
      )
    }
    tube(wheel, 'brake-hub', [0, 0, -0.11], [0, 0, 0.12], 0.095, 0.095, steel)
  }
  box(root, 'power-block', [0.42, 0.51, 1.43], [0, 0.65, 0.04], gold, 0.155, 0.25)
  box(root, 'side-pack', [0.54, 0.268, 0.71], [0, 0.62, -0.13], darkSteel, 0.063, 0.41)
  box(root, 'saddle', [0.365, 0.174, 0.62], [0, 1.03, -0.33], ink, 0.077, 0.06)
  box(root, 'front-fairing', [0.39, 0.39, 0.38], [0, 1.11, 0.63], gold, 0.091, 0.32)
  box(root, 'headlamp', [0.289, 0.159, 0.092], [0, 1.13, 0.855], ivory, 0.027, 0.24)
  for (const s of [-1, 1]) {
    tube(root, 'front-fork', [s * 0.127, 0.42, 1.03], [s * 0.145, 1.25, 0.61], 0.035, 0.035, steel)
    tube(
      root,
      'swing-arm',
      [s * 0.149, 0.41, -0.89],
      [s * 0.192, 0.72, -0.14],
      0.053,
      0.066,
      darkSteel,
    )
    tube(root, 'handlebar', [0, 1.29, 0.58], [s * 0.33, 1.34, 0.49], 0.022, 0.018, steel)
    tube(root, 'grip', [s * 0.29, 1.337, 0.5], [s * 0.39, 1.347, 0.479], 0.037, 0.034, ink)
    tube(root, 'exhaust', [s * 0.225, 0.55, -0.16], [s * 0.225, 0.65, -1.04], 0.057, 0.05, steel)
  }
  return root
}

export function wristSwitch() {
  const root = group('wrist-ignition')
  box(root, 'cast-base', [0.16, 0.116, 0.044], [0, 0, 0], ink, 0.023, 0.24)
  box(root, 'strap', [0.086, 0.266, 0.033], [0, 0, -0.015], 0x284161, 0.015)
  torus(root, 'copper-bezel', 0.046, 0.009, [0, 0, 0.027], brass, 0.58)
  const dial = group('rotary-control', root, [0, 0, 0.021])
  tube(dial, 'dial-case', [0, 0, 0], [0, 0, 0.023], 0.036, 0.035, darkSteel)
  box(dial, 'index-bar', [0.017, 0.058, 0.01], [0, 0, 0.025], brass, 0.004, 0.52).rotation.z = 0.62
  return root
}

export function shield() {
  const root = group('clean-pink-shield')
  const core = oval(root, 'energy-field', [0.58, 0.71, 0.045], [0, 0, 0], 0xfc507c, 0.05)
  core.material = new T.MeshPhysicalMaterial({
    color: 0xff608f,
    transparent: true,
    opacity: 0.32,
    roughness: 0.25,
    metalness: 0.02,
    emissive: 0xec286b,
    emissiveIntensity: 0.31,
    depthWrite: false,
  })
  const frame = torus(root, 'field-edge', 0.58, 0.023, [0, 0, 0.002], 0xff72a0, 0.18, 0.77)
  frame.scale.y = 1.225
  const thin = torus(root, 'inner-field-trace', 0.53, 0.009, [0, 0, 0.011], 0xffbaae, 0.15, 0.5)
  thin.scale.y = 1.225
  box(root, 'wrist-emitter', [0.17, 0.19, 0.105], [0, 0, -0.12], ink, 0.024, 0.24)
  torus(root, 'emitter-ring', 0.058, 0.012, [0, 0, -0.171], 0xda5d96, 0.4, 0.12)
  return root
}

export function winch() {
  const root = group('clean-purple-winch')
  box(root, 'winch-carriage', [0.93, 0.17, 0.54], [0, 0, 0], 0x343b52, 0.042, 0.32)
  for (const s of [-1, 1]) {
    box(root, 'pylon', [0.13, 0.44, 0.47], [s * 0.32, 0.24, 0], 0x744fad, 0.06, 0.33)
    bolt(root, [s * 0.331, 0.25, 0.25], 0.045)
  }
  const drum = group('rotating-drum', root, [0, 0.29, 0])
  tube(drum, 'axle', [-0.34, 0, 0], [0.34, 0, 0], 0.068, 0.068, steel)
  tube(drum, 'wire-core', [-0.24, 0, 0], [0.24, 0, 0], 0.148, 0.148, darkSteel)
  for (let i = 0; i < 9; i++) {
    const ring = torus(
      drum,
      'coiled-cable',
      0.149,
      0.021,
      [i * 0.049 - 0.198, 0, 0],
      0x8c719c,
      0.39,
    )
    ring.rotation.y = Math.PI / 2
  }
  cable(
    root,
    'tether',
    [
      [-0.21, 0.4, 0.124],
      [-0.21, 0.365, 0.4],
      [-0.026, 0.22, 0.65],
      [0.12, 0.12, 1.1],
      [0.09, 0.04, 1.27],
    ],
    0.025,
    steel,
  )
  cable(
    root,
    'grappling-hook',
    [
      [0.09, 0.04, 1.27],
      [0.09, 0.035, 1.46],
      [0.18, 0.028, 1.55],
      [0.29, 0.07, 1.46],
      [0.24, 0.09, 1.38],
    ],
    0.043,
    brass,
  )
  return root
}

export function gauntlets() {
  const root = group('coupling-gauntlets')
  for (const s of [-1, 1]) {
    const parts = group(s < 0 ? 'orange-gauntlet' : 'purple-gauntlet', root, [s * 0.27, 0.15, 0])
    parts.rotation.z = s * 0.34
    const color = s < 0 ? 0xd77436 : 0x79539d
    box(parts, 'forearm-sleeve', [0.19, 0.3, 0.21], [0, 0, 0], ink, 0.055)
    box(parts, 'shell', [0.245, 0.23, 0.2], [0, -0.01, 0.066], color, 0.069, 0.3)
    box(parts, 'hand-pad', [0.17, 0.13, 0.13], [0, -0.196, 0.017], ivory, 0.038, 0.07)
    for (let i = 0; i < 4; i++)
      box(
        parts,
        'finger-segment',
        [0.035, 0.078, 0.062],
        [i * 0.041 - 0.062, -0.25, 0.059],
        ivory,
        0.017,
        0.08,
      )
    torus(parts, 'power-insert', 0.054, 0.015, [0, 0.018, 0.175], signal, 0.26, 1.15)
    box(parts, 'hinge-clasp', [0.12, 0.061, 0.018], [0, 0.093, 0.162], steel, 0.016, 0.32)
  }
  return root
}
