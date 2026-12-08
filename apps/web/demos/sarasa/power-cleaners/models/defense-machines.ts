import * as T from 'three'
import { box, brass, cable, group, ink, ivory, oval, steel, torus, tube } from './geometry'
import { bolt, darkSteel, faceStuds, gold, rotor, signal } from './machines'

export function flywheel() {
  const root = group('power-flywheel')
  rotor(root, 'flywheel-rotor', { radius: 1.45 }).position.y = 1.6
  for (const s of [-1, 1]) {
    const half = group(s < 0 ? 'coupler-orange' : 'coupler-purple', root, [s * 1.43, 1.57, 0])
    box(half, 'bearing-housing', {
      size: [0.54, 0.58, 0.75],
      at: [0, 0, 0],
      color: s < 0 ? 0xce652c : 0x7d56ad,
      radius: 0.095,
      metal: 0.34,
    })
    faceStuds(half, 0.158, { h: 0.17, z: 0.383 })
    tube(half, 'coupling-pin', {
      a: [0, 0, 0.02],
      b: [-s * 0.21, 0, 0.02],
      ra: 0.178,
      rb: 0.18,
      color: steel,
    })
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
    torus(wheel, 'tire', { major: 0.34, minor: 0.097, at: [0, 0, 0], color: ink, metal: 0.08 })
    torus(wheel, 'alloy-rim', {
      major: 0.28,
      minor: 0.031,
      at: [0, 0, 0],
      color: steel,
      metal: 0.58,
    })
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 2 * Math.PI
      tube(wheel, 'spoke', {
        a: [0, 0, 0],
        b: [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0],
        ra: 0.013,
        rb: 0.018,
        color: steel,
      })
    }
    tube(wheel, 'brake-hub', {
      a: [0, 0, -0.11],
      b: [0, 0, 0.12],
      ra: 0.095,
      rb: 0.095,
      color: steel,
    })
  }
  box(root, 'power-block', {
    size: [0.42, 0.51, 1.43],
    at: [0, 0.65, 0.04],
    color: gold,
    radius: 0.155,
    metal: 0.25,
  })
  box(root, 'side-pack', {
    size: [0.54, 0.268, 0.71],
    at: [0, 0.62, -0.13],
    color: darkSteel,
    radius: 0.063,
    metal: 0.41,
  })
  box(root, 'saddle', {
    size: [0.365, 0.174, 0.62],
    at: [0, 1.03, -0.33],
    color: ink,
    radius: 0.077,
    metal: 0.06,
  })
  box(root, 'front-fairing', {
    size: [0.39, 0.39, 0.38],
    at: [0, 1.11, 0.63],
    color: gold,
    radius: 0.091,
    metal: 0.32,
  })
  box(root, 'headlamp', {
    size: [0.289, 0.159, 0.092],
    at: [0, 1.13, 0.855],
    color: ivory,
    radius: 0.027,
    metal: 0.24,
  })
  for (const s of [-1, 1]) {
    tube(root, 'front-fork', {
      a: [s * 0.127, 0.42, 1.03],
      b: [s * 0.145, 1.25, 0.61],
      ra: 0.035,
      rb: 0.035,
      color: steel,
    })
    tube(root, 'swing-arm', {
      a: [s * 0.149, 0.41, -0.89],
      b: [s * 0.192, 0.72, -0.14],
      ra: 0.053,
      rb: 0.066,
      color: darkSteel,
    })
    tube(root, 'handlebar', {
      a: [0, 1.29, 0.58],
      b: [s * 0.33, 1.34, 0.49],
      ra: 0.022,
      rb: 0.018,
      color: steel,
    })
    tube(root, 'grip', {
      a: [s * 0.29, 1.337, 0.5],
      b: [s * 0.39, 1.347, 0.479],
      ra: 0.037,
      rb: 0.034,
      color: ink,
    })
    tube(root, 'exhaust', {
      a: [s * 0.225, 0.55, -0.16],
      b: [s * 0.225, 0.65, -1.04],
      ra: 0.057,
      rb: 0.05,
      color: steel,
    })
  }
  return root
}

export function wristSwitch() {
  const root = group('wrist-ignition')
  box(root, 'cast-base', {
    size: [0.16, 0.116, 0.044],
    at: [0, 0, 0],
    color: ink,
    radius: 0.023,
    metal: 0.24,
  })
  box(root, 'strap', {
    size: [0.086, 0.266, 0.033],
    at: [0, 0, -0.015],
    color: 0x284161,
    radius: 0.015,
  })
  torus(root, 'copper-bezel', {
    major: 0.046,
    minor: 0.009,
    at: [0, 0, 0.027],
    color: brass,
    metal: 0.58,
  })
  const dial = group('rotary-control', root, [0, 0, 0.021])
  tube(dial, 'dial-case', {
    a: [0, 0, 0],
    b: [0, 0, 0.023],
    ra: 0.036,
    rb: 0.035,
    color: darkSteel,
  })
  box(dial, 'index-bar', {
    size: [0.017, 0.058, 0.01],
    at: [0, 0, 0.025],
    color: brass,
    radius: 0.004,
    metal: 0.52,
  }).rotation.z = 0.62
  return root
}

export function shield() {
  const root = group('clean-pink-shield')
  const core = oval(root, 'energy-field', {
    radii: [0.58, 0.71, 0.045],
    at: [0, 0, 0],
    color: 0xfc507c,
    metal: 0.05,
  })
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
  const frame = torus(root, 'field-edge', {
    major: 0.58,
    minor: 0.023,
    at: [0, 0, 0.002],
    color: 0xff72a0,
    metal: 0.18,
    glow: 0.77,
  })
  frame.scale.y = 1.225
  const thin = torus(root, 'inner-field-trace', {
    major: 0.53,
    minor: 0.009,
    at: [0, 0, 0.011],
    color: 0xffbaae,
    metal: 0.15,
    glow: 0.5,
  })
  thin.scale.y = 1.225
  box(root, 'wrist-emitter', {
    size: [0.17, 0.19, 0.105],
    at: [0, 0, -0.12],
    color: ink,
    radius: 0.024,
    metal: 0.24,
  })
  torus(root, 'emitter-ring', {
    major: 0.058,
    minor: 0.012,
    at: [0, 0, -0.171],
    color: 0xda5d96,
    metal: 0.4,
    glow: 0.12,
  })
  return root
}

export function winch() {
  const root = group('clean-purple-winch')
  box(root, 'winch-carriage', {
    size: [0.93, 0.17, 0.54],
    at: [0, 0, 0],
    color: 0x343b52,
    radius: 0.042,
    metal: 0.32,
  })
  for (const s of [-1, 1]) {
    box(root, 'pylon', {
      size: [0.13, 0.44, 0.47],
      at: [s * 0.32, 0.24, 0],
      color: 0x744fad,
      radius: 0.06,
      metal: 0.33,
    })
    bolt(root, [s * 0.331, 0.25, 0.25], 0.045)
  }
  const drum = group('rotating-drum', root, [0, 0.29, 0])
  tube(drum, 'axle', { a: [-0.34, 0, 0], b: [0.34, 0, 0], ra: 0.068, rb: 0.068, color: steel })
  tube(drum, 'wire-core', {
    a: [-0.24, 0, 0],
    b: [0.24, 0, 0],
    ra: 0.148,
    rb: 0.148,
    color: darkSteel,
  })
  for (let i = 0; i < 9; i++) {
    const ring = torus(drum, 'coiled-cable', {
      major: 0.149,
      minor: 0.021,
      at: [i * 0.049 - 0.198, 0, 0],
      color: 0x8c719c,
      metal: 0.39,
    })
    ring.rotation.y = Math.PI / 2
  }
  cable(root, 'tether', {
    points: [
      [-0.21, 0.4, 0.124],
      [-0.21, 0.365, 0.4],
      [-0.026, 0.22, 0.65],
      [0.12, 0.12, 1.1],
      [0.09, 0.04, 1.27],
    ],
    radius: 0.025,
    color: steel,
  })
  cable(root, 'grappling-hook', {
    points: [
      [0.09, 0.04, 1.27],
      [0.09, 0.035, 1.46],
      [0.18, 0.028, 1.55],
      [0.29, 0.07, 1.46],
      [0.24, 0.09, 1.38],
    ],
    radius: 0.043,
    color: brass,
  })
  return root
}

export function gauntlets() {
  const root = group('coupling-gauntlets')
  for (const s of [-1, 1]) {
    const parts = group(s < 0 ? 'orange-gauntlet' : 'purple-gauntlet', root, [s * 0.27, 0.15, 0])
    parts.rotation.z = s * 0.34
    const color = s < 0 ? 0xd77436 : 0x79539d
    box(parts, 'forearm-sleeve', {
      size: [0.19, 0.3, 0.21],
      at: [0, 0, 0],
      color: ink,
      radius: 0.055,
    })
    box(parts, 'shell', {
      size: [0.245, 0.23, 0.2],
      at: [0, -0.01, 0.066],
      color,
      radius: 0.069,
      metal: 0.3,
    })
    box(parts, 'hand-pad', {
      size: [0.17, 0.13, 0.13],
      at: [0, -0.196, 0.017],
      color: ivory,
      radius: 0.038,
      metal: 0.07,
    })
    for (let i = 0; i < 4; i++)
      box(parts, 'finger-segment', {
        size: [0.035, 0.078, 0.062],
        at: [i * 0.041 - 0.062, -0.25, 0.059],
        color: ivory,
        radius: 0.017,
        metal: 0.08,
      })
    torus(parts, 'power-insert', {
      major: 0.054,
      minor: 0.015,
      at: [0, 0.018, 0.175],
      color: signal,
      metal: 0.26,
      glow: 1.15,
    })
    box(parts, 'hinge-clasp', {
      size: [0.12, 0.061, 0.018],
      at: [0, 0.093, 0.162],
      color: steel,
      radius: 0.016,
      metal: 0.32,
    })
  }
  return root
}
