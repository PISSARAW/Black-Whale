import * as T from 'three'
import { reachHumanLimb } from '$lib/tour/humanLimbReach'
import { humanHandRig } from '$lib/tour/humanHandRig'
import {
  box,
  brass,
  cable,
  group,
  ink,
  ivory,
  material,
  oval,
  torus,
  tube,
} from '../models/geometry'
import { cleaners, makeCleaner, makeWitness } from '../models/heroes'
import { dog, gantry, playBall, waterBowl } from '../models/sets'
import { gauntlets, shield, winch } from '../models/machines'
import {
  adult,
  amber,
  beam,
  bikeCage,
  cab,
  carShell,
  cement,
  circularTank,
  couplingStation,
  detailWrist,
  district,
  dome,
  electricalShop,
  elevatedMarket,
  facade,
  fabricProp,
  flightRing,
  grafinoScrap,
  instance,
  iron,
  ladderTower,
  lamp,
  navy,
  overheadLine,
  random,
  rescueTwin,
  rust,
  salvageKit,
  scrapVortex,
  slab,
  slitBridge,
  spillway,
  tapStation,
  toolBench,
  wheelHall,
  type P,
} from './workshop'

type Builder = () => T.Object3D
export const kit: Record<string, Builder> = {
  'façade-modulaire': () => facade(4.5, 8, 3.8, 31),
  'pylône-de-grue': () => ladderTower(10),
  'réseau-électrique': overheadLine,
  'ville-étagée': district,
  'cuve-circulaire': circularTank,
  'déversoir-à-vannes': spillway,
  'cyclone-de-ferraille': scrapVortex,
  'coupleurs-macro': couplingStation,
  'hall-du-rotor': wheelHall,
  'cabine-de-green': cab,
  'grue-balayeuse-deux-brosses': rescueTwin,
  'pont-rompu': slitBridge,
  'atelier-électrique': electricalShop,
  'commande-macro': detailWrist,
  'moto-cage-de-phare': bikeCage,
  'dôme-de-pink': dome,
  'anneau-suspendu': flightRing,
  'projecteur-industriel': lamp,
  'grafino-ferraille': grafinoScrap,
  'marché-ferroviaire': elevatedMarket,
  'terrasse-de-réparation': toolBench,
  'serviette-pliée': fabricProp,
  'lot-épaves-et-locomotive': salvageKit,
  'coque-automobile': carShell,
  'fontaine-du-marché': tapStation,
}
type Mood = 'sun' | 'night' | 'amber' | 'room' | 'dusk'
type Pose = 'stand' | 'run' | 'kneel' | 'leap' | 'reach' | 'call' | 'ride' | 'work'
type RigPart =
  | 'head'
  | 'shoulder-left'
  | 'shoulder-right'
  | 'elbow-left'
  | 'elbow-right'
  | 'hip-left'
  | 'hip-right'
  | 'knee-left'
  | 'knee-right'
type Direction = Partial<Record<RigPart, P>>
type DirectionData = {
  id: string
  label: string
  mood: Mood
  at: P
  target: P
  fov: number
  build: (stage: T.Group) => void
}

const poses: Record<Pose, Direction> = {
  stand: {},
  run: {
    'shoulder-left': [-0.82, 0, 0.24],
    'shoulder-right': [0.59, 0.08, -0.24],
    'elbow-left': [-0.92, 0, 0],
    'elbow-right': [-1.02, 0, 0],
    'hip-left': [0.47, 0, 0],
    'hip-right': [-0.69, 0, 0],
    'knee-left': [0.9, 0, 0],
    'knee-right': [0.19, 0, 0],
  },
  kneel: {
    'hip-left': [-1.06, 0, 0.09],
    'hip-right': [0.42, 0, -0.17],
    'knee-left': [1.19, 0, 0],
    'knee-right': [1.38, 0, 0],
    head: [-0.13, 0.1, 0],
  },
  leap: {
    'hip-left': [-1.05, 0, 0.19],
    'hip-right': [0.55, -0.2, -0.33],
    'knee-left': [0.53, 0, 0],
    'knee-right': [1.09, 0, 0],
    'shoulder-left': [-0.68, 0, 0.71],
    'shoulder-right': [0.21, 0, -0.92],
    'elbow-left': [-0.37, 0, 0],
  },
  reach: {
    'shoulder-left': [-1.11, 0, 0.33],
    'shoulder-right': [-1.19, 0, -0.33],
    'elbow-left': [-0.38, 0, 0],
    'elbow-right': [-0.36, 0, 0],
  },
  call: {
    'shoulder-left': [-1.38, 0.12, 0.17],
    'shoulder-right': [-1.4, -0.12, -0.17],
    'elbow-left': [-0.24, 0, 0],
    'elbow-right': [-0.26, 0, 0],
    head: [-0.19, 0, 0],
  },
  ride: {
    'hip-left': [-1.21, 0.04, 0.3],
    'hip-right': [-1.21, -0.04, -0.3],
    'knee-left': [1.32, 0, 0],
    'knee-right': [1.32, 0, 0],
    'shoulder-left': [-1.17, 0, 0.23],
    'shoulder-right': [-1.17, 0, -0.23],
    'elbow-left': [-0.31, 0, 0],
    'elbow-right': [-0.31, 0, 0],
  },
  work: {
    head: [0.14, 0.2, 0],
    'shoulder-left': [-0.76, 0, 0.25],
    'shoulder-right': [-0.85, 0, -0.18],
    'elbow-left': [-0.57, 0, 0],
    'elbow-right': [-0.66, 0, 0],
  },
}

function pose(root: T.Object3D, style: Pose, extra: Direction = {}) {
  for (const [name, v] of Object.entries({ ...poses[style], ...extra })) {
    const articulation = root.getObjectByName(name)
    if (articulation) articulation.rotation.set(...v)
  }
  return root
}

function grip(owner: T.Object3D, side: 'left' | 'right', at: T.Vector3, amount = 0.72) {
  const end = owner.getObjectByName(`hand-${side}`)
  const hinge = owner.getObjectByName(`elbow-${side}`)
  const root = owner.getObjectByName(`shoulder-${side}`)
  if (!end || !hinge || !root) throw new Error(`Main ${side} manquante sur ${owner.name}`)
  reachHumanLimb({ root, hinge, end }, at, { reference: root.quaternion.clone() })
  humanHandRig(end)?.pose('fist', amount)
}

function world(part: T.Object3D) {
  return part.getWorldPosition(new T.Vector3())
}

function hero(
  stage: T.Group,
  id: string,
  suit: boolean,
  at: P,
  style: Pose = 'stand',
  direction = 0,
  extra: Direction = {},
  open = false,
) {
  const cleaner = cleaners.find((item) => item.id === id)
  if (!cleaner) throw new Error(id)
  const { root } = makeCleaner(cleaner, suit)
  if (open && suit) {
    const head = root.getObjectByName('head')!
    const civil = makeCleaner(cleaner, false).root.getObjectByName('head')!
    for (const key of [
      'helmet-shell',
      'chin-guard',
      'jaw-plate',
      'chin-filter-rim',
      'chin-filter-insert',
    ]) {
      const part = head.getObjectByName(key)
      if (!part) continue
      if (key === 'helmet-shell') {
        part.scale.y *= 0.67
        part.position.y += 0.076
      } else part.removeFromParent()
    }
    const face = civil.getObjectByName('manga-face')
    if (face) head.add(face.clone(true))
    for (const child of civil.children) {
      if (
        child.name.startsWith('face-mouth') ||
        child.name.startsWith('face-relief') ||
        child.name.includes('teeth')
      )
        head.add(child.clone(true))
    }
  }
  return instance(stage, pose(root, style, extra), at, 1, direction)
}

function kid(stage: T.Group, index: number, at: P, direction = 0, style: Pose = 'stand') {
  const skin = [0xc9946c, 0xa97657, 0xd4a17c][index % 3]
  const coat = [0xc3824e, 0x69928c, 0xc96b6a][index % 3]
  const { root } = makeWitness(`enfant-du-quartier-${index}`, coat, skin)
  if (index % 3 !== 2) {
    const head = root.getObjectByName('head')!
    oval(head, 'casquette', [0.176, 0.059, 0.175], [0, 0.166, -0.032], 0x526576)
    oval(head, 'visiere', [0.143, 0.023, 0.119], [0, 0.135, 0.102], 0x668294)
  }
  return instance(stage, pose(root, style), at, 1, direction)
}

function softCloud(parent: T.Group, at: P, size: number, color = 0xe7d5d9) {
  const fx = group('masse-de-nuages', parent, at)
  for (let i = 0; i < 8; i++) {
    const a = oval(
      fx,
      'nuage',
      [(1 + 0.31 * Math.sin(i)) * size, (0.34 + 0.16 * Math.cos(i)) * size, 0.36 * size],
      [(i - 3.5) * 0.51 * size, Math.sin(i * 2.7) * size * 0.16, -Math.abs(i - 4) * 0.26],
      color,
    )
    ;(a as T.Mesh).material = new T.MeshBasicMaterial({
      color: new T.Color(color).multiplyScalar(0.91 + 0.086 * Math.sin(i * 3.1)),
    })
  }
}

function placeSky(stage: T.Group, mood: Mood) {
  const night = mood === 'night'
  for (let i = 0; i < 6; i++)
    softCloud(
      stage,
      [(i - 2.4) * 12, 12 + (i % 3) * 3.1, -74 + (i % 2) * 4.3],
      2.2 + i * 0.29,
      night ? 0x526483 : mood === 'dusk' ? 0xd89a9a : 0xe9e3da,
    )
  if (mood === 'dusk' || mood === 'amber') {
    const sun = oval(stage, 'disque-solaire', [5.3, 5.3, 0.28], [8, 7.6, -71], 0xffdc95)
    ;(sun as T.Mesh).material = new T.MeshBasicMaterial({ color: 0xffdd9b })
  }
}

function deck(stage: T.Group, y = 0, z = 0, width = 12) {
  const root = group('plateforme-rivetee', stage, [0, y, z])
  slab(root, 'plancher', [width, 0.24, 7.3], [0, -0.14, 0], iron)
  for (let x = -width / 2 + 0.24; x < width / 2; x += 0.55)
    slab(root, 'jonction-des-toles', [0.035, 0.035, 7.26], [x, -0.011, 0], navy)
  return root
}

function spark(stage: T.Group, at: P, color = amber, seed = 3, amount = 76, scale = 1) {
  const rng = random(seed)
  const stream = group('fx-etincelles', stage, at)
  for (let i = 0; i < amount; i++) {
    const a = rng() * Math.PI * 2,
      r = (0.17 + rng() * 1.8) * scale
    const base: P = [Math.cos(a) * r, rng() * r, Math.sin(a) * r]
    const len = 0.09 + rng() * scale * 0.23
    const end: P = [base[0] + Math.cos(a) * len, base[1] + len * 0.8, base[2] + Math.sin(a) * len]
    const streak = beam(stream, 'etincelle', base, end, 0.005 + scale * rng() * 0.012, color)
    streak.material = material(color, 0, 1.8)
  }
  return stream
}

function ringEffect(
  stage: T.Group,
  at: P,
  radius: number,
  color: number,
  type: 'water' | 'smoke' | 'energy',
  angle: P = [0, 0, 0],
) {
  const ring = group(`fx-${type}`, stage, at)
  ring.rotation.set(...angle)
  const rand = random(31)
  if (type === 'energy') {
    const a = torus(ring, 'filament-principal', radius, radius * 0.017, [0, 0, 0], color, 0.1, 2.1)
    a.scale.y = 0.48
    return ring
  }
  const wet = type === 'water'
  for (let i = 0; i < (wet ? 75 : 33); i++) {
    const a = (i / 33) * 2 * Math.PI + rand() * 0.28
    const r = radius * (0.86 + rand() * 0.21)
    const sz = (0.037 + rand() * 0.13) * radius
    const drop = oval(
      ring,
      wet ? 'goutte-et-ecume' : 'volute',
      [sz, sz * 0.79, sz * 0.59],
      [r * Math.cos(a), r * Math.sin(a), (rand() - 0.5) * radius * 0.32],
      color,
      0.11,
    )
    if (wet)
      drop.material = new T.MeshStandardMaterial({
        color,
        transparent: true,
        opacity: 0.66,
        emissive: 0x4275ac,
        emissiveIntensity: 0.29,
      })
    else drop.material = material(new T.Color(color).multiplyScalar(0.78 + rand() * 0.25).getHex())
  }
  return ring
}

function industrialBackdrop(stage: T.Group, mood: Mood, at: P = [0, -2, -4], size = 0.95) {
  instance(stage, district(), at, size)
  placeSky(stage, mood)
}

function shot(
  id: string,
  label: string,
  mood: Mood,
  at: P,
  target: P,
  fov: number,
  build: DirectionData['build'],
) {
  return { id, label, mood, at, target, fov, build }
}

export const frames: DirectionData[] = [
  shot('P1-01', 'Commande de poignet', 'amber', [0.4, 0.31, 1.11], [0, 0.11, 0], 32, (s) => {
    const watch = instance(s, detailWrist(), [-0.13, 0.1, 0.08], 2.45, 0.12)
    watch.rotation.z = -0.42
    const grip = instance(s, gauntlets(), [0.15, 0.06, 0.24], 1.85, -0.44)
    const glove = grip.getObjectByName('purple-gauntlet')
    if (glove) glove.visible = false
    tube(s, 'manche-nuit', [-0.81, -0.26, -0.04], [-0.18, 0.13, 0.025], 0.12, 0.14, navy)
    spark(s, [-0.17, 0.09, -0.22], amber, 64, 70, 0.41)
    slab(s, 'fond-datelier', [4, 3, 0.12], [0, 0, -1.05], 0x392d33)
  }),
  shot('P1-02', 'Orange sur la terrasse', 'sun', [0.87, 1.55, 1.84], [0.1, 1.43, 0.35], 37, (s) => {
    deck(s)
    industrialBackdrop(s, 'sun')
    instance(s, toolBench(), [-2.58, 0, -2.36], 0.88)
    instance(s, toolBench(), [3.2, 0, -3.24], 0.77, -0.32)
    hero(s, 'orange', false, [0.04, 0, 0.47], 'stand', -0.54, { head: [-0.05, 0.9, -0.08] })
    for (const [x, z, i] of [
      [-2.4, -1.22, 0],
      [-3.4, -1.74, 1],
      [2.65, -1.79, 2],
      [3.3, -2.35, 3],
    ]) {
      instance(
        s,
        pose(adult('reparateur-' + i, 0x685c7d, 0xc4916f), 'work'),
        [x, 0, z],
        0.94,
        i < 2 ? 0.53 : -0.72,
      )
    }
  }),
  shot(
    'P1-03',
    'Orange franchit une épave',
    'sun',
    [0.88, 0.64, 3.42],
    [0.07, 1.56, 0],
    44,
    (s) => {
      industrialBackdrop(s, 'sun', [0, -2, -5], 0.91)
      const scrap = instance(s, carShell(), [0, -0.72, 0.24], 1.1, -0.31)
      scrap.rotation.z = -0.09
      const orange = hero(s, 'orange', true, [0.02, 0.58, 0.23], 'leap', 0.32, {
        head: [-0.14, -0.2, 0.12],
      })
      orange.rotation.z = -0.37
      ringEffect(s, [-0.45, 1.64, 0.01], 1.68, 0xff8840, 'energy', [0.14, 0, -0.54])
    },
  ),
  shot(
    'P1-04',
    'Pink abreuve le chien',
    'sun',
    [1.23, 0.79, 2.58],
    [-0.02, 0.64, 0.29],
    38,
    (s) => {
      deck(s)
      instance(s, elevatedMarket(), [0.25, -0.1, -2.9], 0.69)
      const tender = hero(s, 'pink', false, [-0.44, -0.41, 0.02], 'kneel', 0.58, {
        'shoulder-right': [-1.01, 0, -0.16],
        head: [0.31, 0.27, 0],
      })
      const pet = instance(s, dog(), [0.65, 0, 0.34], 1.02, -1.34)
      pet.getObjectByName('head')?.rotateX(0.51)
      instance(s, waterBowl(), [0.09, 0.02, 0.66], 1.1)
      tender.rotateX(0.29)
      grip(tender, 'right', new T.Vector3(0.05, 0.13, 0.69), 0.3)
      kid(s, 3, [1.45, 0.02, -2.85], Math.PI, 'stand')
      instance(
        s,
        adult('vendeuse-de-lallee', 0x94684e, 0xa77962, 'ponytail'),
        [-1.8, 0.02, -2.73],
        0.93,
        0.44,
      )
    },
  ),
  shot('P1-05', 'Pink protège deux civils', 'sun', [0.27, 1.13, 4.8], [0.08, 0.97, 0], 47, (s) => {
    deck(s)
    industrialBackdrop(s, 'sun', [0, -4, -7], 0.78)
    const pink = hero(s, 'pink', true, [0.42, -0.19, 0.04], 'kneel', 0.03, {
      'shoulder-left': [-0.45, 0, 1.41],
      'shoulder-right': [-0.4, 0, -1.39],
      'elbow-left': [-0.14, 0, 0],
      'elbow-right': [-0.14, 0, 0],
    })
    pink.rotation.z = -0.12
    instance(
      s,
      pose(adult('civile-abritee', 0x967f6b, 0xc29174, 'ponytail'), 'kneel'),
      [-0.83, -0.31, 0.24],
      0.89,
      0.34,
    )
    kid(s, 1, [-0.57, -0.15, 0.66], 0.36, 'kneel')
    instance(s, dome(), [0, -0.03, -0.52], 1.17)
    instance(s, salvageKit(), [-1.7, 2.35, -1.54], 0.31, 0.44).rotation.z = 0.39
    instance(s, salvageKit(), [1.9, 2.58, -1.39], 0.29, 0.89).rotation.z = -0.87
    spark(s, [0, 1.16, -1.41], 0xff9edb, 55, 50, 0.84)
  }),
  shot('P1-06', 'Purple à son établi', 'room', [1.19, 1.61, 2.04], [-0.1, 1.4, 0.25], 36, (s) => {
    instance(s, electricalShop(), [0, -0.05, -0.36])
    hero(s, 'purple', false, [-0.18, 0, 0.35], 'work', -0.57, { head: [0.02, 0.56, -0.11] })
  }),
  shot(
    'P1-07',
    'Purple lance son câble',
    'sun',
    [0.87, 0.74, 4.31],
    [0.05, 1.16, -0.26],
    45,
    (s) => {
      instance(s, gantry(), [0, -2.73, -1.16], 1.04)
      industrialBackdrop(s, 'sun', [0, -4, -8], 0.86)
      hero(s, 'purple', true, [-0.84, -0.19, 0.34], 'kneel', 0.28, {
        'shoulder-right': [-1.66, 0, -0.74],
        'elbow-right': [-0.04, 0, 0],
        'shoulder-left': [-0.43, 0, 0.11],
      })
      instance(s, winch(), [-1.34, 0.04, 0.34], 0.66, -0.19)
      instance(s, ladderTower(8), [4.9, -4.41, -6.27], 0.94)
      const path: P[] = [
        [-0.28, 0.98, 0.18],
        [0.16, 1.58, -0.12],
        [1.23, 2.2, -0.61],
        [2.57, 2.26, -1.01],
        [1.87, 1.61, -1.08],
        [1.2, 1.73, -0.84],
        [2.83, 2.31, -2.81],
        [3.71, 2.29, -3.74],
      ]
      cable(s, 'cable-lumineux-violet', path, 0.024, 0xc879fb).material = material(0xd78eff, 0, 2.2)
    },
  ),
  shot('P1-08', 'Yellow au soleil bas', 'dusk', [1.48, 1.64, 3.35], [0.12, 1.44, 0.1], 36, (s) => {
    deck(s)
    industrialBackdrop(s, 'dusk', [0, -2, -5])
    instance(s, bikeCage(), [0.2, 0.04, 0.16], 0.91, 0.54)
    hero(s, 'yellow', false, [0.18, 0.65, -0.13], 'ride', 0.55, { head: [-0.08, -0.39, 0.1] })
    const cloth = instance(s, fabricProp(), [-0.1, 1.47, -0.28], 0.47, 0.52)
    cloth.rotation.z = -0.91
  }),
  shot(
    'P1-09',
    'Yellow roule dans le dévers',
    'sun',
    [1.32, 2.49, 4.12],
    [0.57, 0.96, 0.08],
    44,
    (s) => {
      instance(s, spillway(), [-4.42, -1.57, -5.7], 0.77)
      industrialBackdrop(s, 'sun', [0, -2.5, -12], 0.89)
      const incline = group('béton-incliné', s, [0, 0, 0])
      incline.rotation.z = 0.51
      slab(incline, 'rive-en-dévers', [7.1, 0.2, 11.0], [0, -0.19, 0], cement)
      const bike = instance(incline, bikeCage(), [0.2, -0.02, 0.11], 0.91, 0.32)
      bike.rotation.z = -0.16
      hero(incline, 'yellow', true, [0.13, 0.62, -0.09], 'ride', 0.32)
      spark(incline, [0.34, 0.015, 1.02], amber, 223, 63, 0.68)
    },
  ),
  shot(
    'P2-01',
    'Green à la porte de la grue',
    'sun',
    [0.98, 1.69, 2.85],
    [-0.13, 1.37, 0.13],
    39,
    (s) => {
      industrialBackdrop(s, 'sun', [0, -3, -5], 0.88)
      const cockpit = cab()
      cockpit.getObjectByName('porte-ouvrante')!.rotation.y = -1.24
      instance(s, cockpit, [0, 0, -0.33], 1, 0.18)
      hero(s, 'green', false, [-0.17, -0.03, 0.2], 'work', 0.23, {
        'shoulder-left': [-1.42, 0, 0.51],
        head: [-0.14, 0.13, -0.09],
      })
    },
  ),
  shot(
    'P2-02',
    'Green casqué au levier',
    'room',
    [1.08, 1.49, 2.27],
    [-0.07, 1.24, 0.12],
    41,
    (s) => {
      industrialBackdrop(s, 'dusk', [0, -2, -8], 0.84)
      const controls = instance(s, cab(), [0.02, 0, -0.4], 1, 0.09)
      const operator = hero(s, 'green', true, [-0.33, -0.18, -0.21], 'ride', 0.4, {
        'shoulder-right': [-1.27, 0, -0.16],
        head: [0.025, 0.17, -0.04],
      })
      grip(operator, 'right', world(controls.getObjectByName('poignee-levier')!))
    },
  ),
  shot(
    'P2-03',
    'Cinq Cleaners chargent',
    'amber',
    [0.13, 0.37, 4.49],
    [0.06, 1.06, -0.34],
    46,
    (s) => {
      instance(s, gantry(), [0, -2.78, -1.55], 1, Math.PI / 2)
      industrialBackdrop(s, 'dusk', [0, -3, -7], 0.85)
      const lineup = [
        ['orange', -1.96, -0.39],
        ['pink', -0.99, -0.75],
        ['green', 0.06, 0.4],
        ['purple', 1.18, -0.53],
        ['yellow', 2.2, -0.91],
      ] as const
      lineup.forEach(([id, x, z], i) => {
        const h = hero(s, id, true, [x, 0.04 + (i % 2) * 0.1, z], 'run', 0.11 * (2 - i))
        h.rotateX(0.2 + i * 0.025)
      })
      spark(s, [0, 0.1, -1.09], amber, 5, 131, 1.13)
    },
  ),
  shot(
    'P2-04',
    'Cuve et cyclone de ferraille',
    'night',
    [8.7, 14.2, 10.64],
    [0.02, 3.48, 0],
    46,
    (s) => {
      instance(s, circularTank())
      instance(s, scrapVortex(), [0.44, -0.58, 0.14], 0.94, 0.04)
      const bridge = instance(s, gantry(), [-5.19, 0.68, -2.13], 0.77, -0.39)
      bridge.rotation.z = 0.02
      hero(s, 'orange', true, [-5.46, 2.92, -0.94], 'run', 0.51).scale.setScalar(0.71)
      const ripple = ringEffect(s, [0.32, -0.36, 0.15], 5.05, 0xb7d6df, 'water', [
        Math.PI / 2,
        0,
        0,
      ])
      ripple.scale.set(1, 1, 0.28)
    },
  ),
  shot('P2-05', 'Couplage Orange et Purple', 'amber', [0.04, 1.76, 3.77], [0, 1.61, 0], 38, (s) => {
    instance(s, couplingStation())
    const hands = instance(s, gauntlets(), [0, 2.15, 0.16], 2.85)
    hands.rotation.z = 0.025
    instance(s, wheelHall(), [0, -2.22, -7.41], 0.73)
    spark(s, [0, 1.35, -0.67], amber, 4, 50, 0.6)
  }),
  shot(
    'P2-06',
    'Au pied du pont fracturé',
    'night',
    [1.21, 0.73, 5.65],
    [0.07, 1.48, -0.58],
    49,
    (s) => {
      industrialBackdrop(s, 'night', [0, -2.7, -8.4], 0.85)
      instance(s, slitBridge(), [0.03, -0.79, -2.6], 1.05, -0.17)
      hero(s, 'pink', true, [-1.25, -0.24, 0.46], 'kneel', 0.54, {
        'shoulder-right': [-1.48, 0, -0.29],
      })
      const sh = instance(s, shield(), [-0.93, 0.86, 1.12], 0.92, 0.58)
      sh.traverse((part) => {
        if (part instanceof T.Mesh && !Array.isArray(part.material)) {
          const colored = part.material.clone()
          if ('color' in colored) (colored as T.MeshStandardMaterial).color.set(0xfcc576)
          if ('emissive' in colored) (colored as T.MeshStandardMaterial).emissive.set(0xc79150)
          part.material = colored
        }
      })
      hero(s, 'purple', true, [1.16, -0.23, 0.1], 'kneel', -0.37)
      instance(s, winch(), [1.3, 0.01, 0.58], 0.67, -0.23)
      const h = hero(s, 'orange', true, [2.59, 3.71, -2.23], 'leap', 0.61)
      h.rotation.z = -0.45
      cable(
        s,
        'corde-en-charge',
        [
          [1.4, 0.42, 0.49],
          [1.92, 1.41, -0.49],
          [2.26, 2.6, -1.44],
          [2.53, 3.76, -2.17],
        ],
        0.028,
        brass,
      )
    },
  ),
  shot(
    'P2-07',
    'La grue à deux brosses',
    'dusk',
    [4.67, 1.45, 11.75],
    [-0.31, 4.63, 0.03],
    49,
    (s) => {
      industrialBackdrop(s, 'dusk', [0, -3, -20], 1.23)
      deck(s, 0, 0, 43)
      instance(s, rescueTwin(), [-1.57, 0.1, -0.28], 0.91, 0.18)
      instance(s, salvageKit(), [-3.9, 0.19, 2.1], 0.72, 0.33)
      const ids = ['orange', 'pink', 'purple', 'yellow', 'green']
      ids.forEach((id, i) =>
        hero(
          s,
          id,
          true,
          [1.24 + i * 0.61, 0.02, 3.63 + i * 0.075],
          'stand',
          Math.PI + 0.1,
        ).scale.setScalar(0.73),
      )
      spark(s, [-1.9, 0.09, 2.46], 0xffbb69, 262, 93, 1.15)
    },
  ),
  shot('P2-08', 'L’appel des cinq', 'dusk', [0.05, 0.81, 4.48], [0, 1.24, 0.12], 40, (s) => {
    industrialBackdrop(s, 'dusk', [0, -5, -9], 0.96)
    deck(s)
    const ids = ['orange', 'pink', 'purple', 'yellow', 'green']
    ids.forEach((id, i) =>
      hero(
        s,
        id,
        true,
        [(i - 2) * 0.9, -0.025, i === 2 ? -0.17 : 0.03],
        'call',
        (2 - i) * 0.3,
        {},
        true,
      ),
    )
    beam(s, 'rambarde-avant', [-3.65, 0.43, 1.26], [3.65, 0.43, 1.26], 0.083, rust)
    for (const [x, y, z, scale] of [
      [-3.6, 4.39, -8, 0.89],
      [0.17, 5.67, -9, 1.44],
      [4.3, 3.87, -7.1, 1.0],
    ]) {
      instance(s, flightRing(), [x, y, z], scale)
    }
  }),
  shot('P2-09', 'Le grand volant', 'amber', [0.3, 4.28, 12.76], [0.01, 4.85, -0.22], 44, (s) => {
    instance(s, wheelHall())
    spark(s, [0, 1.85, 0.64], amber, 15, 113, 2.2)
    const ray = group('fx-faisceaux-diagonaux', s, [3.79, 7.32, 1.14])
    for (let i = 0; i < 3; i++) {
      const beamMesh = tube(
        ray,
        'faisceau-volumetrique',
        [0, 0, 0],
        [-4.5 - i * 0.43, -4.3, 0.38 + i * 0.22],
        0.04,
        0.25,
        0xffc875,
        22,
      )
      ;(beamMesh as T.Mesh).material = new T.MeshBasicMaterial({
        color: 0xffc875,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
        side: T.DoubleSide,
      })
    }
  }),
  shot(
    'P3-01',
    'Red et le ballon au marché',
    'dusk',
    [0.66, 1.52, 4.0],
    [0.09, 1.12, -0.17],
    40,
    (s) => {
      instance(s, elevatedMarket(), [0, -0.17, -2.14], 0.74)
      industrialBackdrop(s, 'dusk', [0, -2, -9], 0.82)
      const player = hero(s, 'red', false, [0.06, 0, 0.24], 'stand', -0.21, {
        'shoulder-left': [-0.28, 0.16, 1.21],
        'elbow-left': [-1.81, 0, 0],
        head: [-0.1, -0.27, 0.05],
      })
      grip(player, 'left', new T.Vector3(-0.57, 1.66, 0.35), 0.54)
      const ball = world(player.getObjectByName('hand-left')!).add(
        new T.Vector3(-0.015, 0.082, 0.041),
      )
      instance(s, playBall(), ball.toArray(), 1.04, -0.28)
      const towel = instance(s, fabricProp(), [-0.2, 1.22, 0.31], 0.43, 0.14)
      towel.rotation.z = -0.55
      kid(s, 0, [-1.04, 0.02, 0.57], 0.67)
      kid(s, 1, [0.65, 0.03, -0.2], -0.38)
      kid(s, 2, [1.15, 0.02, 0.49], -0.65)
    },
  ),
  shot('P3-02', 'Red au câble', 'amber', [0.36, 0.41, 4.08], [0.06, 1.35, 0.04], 42, (s) => {
    industrialBackdrop(s, 'dusk', [0, -6, -10], 0.9)
    instance(s, overheadLine(), [-3.61, -4.99, -4.63], 0.88, 0.18)
    const h = hero(s, 'red', true, [0.02, 0.37, 0.11], 'leap', 0.17, {
      'shoulder-right': [-2.2, 0, -0.43],
      'elbow-right': [-0.19, 0, 0],
      'shoulder-left': [0.48, 0, 0.92],
    })
    h.rotation.z = -0.38
    cable(
      s,
      'cable-aerien-tendu',
      [[-4.7, 1.6, -0.41], world(h.getObjectByName('hand-right')!).toArray(), [4.5, 3.54, 0.46]],
      0.035,
      iron,
    )
    ringEffect(s, [0.6, 1.47, -1.89], 1.74, 0xd66a48, 'energy', [0, 0.12, 0.43])
  }),
  shot(
    'P3-03',
    'Blue répare le robinet',
    'sun',
    [0.62, 1.52, 3.84],
    [0.16, 1.18, 0.05],
    42,
    (s) => {
      instance(s, elevatedMarket(), [0, -0.15, -3.04], 0.75)
      industrialBackdrop(s, 'sun', [0, -2, -8], 0.86)
      instance(s, tapStation(), [-0.38, -0.16, 0.52], 0.62, 0.28)
      hero(s, 'blue', false, [0.43, 0.03, 0.18], 'work', -0.33, { head: [0.14, 0.28, 0.05] })
      kid(s, 0, [-1.08, 0.04, 0.62], 0.48)
      kid(s, 1, [-0.62, 0.04, -0.23], 0.39)
      kid(s, 2, [1.17, 0.03, 0.57], -0.47)
      cable(
        s,
        'filet-deau',
        [
          [-0.08, 0.92, 0.75],
          [-0.04, 0.66, 0.85],
          [-0.01, 0.46, 0.88],
        ],
        0.028,
        0xa7d9de,
      )
    },
  ),
  shot(
    'P3-04',
    'Blue plonge dans l’anneau d’eau',
    'night',
    [0.37, 1.01, 5.75],
    [0.08, 1.42, 0.05],
    42,
    (s) => {
      industrialBackdrop(s, 'night', [0, -3.4, -8], 0.93)
      instance(s, ladderTower(7), [3.71, -4.46, -6.8], 1.13)
      const diver = hero(s, 'blue', true, [-0.15, 0.75, 0.32], 'leap', 0.37, {
        'shoulder-left': [-1.81, 0, 0.2],
      })
      diver.rotateZ(-0.69)
      diver.rotateX(0.48)
      ringEffect(s, [0.68, 1.45, -0.58], 1.3, 0x85c3ed, 'water', [0.12, 0.24, 0.14])
    },
  ),
  shot('P3-05', 'Grafino émerge', 'night', [0.56, 1.49, 6.62], [0, 2.06, 0], 44, (s) => {
    deck(s, 0, -0.2, 16)
    industrialBackdrop(s, 'night', [0, -2, -9], 0.85)
    const monster = instance(s, grafinoScrap(), [0, 0.01, 0.03], 1.09, -0.13)
    monster.getObjectByName('shoulder-left')?.rotateX(-0.68)
    monster.getObjectByName('shoulder-right')?.rotateX(-0.34)
    instance(s, salvageKit(), [-1.86, 0.19, 0.68], 0.46, -0.22)
    instance(s, salvageKit(), [2.15, 0.13, 0.61], 0.4, 0.58)
    softCloud(s, [-1.81, 2.05, -2.07], 0.96, 0x545365)
    softCloud(s, [1.72, 2.48, -1.91], 0.89, 0x505568)
  }),
  shot('P3-06', 'Orange au projecteur', 'room', [1.0, 1.56, 1.85], [0.2, 1.53, 0.13], 34, (s) => {
    slab(s, 'fond-nocturne', [9, 5.3, 0.14], [0, 1.5, -2.87], 0x293848)
    const l = instance(s, lamp(), [-0.82, 0.11, -0.62], 1.2, 0.12)
    l.rotation.z = 0.21
    hero(s, 'orange', true, [0.25, 0, 0.23], 'stand', -0.58, { head: [-0.1, 0.26, -0.04] })
    const bg = instance(s, ladderTower(6.6), [-2.0, -2.8, -2.44], 0.71, 0.12)
    bg.visible = true
  }),
  shot(
    'P3-07',
    'Sprint latéral des sept',
    'amber',
    [1.73, 0.51, 5.19],
    [0.06, 1.08, -0.31],
    45,
    (s) => {
      deck(s)
      industrialBackdrop(s, 'dusk', [0, -2, -8.25], 0.89)
      const ids = ['orange', 'red', 'pink', 'purple', 'yellow', 'blue', 'green']
      ids.forEach((id, i) => {
        const h = hero(
          s,
          id,
          true,
          [(i - 3) * 0.65, 0.06 + (i % 2) * 0.12, 0.58 - i * 0.28],
          'run',
          0.96,
        )
        h.rotateX(0.29 + (i % 4) * 0.03)
      })
      spark(s, [0.2, 0.1, -1.73], amber, 832, 91, 1.02)
    },
  ),
  shot(
    'P3-08',
    'Deux anneaux autour de la ferraille',
    'night',
    [0.01, 0.68, 5.81],
    [0.05, 2.1, -0.32],
    47,
    (s) => {
      industrialBackdrop(s, 'night', [0, -4.2, -9.6], 0.97)
      hero(s, 'green', true, [-1.59, -0.6, 0.95], 'reach', 2.4)
      hero(s, 'red', true, [1.68, -0.58, 0.85], 'reach', -2.44)
      const trash = instance(s, salvageKit(), [0.0, 2.43, -0.97], 0.42, 0.74)
      trash.rotation.set(0.38, 0.72, 0.44)
      ringEffect(s, [-0.93, 2.71, -0.79], 0.86, 0xe6e1d8, 'smoke', [0.16, 0.35, -0.18])
      ringEffect(s, [0.92, 2.64, -0.83], 0.88, 0xe3e0e6, 'smoke', [0.09, -0.46, 0.21])
    },
  ),
  shot(
    'P3-09',
    'Les sept devant le lever du soleil',
    'dusk',
    [0.08, 0.6, 5.14],
    [0.02, 1.08, -0.53],
    43,
    (s) => {
      deck(s)
      industrialBackdrop(s, 'dusk', [0, -5.5, -13.6], 1.05)
      s.getObjectByName('disque-solaire')?.removeFromParent()
      const sun = oval(s, 'contrejour-disque', [3.9, 3.9, 0.05], [0, 3.09, -14.9], 0xffcd6e)
      ;(sun as T.Mesh).material = new T.MeshBasicMaterial({ color: 0xffc777 })
      const ids = ['green', 'blue', 'yellow', 'red', 'orange', 'pink', 'purple']
      ids.forEach((id, i) =>
        hero(
          s,
          id,
          true,
          [(i - 3) * 0.79, 0.02, -0.2 - Math.abs(i - 3) * 0.09],
          'stand',
          (3 - i) * 0.043,
          {
            'shoulder-left': [-0.12, 0.02, 0.23],
            'shoulder-right': [-0.1, -0.02, -0.23],
          },
        ),
      )
    },
  ),
]

export function dressingAssets() {
  const effects: Record<string, Builder> = {
    'filament-énergie': () =>
      ringEffect(group('groupe-effet'), [0, 0, 0], 1.35, 0xd27aff, 'energy').parent!,
    'anneau-eau': () =>
      ringEffect(group('groupe-effet'), [0, 0, 0], 1.35, 0xa6defe, 'water').parent!,
    'anneau-fumée': () =>
      ringEffect(group('groupe-effet'), [0, 0, 0], 1.35, 0xf5eddf, 'smoke').parent!,
    'gerbe-étincelles': () => spark(group('groupe-effet'), [0, 0, 0]).parent!,
  }
  const people: Record<string, Builder> = {}
  for (const color of ['orange', 'pink', 'purple', 'yellow', 'green']) {
    people['casque-ouvert-' + color] = () =>
      hero(group('variante-de-costume'), color, true, [0, 0, 0], 'stand', 0, {}, true).parent!
  }
  people['figurants-quartier'] = () => {
    const out = group('figurants-quartier')
    kid(out, 0, [-1.34, 0, 0])
    kid(out, 1, [-0.58, 0, 0.13])
    kid(out, 2, [0.1, 0, 0.13])
    instance(out, adult('artisan-du-quartier', 0x625e7a, 0xb7805e), [0.91, 0, 0.02], 1)
    instance(
      out,
      adult('vendeuse-du-quartier', 0x9b6b57, 0xc08668, 'ponytail'),
      [1.88, 0, 0.03],
      0.94,
    )
    return out
  }
  return { ...kit, ...effects, ...people }
}
