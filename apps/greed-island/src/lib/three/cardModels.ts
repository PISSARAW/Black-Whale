import * as THREE from 'three'
import { cardGold as gold, part } from './cardMesh'
export { part } from './cardMesh'
import { altar, basin, cauldron, fish, harvest, inscription, scale } from './cardStations'
import type { FieldProp } from '../cards/effects/state'

import { equipmentModel, hasEquipmentModel } from './materialEquipment'
import { hasCreatureModel, materialCreature } from './materialCreatures'
import { hasObjectModel, materialObject } from './materialObjects'

const ivory = 0xf6e6c6
const wood = 0x774838
const blue = 0x1ba5dc
const green = 0x668746

const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z)
const ball = (r: number) => new THREE.SphereGeometry(r, 16, 10)
const low = (r: number) => new THREE.IcosahedronGeometry(r, 0)
const cylinder = (top: number, bottom: number, height: number) =>
  new THREE.CylinderGeometry(top, bottom, height, 16)

export function cardBook(root: THREE.Object3D, closed: boolean) {
  const width = closed ? 0.68 : 1.28
  part(root, box(width, 0.88, 0.09), { color: 0x244136, at: [0, 0, 0] })
  part(root, box(width - 0.08, 0.78, 0.045), { color: closed ? 0x41604c : ivory, at: [0, 0, 0.06] })
  part(root, box(0.038, 0.8, 0.052), { color: gold, at: [0, 0, 0.075] })
  if (closed) {
    part(root, box(0.18, 0.18, 0.03), { color: gold, at: [0, 0, 0.09] }).rotation.z = Math.PI / 4
    return
  }
  for (const x of [-0.39, -0.17, 0.17, 0.39]) {
    for (const y of [-0.23, 0, 0.23])
      part(root, box(0.15, 0.18, 0.009), { color: 0xa59c78, at: [x, y, 0.09] })
  }
}

function jar(root: THREE.Group, form: string, id?: string) {
  const main = id === '003' ? 0x286a74 : form === 'bottle' ? 0x675a91 : 0xac6848
  const body = part(root, ball(0.36), { color: main, at: [0, 0.36, 0] })
  body.scale.y = form === 'bottle' ? 1.32 : 0.89
  part(root, cylinder(0.2, 0.23, 0.19), { color: main, at: [0, 0.66, 0] })
  part(root, new THREE.TorusGeometry(0.2, 0.045, 8, 20), {
    color: id === '003' ? ivory : wood,
    at: [0, 0.76, 0],
  }).rotation.x = Math.PI / 2
  if (id === '003') {
    part(root, cylinder(0.171, 0.17, 0.025), { color: 0x69e4eb, at: [0, 0.755, 0], glow: true })
    const stream = part(root, cylinder(0.027, 0.038, 0.46), {
      color: 0x74d9f7,
      at: [0, 0.84, 0],
      glow: true,
    })
    stream.name = 'spring'
  }
}

function repairDoor(root: THREE.Group) {
  part(root, box(1.43, 1.08, 0.12), { color: wood, at: [0, 0.55, 0.11] })
  part(root, ball(0.055), { color: gold, at: [0.52, 0.58, 0.19] })
}

function gateway(root: THREE.Group, id?: string) {
  const cave = id === '002' || id === '005'
  const color = cave ? 0x676863 : id === '001' || id === '009' ? green : 0xbd9362
  const frame = part(root, new THREE.TorusGeometry(0.91, cave ? 0.29 : 0.11, 6, 14, Math.PI), {
    color: color,
    at: [0, 0.52, 0],
  })
  frame.scale.y = 1.18
  for (const x of [-0.91, 0.91])
    part(root, box(0.23, 0.62, 0.4), { color: color, at: [x, 0.31, 0] })
  part(root, box(2.1, 0.13, 1.26), { color: color, at: [0, 0.065, 0] })
  const opening = part(root, new THREE.CircleGeometry(0.77, 20, 0, Math.PI), {
    color: cave ? 0x152642 : 0x5ca190,
    at: [0, 0.53, 0.03],
  })
  opening.scale.y = 1.18
  opening.material.side = THREE.DoubleSide
  if (id === '004' || id === '008') {
    const pool = part(root, cylinder(0.74, 0.7, 0.09), { color: 0x449fa6, at: [0, 0.15, 0.55] })
    pool.scale.z = 0.65
  }
}

export function figure(root: THREE.Group, color: number, angel = false) {
  part(root, new THREE.CapsuleGeometry(0.2, 0.47, 5, 10), { color: color, at: [0, 0.91, 0] })
  part(root, ball(0.17), { color: angel ? ivory : 0xc98e69, at: [0, 1.51, 0] })
  const gown = part(root, cylinder(0.19, angel ? 0.39 : 0.21, 0.78), {
    color: color,
    at: [0, 0.52, 0],
  })
  gown.scale.z = 0.73
  for (const side of [-1, 1]) {
    part(root, new THREE.CapsuleGeometry(0.063, 0.31, 4, 9), {
      color: color,
      at: [0.26 * side, 1.06, 0.03],
    }).rotation.z = side * 0.37
  }
  if (!angel) return
  for (const side of [-1, 1]) {
    const fan = new THREE.Group()
    fan.name = side === 1 ? 'wing-right' : 'wing-left'
    fan.position.set(side * 0.13, 1.24, -0.12)
    root.add(fan)
    for (let index = 0; index < 7; index++) {
      const feather = part(fan, ball(0.19), {
        color: index % 2 ? ivory : 0xffffff,
        at: [side * (0.32 + index * 0.115), 0.34 - index * 0.072, -index * 0.025],
      })
      feather.scale.set(0.72, 2.4 - index * 0.16, 0.31)
      feather.rotation.z = -side * (0.91 + index * 0.14)
    }
  }
}

function elephant(root: THREE.Group) {
  part(root, ball(0.39), { color: 0x8793a7, at: [0, 0.5, 0] }).scale.set(0.77, 0.8, 1.1)
  part(root, ball(0.23), { color: 0x8793a7, at: [0, 0.62, 0.37] })
  part(root, new THREE.CapsuleGeometry(0.063, 0.36), { color: 0x8793a7, at: [0, 0.45, 0.57] })
  for (const side of [-1, 1]) {
    part(root, ball(0.22), { color: 0xa2aabe, at: [side * 0.19, 0.65, 0.32] }).scale.set(
      0.71,
      0.85,
      0.37,
    )
    part(root, cylinder(0.08, 0.08, 0.31), { color: 0x8793a7, at: [side * 0.18, 0.17, -0.17] })
    part(root, cylinder(0.08, 0.08, 0.31), { color: 0x8793a7, at: [side * 0.18, 0.17, 0.19] })
  }
}

function hamster(root: THREE.Group) {
  part(root, ball(0.38), { color: 0xcb985e, at: [0, 0.43, 0] }).scale.set(0.75, 1.08, 0.73)
  for (const side of [-1, 1]) {
    part(root, ball(0.09), { color: 0xe7b99b, at: [side * 0.17, 0.75, 0.07] })
    part(root, ball(0.12), { color: 0xf0cd91, at: [side * 0.13, 0.41, 0.24] })
    part(root, ball(0.03), { color: 0x211c16, at: [side * 0.11, 0.58, 0.235] })
  }
}

function cyclops(root: THREE.Group) {
  figure(root, 0x78785d)
  part(root, ball(0.062), { color: ivory, at: [0, 1.54, 0.155] })
  part(root, ball(0.03), { color: 0x191c16, at: [0, 1.54, 0.207] })
}

function marimotchi(root: THREE.Group) {
  const jelly = part(root, ball(0.4), { color: 0x93af58, at: [0, 0.43, 0] })
  jelly.name = 'bounce'
}

function beetle(root: THREE.Group) {
  part(root, ball(0.35), { color: ivory, at: [0, 0.24, 0] }).scale.set(0.55, 0.42, 0.94)
  for (const side of [-1, 1]) {
    part(root, new THREE.CapsuleGeometry(0.033, 0.18), {
      color: ivory,
      at: [side * 0.09, 0.24, 0.3],
    }).rotation.x = Math.PI / 2
  }
}

function mermaid(root: THREE.Group) {
  figure(root, 0x31a5a3)
  part(root, ball(0.35), { color: 0x3a9d8c, at: [0, 0.24, -0.3] }).scale.set(0.39, 0.35, 1.4)
}

function addBubbles(root: THREE.Group) {
  for (let index = 0; index < 5; index++) {
    const bubble = part(root, ball(0.075 + index * 0.011), {
      color: index % 2 ? 0xec867a : ivory,
      at: [Math.sin(index * 3) * 0.55, 0.7 + index * 0.18, 0.78 + index * 0.1],
    })
    bubble.name = 'bubble'
  }
}

function quadruped(root: THREE.Group, id: string) {
  const palette: Record<string, number> = {
    '697': green,
    '598': 0x556574,
    '585': 0xab725b,
    '098': 0xb8c3ce,
    '051': 0x885869,
    '050': green,
  }
  const shade = palette[id] ?? 0xa28b63
  const lowBody = ['697', '711'].includes(id)
  const height = lowBody ? 0.25 : id === '585' ? 0.72 : 0.54
  part(root, ball(0.38), { color: shade, at: [0, height, -0.05] }).scale.set(
    0.71,
    lowBody ? 0.43 : 0.87,
    1.4,
  )
  part(root, ball(0.19), { color: shade, at: [0, height * 1.3, 0.42] })
  for (const side of [-1, 1]) {
    part(root, cylinder(0.074, 0.055, height * 0.68), {
      color: shade,
      at: [side * 0.19, height * 0.4, -0.31],
    })
    part(root, cylinder(0.074, 0.055, height * 0.68), {
      color: shade,
      at: [side * 0.19, height * 0.4, 0.22],
    })
    part(root, new THREE.ConeGeometry(0.078, 0.23, 5), {
      color: shade,
      at: [side * 0.11, height * 1.3 + 0.17, 0.4],
    })
    part(root, ball(0.035), { color: gold, at: [side * 0.071, height * 1.41, 0.568] })
  }
  const tail = part(root, cylinder(0.03, 0.072, lowBody ? 0.76 : 0.42), {
    color: shade,
    at: [0, height * 0.98, -0.58],
  })
  tail.rotation.x = -1.08
  if (id === '697') part(root, ball(0.061), { color: 0xa68148, at: [0, 0.42, -0.05] })
  if (id === '585') addBubbles(root)
}

const creatureModels: Record<string, (root: THREE.Group) => void> = {
  '527': cyclops,
  '673': marimotchi,
  '053': beetle,
  '049': mermaid,
  'Petit éléphant': elephant,
  'Grand hamster': hamster,
}

function creature(root: THREE.Group, id?: string, name?: string) {
  const build = creatureModels[id === '035' ? (name ?? '') : (id ?? '')]
  if (build) build(root)
  else quadruped(root, id ?? '')
}

function gear(root: THREE.Group, id?: string, broken?: boolean) {
  if (id === '084') {
    const chain = part(root, new THREE.TorusGeometry(0.26, 0.023, 8, 32), {
      color: gold,
      at: [0, 0.48, 0],
    })
    chain.scale.y = 1.25
    part(root, low(0.11), { color: 0x64bee0, at: [0, 0.13, 0] })
  } else if (id === '083') {
    if (broken) {
      part(root, low(0.22), { color: 0xc7d7de, at: [0, 0.44, 0] }).scale.set(0.33, 0.8, 0.16)
      const tip = part(root, low(0.23), { color: 0xc7d7de, at: [0.24, 0.08, 0] })
      tip.scale.set(0.33, 1, 0.16)
      tip.rotation.z = Math.PI / 2.5
    } else {
      part(root, low(0.36), { color: 0xc7d7de, at: [0, 0.57, 0] }).scale.set(0.27, 1.37, 0.15)
    }
    part(root, box(0.43, 0.065, 0.11), { color: gold, at: [0, 0.31, 0] })
    part(root, cylinder(0.047, 0.043, 0.27), { color: wood, at: [0, 0.165, 0] })
  } else {
    part(root, cylinder(0.06, 0.075, 0.7), { color: wood, at: [0, 0.36, 0] }).rotation.z = -0.39
    part(root, low(0.24), { color: 0x91a9ac, at: [0.14, 0.69, 0] }).scale.set(0.81, 0.53, 0.37)
  }
}

function floatingCard(root: THREE.Group) {
  const floating = new THREE.Group()
  floating.name = 'card'
  part(floating, box(0.45, 0.67, 0.04), { color: gold, at: [0, 0, 0] })
  for (const side of [-1, 1]) {
    part(floating, box(0.38, 0.59, 0.02), { color: 0x26554d, at: [0, 0, side * 0.026] })
    part(floating, box(0.12, 0.12, 0.02), { color: gold, at: [0, 0, side * 0.041] }).rotation.z =
      Math.PI / 4
  }
  root.add(floating)
}

function planted(root: THREE.Group, prop: FieldProp) {
  part(root, cylinder(0.09, 0.14, 0.85), { color: wood, at: [0, 0.425, 0] })
  if (prop.form === 'cactus') {
    for (const x of [-0.24, 0, 0.24])
      part(root, new THREE.CapsuleGeometry(0.14, x === 0 ? 0.78 : 0.39), {
        color: green,
        at: [x, 0.57, 0],
      })
    return
  }
  for (let n = 0; n < 3; n++)
    part(root, low(0.39), { color: green, at: [(n - 1) * 0.22, 0.92 + Number(n === 1) * 0.27, 0] })
}

function vehicle(root: THREE.Group) {
  part(root, box(0.79, 0.24, 1.1), { color: 0xa17953, at: [0, 0.44, 0] })
  for (const x of [-0.4, 0.4])
    part(root, cylinder(0.2, 0.2, 0.13), { color: 0x3c4035, at: [x, 0.22, 0] }).rotation.z =
      Math.PI / 2
}

function tool(root: THREE.Group) {
  part(root, box(0.6, 0.22, 0.38), { color: 0x8b7861, at: [0, 0.15, 0] })
  part(root, box(0.45, 0.035, 0.29), { color: gold, at: [0, 0.28, 0] })
}

const gate = (root: THREE.Group, prop: FieldProp) => {
  gateway(root, prop.id)
  if (prop.id === '036' && prop.display === 'busy') repairDoor(root)
}
const vessel = (root: THREE.Group, prop: FieldProp) => jar(root, prop.form, prop.id)
const stone = (root: THREE.Group) =>
  part(root, new THREE.DodecahedronGeometry(0.5, 0), {
    color: 0x77766b,
    at: [0, 0.34, 0],
  }).scale.set(1.15, 0.85, 0.9)

function spellGuide(root: THREE.Group) {
  const halo = part(root, new THREE.TorusGeometry(0.78, 0.019, 6, 42), { color: 0xc4e6a4, at: [0, 0.02, 0], glow: true })
  halo.rotation.x = Math.PI / 2
  part(root, new THREE.OctahedronGeometry(0.17), { color: 0xeeecac, at: [0, 1.45, 0], glow: true }).name = 'gem'
}

const villageForms = new Set<string | undefined>(['163', '263'])

function colony(root: THREE.Group, swarm: boolean) {
  if (swarm) beetle(root)
  else part(root, ball(0.43), { color: 0x806742, at: [0, 0.101, 0] }).scale.y = 0.36
  for (let n = 0; n < 8; n++) {
    const angle = n * Math.PI / 4
    const insect = new THREE.Group()
    insect.name = 'worker-insect'
    insect.position.set(Math.sin(angle) * 0.55, 0.09, Math.cos(angle) * 0.55)
    insect.rotation.y = -angle
    part(insect, ball(0.047), { color: 0x523c32, at: [0, 0, 0] }).scale.z = 1.65
    root.add(insect)
  }
}

function villagers(root: THREE.Group, sick: boolean) {
  for (const [index, x] of [-0.69, 0, 0.69].entries()) {
    const villager = new THREE.Group()
    villager.position.set(x, 0, index === 1 ? -0.07 : 0.21)
    villager.rotation.x = sick ? 0.19 : 0
    figure(villager, sick ? 0x7e777f : [0x6a825a, 0x9e7951, 0x6d8893][index])
    root.add(villager)
  }
}

function sleeping(root: THREE.Group) {
  const sleeper = new THREE.Group()
  figure(sleeper, 0x9790a7)
  sleeper.rotation.x = -Math.PI / 2
  sleeper.position.set(0, 0.24, 0.78)
  root.add(sleeper)
}

const propModels: Record<string, (root: THREE.Group, prop: FieldProp) => void> = {
  gateway: gate,
  'spell-guide': spellGuide,
  passage: gate,
  building: gate,
  hideout: gate,
  jar: vessel,
  bottle: vessel,
  altar,
  choice: altar,
  basin,
  fish,
  harvest,
  scale,
  person(root, prop) {
    if (villageForms.has(prop.id)) return villagers(root, prop.id === '163')
    if (prop.id === '047' && prop.display === 'sleep') return sleeping(root)
    const costumes: Record<string, number> = {
      lat: 0x947b63,
      mot: 0x51677b,
      gor: 0x676650,
      his: 0x87768c,
      '048': 0x92768c,
      '077': 0x486f7b,
      '10388': 0x586765,
    }
    figure(root, costumes[prop.id ?? ''] ?? (prop.id === '046' ? 0xdeae57 : 0x9b7290))
    if (['tracked', 'watched'].includes(prop.display ?? '')) {
      part(root, new THREE.OctahedronGeometry(0.13), {
        color: 0x83dbc7,
        at: [0, 1.91, 0],
        glow: true,
      })
    }
    if (prop.id !== '046') return
    const bath = new THREE.Group()
    bath.position.set(0.86, 0, 0.35)
    bath.scale.setScalar(0.75)
    basin(bath, prop)
    root.add(bath)
  },
  creature(root, { id, name, display }) {
    if (id === '053' && ['swarm', 'colony'].includes(display ?? ''))
      return colony(root, display === 'swarm')
    creature(root, id, name)
    if (id === '098') {
      const bowl = new THREE.Group()
      bowl.position.z = 0.85
      cauldron(bowl, display === 'produced')
      root.add(bowl)
    }
  },
  egg(root, prop) {
    const colors = [0xe6b77a, 0xacbdd2, 0xcab191, 0x7ab9a8, 0x80a5c4, 0xb9a7cd, 0xbe8379, 0xe7abc1, 0xa6b486]
    const color = colors[Number(prop.id) - 37] ?? ivory
    const shell = part(root, ball(0.34), { color, at: [0, 0.45, 0] })
    shell.scale.set(0.81, prop.display === 'hatched' ? 0.37 : 1.29, 0.81)
    if (prop.display === 'hatched') shell.position.y = 0.17
    if (prop.display === 'incubating') shell.name = 'egg-warmth'
  },
  gem(root, { id }) {
    const colors: Record<string, number> = {
      '073': 0x284d48, '074': 0x80ccbd, '075': 0x8db267, '076': 0xab424c,
      '077': 0x449477, '078': 0x575ec1, '079': 0xc3aaec, '080': 0xf1c573, '081': blue,
    }
    const color = colors[id ?? ''] ?? 0xae7799
    part(root, low(0.38), { color, at: [0, 0.54, 0] }).name = 'gem'
  },
  stone,
  rock: stone,
  gear: (root, { id, broken }) => gear(root, id, broken),
  card: floatingCard,
  document(root, { id }) {
    cardBook(root, !['010', '012', '023', '100', '101'].includes(id ?? ''))
    for (const element of root.children) element.position.y += 0.54
  },
  tree: planted,
  cactus: planted,
  vine: planted,
  ball(root) {
    part(root, ball(0.37), { color: 0xece9bf, at: [0, 0.38, 0] })
  },
  hole(root) {
    part(root, cylinder(0.65, 0.61, 0.045), { color: 0x3c2a20, at: [0, 0.03, 0] })
  },
  rest(root, prop) {
    if (prop.name === 'Corps endormi') {
      const body = new THREE.Group()
      figure(body, 0x647d82)
      body.position.set(0, 0.25, 0.74)
      body.rotation.x = -Math.PI / 2
      root.add(body)
    }
    part(root, ball(0.46), { color: 0xaf83a1, at: [0, 0.16, 0] }).scale.set(1.2, 0.34, 0.81)
  },
  dish(root) {
    part(root, cylinder(0.45, 0.32, 0.09), { color: ivory, at: [0, 0.11, 0] })
  },
  rope(root) {
    part(root, new THREE.TorusGeometry(0.29, 0.05, 8, 18), {
      color: 0xc29557,
      at: [0, 0.077, 0],
    }).rotation.x = Math.PI / 2
  },
  barrier(root) {
    part(root, new THREE.TorusGeometry(1, 0.006, 5, 64), {
      color: 0x72cfed,
      at: [0, 0.045, 0],
      glow: true,
    }).rotation.x = Math.PI / 2
  },
  projectile(root) {
    part(root, cylinder(0.035, 0.055, 0.65), { color: wood, at: [0, 0.13, 0] }).rotation.x =
      Math.PI / 2
  },
  dice(root) {
    part(root, low(0.31), { color: 0xe5d5b2, at: [0, 0.35, 0] }).name = 'gem'
  },
  vehicle,
}

const physicalForms = new Set(['tool', 'gear', 'creature', 'person', 'document', 'bottle', 'rest', 'dish'])

function buildPhysical(root: THREE.Group, prop: FieldProp) {
  if (prop.form === 'vehicle') return materialObject(root, prop)
  if (physicalForms.has(prop.form)) {
    if (hasEquipmentModel(prop.id)) return equipmentModel(root, prop)
    if (hasCreatureModel(prop.id)) return materialCreature(root, prop)
    if (hasObjectModel(prop.id)) return materialObject(root, prop)
  }
  const build = propModels[prop.form] ?? tool
  build(root, prop)
}

export function makeCardModel(prop: FieldProp) {
  const root = new THREE.Group()
  buildPhysical(root, prop.source ? { ...prop, id: prop.source } : prop)
  inscription(root, prop)
  root.name = prop.name
  return root
}
