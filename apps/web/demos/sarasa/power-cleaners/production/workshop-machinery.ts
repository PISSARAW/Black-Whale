import * as T from 'three'
import {
  box,
  brass,
  cable,
  group,
  ink,
  ivory,
  material,
  oval,
  panel,
  steel,
  torus,
  tube,
} from '../models/geometry'
import { debris, gantry, repairs } from '../models/sets'
import { rescueVehicle } from '../models/machines'
import {
  amber,
  beam,
  bolt,
  cement,
  instance,
  iron,
  navy,
  random,
  rust,
  slab,
  teal,
} from './workshop-geometry'
import { carShell, crane, train } from './workshop-district'

export function scrapVortex() {
  const root = group('cyclone-ferraille')
  const rng = random(551)
  const sources = [debris(), carShell(), train()]
  for (let i = 0; i < 75; i++) {
    const n = i / 75
    const a = i * 0.76,
      r = 2.44 - n * 1.12
    const body = sources[i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0].clone(true)
    instance(root, body, {
      at: [Math.sin(a) * r, n * 8.86, Math.cos(a) * r],
      scale: (0.22 + rng() * 0.16) * (i % 9 === 0 ? 0.85 : 1),
      angle: a,
    })
    body.rotation.x = 0.21 + rng() * 1.15
    body.rotation.z = rng() * 0.8 - 0.4
  }
  return root
}

export function couplingStation() {
  const root = group('couplage-coaxial-macro')
  const core = group('cage-rotor', root, [0, 1.57, 0])
  for (let n = 0; n < 5; n++) {
    const ring = torus(core, 'couronne-concentrique', {
      major: 1.06 + n * 0.18,
      minor: 0.074,
      at: [0, 0, (n - 2) * 0.17],
      color: n % 2 ? steel : brass,
    })
    ring.rotation.y = Math.PI / 2
  }
  for (const s of [-1, 1]) {
    const assembly = group(s < 0 ? 'coupleur-orange' : 'coupleur-violet', core, [s * 1.35, 0, 0])
    tube(assembly, 'logement', {
      a: [0, 0, 0],
      b: [s * 0.89, 0, 0],
      ra: 0.49,
      rb: 0.46,
      color: s < 0 ? 0xc16537 : 0x684d93,
      sides: 12,
    })
    const glass = tube(assembly, 'douille-transparente', {
      a: [0, 0, 0],
      b: [-s * 0.52, 0, 0],
      ra: 0.29,
      rb: 0.29,
      color: amber,
      sides: 32,
    })
    glass.material = new T.MeshPhysicalMaterial({
      color: 0xffb56b,
      transparent: true,
      opacity: 0.38,
      metalness: 0.15,
      roughness: 0.13,
      emissive: 0xfd7e29,
      emissiveIntensity: 0.42,
    })
    tube(assembly, 'axe-interne', {
      a: [-s * 0.56, 0, 0],
      b: [s * 0.57, 0, 0],
      ra: 0.128,
      rb: 0.128,
      color: iron,
    })
    for (let i = 0; i < 5; i++) {
      const ring = torus(assembly, 'spire-incandescente', {
        major: 0.278,
        minor: 0.018,
        at: [-s * 0.108 * i, 0, 0],
        color: amber,
        metal: 0.4,
        glow: 2.4,
      })
      ring.rotation.y = Math.PI / 2
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      tube(assembly, 'boulon-de-bride', {
        a: [s * 0.08, Math.cos(a) * 0.379, Math.sin(a) * 0.379],
        b: [-s * 0.03, Math.cos(a) * 0.379, Math.sin(a) * 0.379],
        ra: 0.046,
        rb: 0.043,
        color: steel,
        sides: 6,
      })
    }
    cable(assembly, 'flexible-coupleur', {
      points: [
        [s * 0.53, -0.3, 0.26],
        [s * 0.79, -0.67, 0.33],
        [s * 1.04, -0.94, 0.09],
        [s * 1.39, -1.11, -0.28],
      ],
      radius: 0.064,
      color: navy,
    })
  }
  return root
}

export function industrialWheel(radius = 4.3) {
  const root = group('rotor-architectural-six-branches')
  const wheel = group('rotor-mobile', root, [0, radius + 0.19, 0])
  for (let i = 0; i < 4; i++)
    torus(wheel, 'jante-gorge', {
      major: radius - i * 0.084,
      minor: 0.116,
      at: [0, 0, 0.24 - i * 0.195],
      color: i % 2 ? rust : brass,
      metal: 0.55,
    })
  for (let i = 0; i < 6; i++) {
    const spoke = group(`branche-${i + 1}`, wheel)
    spoke.rotation.z = (i * Math.PI) / 3
    box(spoke, 'âme-de-branche', {
      size: [0.49, radius - 0.46, 0.36],
      at: [0, radius * 0.51, 0.17],
      color: rust,
      radius: 0.065,
      metal: 0.37,
    })
    for (const s of [-1, 1]) {
      beam(spoke, 'bord-de-branche', {
        a: [s * 0.24, 0.44, 0.38],
        b: [s * 0.24, radius - 0.2, 0.38],
        width: 0.062,
        color: brass,
      })
      for (let n = 0; n < 10; n++) bolt(spoke, [s * 0.22, 0.6 + n * radius * 0.082, 0.38], 0.028)
    }
  }
  for (let i = 0; i < 4; i++)
    torus(wheel, 'moyeu-fretté', {
      major: radius * (0.21 - i * 0.042),
      minor: 0.073,
      at: [0, 0, 0.34 + i * 0.024],
      color: i % 2 ? steel : rust,
    })
  tube(wheel, 'palier-axe', {
    a: [0, 0, -0.89],
    b: [0, 0, 0.53],
    ra: radius * 0.14,
    rb: radius * 0.125,
    color: steel,
  })
  const frame = group('carter-fixe', root)
  torus(frame, 'anneau-stator', {
    major: radius + 0.52,
    minor: 0.3,
    at: [0, radius + 0.19, -0.46],
    color: iron,
    metal: 0.49,
  })
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    const light = oval(frame, 'voyant', {
      radii: [0.069, 0.069, 0.069],
      at: [Math.cos(a) * (radius + 0.43), radius + 0.19 + Math.sin(a) * (radius + 0.43), -0.16],
      color: amber,
    })
    light.material = material(amber, 0, 1.75)
  }
  return root
}

export function wheelHall() {
  const root = group('hall-du-grand-rotor')
  instance(root, industrialWheel(), {})
  slab(root, 'dalle-basse', { dimensions: [16, 0.31, 12], at: [0, -0.18, 2], color: navy })
  for (const s of [-1, 1]) {
    const x = s * 5.4
    for (const y of [1.01, 2.71, 5.75]) {
      slab(root, 'coursive', { dimensions: [2, 0.2, 9], at: [x, y, 1.9], color: iron })
      beam(root, 'rambarde', {
        a: [x - s * 0.98, y + 0.75, -2.61],
        b: [x - s * 0.98, y + 0.75, 6.38],
        width: 0.06,
        color: brass,
      })
      for (let i = 0; i < 7; i++)
        beam(root, 'potelet', {
          a: [x - s * 0.98, y, -2.64 + i * 1.49],
          b: [x - s * 0.98, y + 0.75, -2.64 + i * 1.49],
          width: 0.059,
          color: iron,
        })
    }
    beam(root, 'poteau', { a: [x, 0, -0.39], b: [x, 10.7, -0.39], width: 0.34, color: rust })
    beam(root, 'contreventement', {
      a: [x, 2.56, 2.82],
      b: [x, 10.45, -1.25],
      width: 0.21,
      color: rust,
    })
  }
  slab(root, 'fond-hall', { dimensions: [15.4, 11.38, 0.22], at: [0, 5.6, -2.62], color: 0x293044 })
  return root
}

export function cab() {
  const root = group('cabine-grue-portes-et-commandes')
  slab(root, 'plancher', { dimensions: [2.91, 0.17, 2.6], at: [0, -0.16, 0], color: iron })
  slab(root, 'plafond', { dimensions: [2.96, 0.21, 2.72], at: [0, 2.14, 0], color: rust })
  for (const x of [-1.4, 1.4])
    for (const z of [-1.21, 1.21])
      beam(root, 'montant-vitre', { a: [x, -0.08, z], b: [x, 2.12, z], width: 0.13, color: brass })
  for (const s of [-1, 1]) {
    const z = s * 1.23
    slab(root, 'allège', { dimensions: [2.78, 0.44, 0.1], at: [0, 0.05, z], color: teal })
    beam(root, 'traverse-vitre', {
      a: [-1.42, 0.61, z],
      b: [1.42, 0.61, z],
      width: 0.094,
      color: brass,
    })
    beam(root, 'battement-vitre', {
      a: [0.39, 0.62, z],
      b: [0.39, 2.1, z],
      width: 0.075,
      color: iron,
    })
  }
  const door = group('porte-ouvrante', root, [-1.4, 0, 0.48])
  beam(door, 'cadre-porte', { a: [0, 0, 0], b: [0, 2.01, 0], width: 0.101, color: brass })
  beam(door, 'cadre-porte', { a: [0, 1.99, 0], b: [0, 1.99, 0.73], width: 0.099, color: brass })
  beam(door, 'cadre-porte', { a: [0, 0.21, 0.73], b: [0, 1.99, 0.73], width: 0.099, color: brass })
  box(door, 'poignee', {
    size: [0.135, 0.49, 0.09],
    at: [0.074, 0.96, 0.53],
    color: brass,
    radius: 0.04,
    metal: 0.31,
  })
  box(root, 'coussin', {
    size: [0.69, 0.13, 0.61],
    at: [-0.4, 0.41, -0.36],
    color: ink,
    radius: 0.049,
  })
  const back = box(root, 'dossier', {
    size: [0.6, 0.91, 0.16],
    at: [-0.4, 0.92, -0.65],
    color: navy,
    radius: 0.073,
  })
  back.rotation.x = 0.15
  box(root, 'tableau-commandes', {
    size: [0.64, 0.52, 0.62],
    at: [0.74, 0.47, 0.47],
    color: iron,
    radius: 0.048,
    metal: 0.28,
  })
  for (let i = 0; i < 9; i++) {
    const led = oval(root, 'voyant-commandes', {
      radii: [0.035, 0.035, 0.035],
      at: [0.5 + (i % 3) * 0.17, 0.746, 0.3 + Math.floor(i / 3) * 0.115],
      color: i % 3 === 0 ? 0xf66b45 : 0x9acdae,
    })
    led.material = material(i % 3 === 0 ? 0xf66b45 : 0x9acdae, 0, 0.74)
  }
  const lever = group('levier-articule', root, [0.1, 0.6, 0.63])
  tube(lever, 'tige-levier', {
    a: [0, 0, 0],
    b: [0.04, 0.45, 0.06],
    ra: 0.043,
    rb: 0.038,
    color: steel,
  })
  oval(lever, 'poignee-levier', {
    radii: [0.094, 0.083, 0.073],
    at: [0.043, 0.473, 0.064],
    color: ink,
  })
  return root
}

export function rescueTwin() {
  const root = rescueVehicle()
  root.name = 'grue-balayeuse-monumentale'
  const body = root.getObjectByName('chassis')!
  const original = root.getObjectByName('spinning-sweeper')!
  original.position.x = -2.24
  original.scale.set(0.74, 1.12, 1.18)
  const secondary = original.clone(true)
  secondary.name = 'seconde-brosse-independante'
  secondary.position.x = 2.24
  root.add(secondary)
  const turret = body.getObjectByName('crane-slew')!
  turret.visible = false
  const head = group('fleche-superieure-articulee', body, [-1.4, 2.62, -0.44])
  const lift = crane().getObjectByName('rotation-tourelle')!.clone(true)
  instance(head, lift, { at: [0, 0, 0], scale: 0.76, angle: Math.PI })
  instance(body, cab(), { at: [-1.59, 1.18, 1.53], scale: 0.71, angle: 0.13 })
  for (const x of [-1.85, 1.85]) {
    const cage = group('carter-et-coursive', body, [x, 0.42, -0.49])
    torus(cage, 'joint-circulaire', {
      major: 0.84,
      minor: 0.13,
      at: [0, 0, 0],
      color: brass,
    }).rotation.y = Math.PI / 2
    slab(cage, 'coursive-service', {
      dimensions: [0.62, 0.16, 2.34],
      at: [x * 0.21, 0.65, 0.42],
      color: iron,
    })
    for (let i = 0; i < 4; i++)
      beam(cage, 'barreau', {
        a: [x * 0.23, 0.66, i * 0.55 - 0.38],
        b: [x * 0.23, 1.18, i * 0.55 - 0.38],
        width: 0.055,
        color: steel,
      })
  }
  return root
}

export function slitBridge() {
  const root = group('pont-fissure-ferraillage')
  const left = gantry()
  left.scale.x = 0.73
  left.position.x = -3.48
  root.add(left)
  const right = gantry()
  right.scale.x = 0.56
  right.position.x = 3.1
  right.rotation.z = -0.064
  root.add(right)
  const gap = group('béton-arraché', root, [0.04, 2.89, 0])
  panel(gap, 'rive-fracturee', {
    points: [
      [-0.83, 0.08],
      [-0.51, -0.08],
      [-0.33, 0.05],
      [-0.14, -0.27],
      [0.02, -0.16],
      [0.27, -0.49],
      [0.67, -0.39],
      [0.84, 0.06],
    ],
    depth: 0.23,
    color: cement,
    at: [0, 0, 1.05],
    bevel: 0.027,
  })
  for (let i = 0; i < 9; i++) {
    const x = i * 0.17 - 0.74
    cable(gap, 'armature-tordue', {
      points: [
        [x, 0.02, 1.03],
        [x + 0.07, -0.17 - (i % 3) * 0.1, 1.29],
        [x - 0.03, -0.39 - (i % 3) * 0.14, 1.57],
      ],
      radius: 0.027,
      color: rust,
    })
  }
  return root
}

export function electricalShop() {
  const root = repairs()
  root.name = 'atelier-electrique-charge'
  const rng = random(129)
  for (let i = 0; i < 10; i++) {
    const x = (i % 5) * 0.81 - 1.71,
      y = 1.28 + Math.floor(i / 5) * 0.69
    box(root, 'testeur-a-facade', {
      size: [0.62, 0.43, 0.33],
      at: [x, y, -1.62],
      color: i % 2 ? 0x5b625b : rust,
      radius: 0.032,
      metal: 0.31,
    })
    slab(root, 'fenetre-de-mesure', {
      dimensions: [0.23, 0.17, 0.036],
      at: [x - 0.122, y + 0.036, -1.432],
      color: navy,
    })
    for (const s of [-1, 1])
      tube(root, 'potentiometre', {
        a: [x + 0.16, y + s * 0.085, -1.44],
        b: [x + 0.16, y + s * 0.085, -1.388],
        ra: 0.048,
        rb: 0.043,
        color: steel,
      })
    if (i % 2 === 0)
      cable(root, 'fils-de-mesure', {
        points: [
          [x, y - 0.22, -1.39],
          [x + 0.19, y - 0.49, -1.31],
          [x - 0.22, y - 0.71, -1.48],
        ],
        radius: 0.019,
        color: i % 4 ? brass : 0x9e4b46,
      })
  }
  const lamp = group('suspension', root, [1.09, 2.81, -0.43])
  tube(lamp, 'cable-lampe', { a: [0, 0, 0], b: [0, 0.87, 0], ra: 0.025, rb: 0.025, color: ink })
  tube(lamp, 'abat-jour', {
    a: [0, -0.17, 0],
    b: [0, 0, 0],
    ra: 0.4,
    rb: 0.104,
    color: steel,
    sides: 22,
  })
  const bulb = oval(lamp, 'ampoule-chaude', {
    radii: [0.119, 0.066, 0.119],
    at: [0, -0.186, 0],
    color: ivory,
  })
  bulb.material = material(0xffcb72, 0, 1.41)
  for (let i = 0; i < 9; i++) {
    const x = rng() * 4.1 - 2
    cable(root, 'nappe-suspendue', {
      points: [
        [x, 3.54, -1.74],
        [x + rng() * 0.16, 3.21, -1.28],
        [x - 0.16, 2.48, -1.53],
        [x + 0.06, 1.75, -1.59],
      ],
      radius: 0.015,
      color: i % 2 ? rust : navy,
    })
  }
  return root
}
