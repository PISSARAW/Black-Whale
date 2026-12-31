import * as T from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { group, material, oval, torus } from '../models/geometry'
import { cleaners, makeCleaner, makeWitness } from '../models/heroes'
import {
  adult,
  amber,
  beam,
  bikeCage,
  cab,
  carShell,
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
import { type Builder, type Direction, type DirectionData, type Mood, type Pose } from './frames'

export const kit: Record<string, Builder> = {
  'façade-modulaire': () => facade(4.5, 8, { d: 3.8, seed: 31 }),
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

export function pose(root: T.Object3D, style: Pose, extra: Direction = {}) {
  for (const [name, v] of Object.entries({ ...poses[style], ...extra })) {
    const articulation = root.getObjectByName(name)
    if (articulation) articulation.rotation.set(...v)
  }
  return root
}

export function grip(
  owner: T.Object3D,
  side: 'left' | 'right',
  { at, amount = 0.72 }: { at: T.Vector3; amount?: number },
) {
  const end = owner.getObjectByName(`hand-${side}`)
  const hinge = owner.getObjectByName(`elbow-${side}`)
  const root = owner.getObjectByName(`shoulder-${side}`)
  if (!end || !hinge || !root) throw new Error(`Main ${side} manquante sur ${owner.name}`)
  reachHumanLimb({ root, hinge, end }, at, { reference: root.quaternion.clone() })
  humanHandRig(end)?.pose('fist', amount)
}

export function world(part: T.Object3D) {
  return part.getWorldPosition(new T.Vector3())
}

export function hero(
  stage: T.Group,
  id: string,
  {
    suit,
    at,
    style = 'stand',
    direction = 0,
    extra = {},
    open = false,
  }: { suit: boolean; at: P; style?: Pose; direction?: number; extra?: Direction; open?: boolean },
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
  return instance(stage, pose(root, style, extra), { at, scale: 1, angle: direction })
}

export function kid(
  stage: T.Group,
  index: number,
  { at, direction = 0, style = 'stand' }: { at: P; direction?: number; style?: Pose },
) {
  const skin = [0xc9946c, 0xa97657, 0xd4a17c][index % 3]
  const coat = [0xc3824e, 0x69928c, 0xc96b6a][index % 3]
  const { root } = makeWitness(`enfant-du-quartier-${index}`, coat, skin)
  if (index % 3 !== 2) {
    const head = root.getObjectByName('head')!
    oval(head, 'casquette', {
      radii: [0.176, 0.059, 0.175],
      at: [0, 0.166, -0.032],
      color: 0x526576,
    })
    oval(head, 'visiere', { radii: [0.143, 0.023, 0.119], at: [0, 0.135, 0.102], color: 0x668294 })
  }
  return instance(stage, pose(root, style), { at, scale: 1, angle: direction })
}

export function softCloud(
  parent: T.Group,
  at: P,
  { size, color = 0xe7d5d9 }: { size: number; color?: number },
) {
  const fx = group('masse-de-nuages', parent, at)
  for (let i = 0; i < 8; i++) {
    const a = oval(fx, 'nuage', {
      radii: [(1 + 0.31 * Math.sin(i)) * size, (0.34 + 0.16 * Math.cos(i)) * size, 0.36 * size],
      at: [(i - 3.5) * 0.51 * size, Math.sin(i * 2.7) * size * 0.16, -Math.abs(i - 4) * 0.26],
      color,
    })
    ;(a as T.Mesh).material = new T.MeshBasicMaterial({
      color: new T.Color(color).multiplyScalar(0.91 + 0.086 * Math.sin(i * 3.1)),
    })
  }
}

function placeSky(stage: T.Group, mood: Mood) {
  const night = mood === 'night'
  for (let i = 0; i < 6; i++)
    softCloud(stage, [(i - 2.4) * 12, 12 + (i % 3) * 3.1, -74 + (i % 2) * 4.3], {
      size: 2.2 + i * 0.29,
      color: night ? 0x526483 : mood === 'dusk' ? 0xd89a9a : 0xe9e3da,
    })
  if (mood === 'dusk' || mood === 'amber') {
    const sun = oval(stage, 'disque-solaire', {
      radii: [5.3, 5.3, 0.28],
      at: [8, 7.6, -71],
      color: 0xffdc95,
    })
    ;(sun as T.Mesh).material = new T.MeshBasicMaterial({ color: 0xffdd9b })
  }
}

export function deck(
  stage: T.Group,
  { y = 0, z = 0, width = 12 }: { y?: number; z?: number; width?: number } = {},
) {
  const root = group('plateforme-rivetee', stage, [0, y, z])
  slab(root, 'plancher', { dimensions: [width, 0.24, 7.3], at: [0, -0.14, 0], color: iron })
  for (let x = -width / 2 + 0.24; x < width / 2; x += 0.55)
    slab(root, 'jonction-des-toles', {
      dimensions: [0.035, 0.035, 7.26],
      at: [x, -0.011, 0],
      color: navy,
    })
  return root
}

export function spark(
  stage: T.Group,
  at: P,
  {
    color = amber,
    seed = 3,
    amount = 76,
    scale = 1,
  }: { color?: number; seed?: number; amount?: number; scale?: number },
) {
  const rng = random(seed)
  const stream = group('fx-etincelles', stage, at)
  for (let i = 0; i < amount; i++) {
    const a = rng() * Math.PI * 2,
      r = (0.17 + rng() * 1.8) * scale
    const base: P = [Math.cos(a) * r, rng() * r, Math.sin(a) * r]
    const len = 0.09 + rng() * scale * 0.23
    const end: P = [base[0] + Math.cos(a) * len, base[1] + len * 0.8, base[2] + Math.sin(a) * len]
    const streak = beam(stream, 'etincelle', {
      a: base,
      b: end,
      width: 0.005 + scale * rng() * 0.012,
      color,
    })
    streak.material = material(color, 0, 1.8)
  }
  return stream
}

export function ringEffect(
  stage: T.Group,
  at: P,
  {
    radius,
    color,
    type,
    angle = [0, 0, 0],
  }: { radius: number; color: number; type: 'water' | 'smoke' | 'energy'; angle?: P },
) {
  const ring = group(`fx-${type}`, stage, at)
  ring.rotation.set(...angle)
  const rand = random(31)
  if (type === 'energy') {
    const a = torus(ring, 'filament-principal', {
      major: radius,
      minor: radius * 0.017,
      at: [0, 0, 0],
      color,
      metal: 0.1,
      glow: 2.1,
    })
    a.scale.y = 0.48
    return ring
  }
  const wet = type === 'water'
  for (let i = 0; i < (wet ? 75 : 33); i++) {
    const a = (i / 33) * 2 * Math.PI + rand() * 0.28
    const r = radius * (0.86 + rand() * 0.21)
    const sz = (0.037 + rand() * 0.13) * radius
    const drop = oval(ring, wet ? 'goutte-et-ecume' : 'volute', {
      radii: [sz, sz * 0.79, sz * 0.59],
      at: [r * Math.cos(a), r * Math.sin(a), (rand() - 0.5) * radius * 0.32],
      color,
      metal: 0.11,
    })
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

export function industrialBackdrop(
  stage: T.Group,
  mood: Mood,
  { at = [0, -2, -4], size = 0.95 }: { at?: P; size?: number },
) {
  instance(stage, district(), { at, scale: size })
  placeSky(stage, mood)
}

export function shot(
  id: string,
  label: string,
  {
    mood,
    at,
    target,
    fov,
    build,
  }: { mood: Mood; at: P; target: P; fov: number; build: DirectionData['build'] },
) {
  return { id, label, mood, at, target, fov, build }
}

export function dressingAssets() {
  const effects: Record<string, Builder> = {
    'filament-énergie': () =>
      ringEffect(group('groupe-effet'), [0, 0, 0], {
        radius: 1.35,
        color: 0xd27aff,
        type: 'energy',
      }).parent!,
    'anneau-eau': () =>
      ringEffect(group('groupe-effet'), [0, 0, 0], { radius: 1.35, color: 0xa6defe, type: 'water' })
        .parent!,
    'anneau-fumée': () =>
      ringEffect(group('groupe-effet'), [0, 0, 0], { radius: 1.35, color: 0xf5eddf, type: 'smoke' })
        .parent!,
    'gerbe-étincelles': () => spark(group('groupe-effet'), [0, 0, 0], {}).parent!,
  }
  const people: Record<string, Builder> = {}
  for (const color of ['orange', 'pink', 'purple', 'yellow', 'green']) {
    people['casque-ouvert-' + color] = () =>
      hero(group('variante-de-costume'), color, {
        suit: true,
        at: [0, 0, 0],
        style: 'stand',
        direction: 0,
        extra: {},
        open: true,
      }).parent!
  }
  people['figurants-quartier'] = () => {
    const out = group('figurants-quartier')
    kid(out, 0, { at: [-1.34, 0, 0] })
    kid(out, 1, { at: [-0.58, 0, 0.13] })
    kid(out, 2, { at: [0.1, 0, 0.13] })
    instance(out, adult('artisan-du-quartier', 0x625e7a, { skin: 0xb7805e }), {
      at: [0.91, 0, 0.02],
      scale: 1,
    })
    instance(out, adult('vendeuse-du-quartier', 0x9b6b57, { skin: 0xc08668, hair: 'ponytail' }), {
      at: [1.88, 0, 0.03],
      scale: 0.94,
    })
    return out
  }
  return { ...kit, ...effects, ...people }
}
