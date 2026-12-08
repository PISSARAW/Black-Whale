import * as THREE from 'three'
import { mangaChestSurface } from '../../../../src/lib/tour/mangaBody'
import { founderWardrobe } from '../../../succession-opening/foundingWardrobe'
import { profileFrameShape } from '../../../../src/lib/tour/humanProfiles'
import type { FounderDesign } from './castModel'

type Costume = Parameters<NonNullable<FounderDesign['child']['decorate']>>[0]
type Point = readonly [number, number, number]
type SurfacePoint = readonly [number, number]

const uvoSkin = 0xc79a77
const childVest = 0x413b36
const olderVest = 0x4a4641
const darkThread = 0x554539

function matte(colour: number) {
  return new THREE.MeshLambertMaterial({ color: colour })
}

function hideNamed(root: THREE.Object3D, pattern: RegExp) {
  root.traverse((part) => {
    if (pattern.test(part.name)) part.visible = false
  })
}

function bareArms({ rig, profile }: Costume) {
  const skin = matte(profile.skin)
  for (const [index, arm] of rig.arms.entries()) {
    const elbow = rig.joints?.elbows[index] ?? arm.children[1]
    const shoulderCap = arm.children[2]
    for (const segment of [arm.children[0], shoulderCap, elbow.children[0]]) {
      const surface = segment?.children[1]
      if (surface instanceof THREE.Mesh) surface.material = skin
    }
    hideNamed(elbow, /sleeve-cuff/)
  }
}

function chestPoint(profile: Costume['profile'], [x, y]: SurfacePoint, lift = 0.012): Point {
  const frame = profileFrameShape(profile)
  const surfaceY = y * frame.neck
  return [x, (y - 1.12) * frame.neck, mangaChestSurface(profile, x, surfaceY) + lift]
}

function chestSeam({ profile, rig }: Costume, points: readonly SurfacePoint[], colour: number) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((point) => new THREE.Vector3(...chestPoint(profile, point))),
  )
  const seam = new THREE.Mesh(new THREE.TubeGeometry(curve, 13, 0.005, 5), matte(colour))
  seam.name = 'meteor-city-garment-seam'
  rig.torso.add(seam)
}

function vestNotch({ profile, rig }: Costume) {
  const width = 0.124
  const points: SurfacePoint[] = [
    [-width, 1.46],
    [-width * 0.77, 1.39],
    [-width * 0.47, 1.315],
    [0, 1.18],
    [width * 0.47, 1.315],
    [width * 0.77, 1.39],
    [width, 1.46],
    [0, 1.476],
  ]
  const vertices = points.flatMap((point) => chestPoint(profile, point, 0.007))
  const indices = [0, 1, 7, 1, 2, 7, 2, 3, 7, 3, 4, 7, 4, 5, 7, 5, 6, 7]
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const material = matte(profile.skin)
  material.side = THREE.DoubleSide
  const neck = new THREE.Mesh(geometry, material)
  neck.name = 'uvo-open-neck'
  rig.torso.add(neck)
}

function raggedShorts({ rig }: Costume, colour: number) {
  const vertices: number[] = []
  const indices: number[] = []
  const tooth = [0, 0.025, -0.014, 0.012, -0.023, 0.019]
  for (let side = 0; side < 20; side++) {
    const angle = (side * Math.PI) / 10
    const x = Math.sin(angle)
    const z = Math.cos(angle)
    vertices.push(
      x * 0.123,
      0.008,
      z * 0.119,
      x * 0.093,
      -0.366 + tooth[side % tooth.length],
      z * 0.095,
    )
    const at = side * 2
    const next = ((side + 1) % 20) * 2
    indices.push(at, at + 1, next, next, at + 1, next + 1)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const material = matte(colour)
  material.side = THREE.DoubleSide
  for (const leg of rig.legs) {
    const shorts = new THREE.Mesh(geometry, material)
    shorts.name = 'uvo-frayed-shorts'
    leg.add(shorts)
  }
}

function vestLaces(context: Costume) {
  for (let i = 0; i < 5; i++) {
    const y = 1.118 - i * 0.044
    chestSeam(
      context,
      [
        [-0.032, y],
        [0, y - 0.009],
        [0.032, y - 0.019],
      ],
      0xbb9f7d,
    )
    chestSeam(
      context,
      [
        [-0.032, y - 0.019],
        [0, y - 0.009],
        [0.032, y],
      ],
      0xa58164,
    )
  }
}

function uvoChild(context: Costume) {
  bareArms(context)
  vestNotch(context)
  vestLaces(context)
  raggedShorts(context, 0x8e816b)
}

function olderWardrobe(id: string) {
  return ({ model, rig }: Costume) => founderWardrobe({ ...model, rig }, id, false)
}

function franklinChild(context: Costume) {
  const { rig } = context
  hideNamed(rig.figure, /^franklin-(overall|jacket-edge|bare-chest)/)
  hideNamed(rig.head, /^franklin-(face-creases|long-earlobe)/)
  for (const part of rig.head.children) {
    if (part instanceof THREE.Mesh && part.geometry.type === 'TorusGeometry') part.visible = false
  }
  for (const side of [-1, 1]) {
    chestSeam(
      context,
      [
        [side * 0.13, 1.46],
        [side * 0.16, 1.39],
        [side * 0.093, 1.32],
        [0, 1.33],
      ],
      0x817c6c,
    )
    chestSeam(
      context,
      [
        [side * 0.202, 1.095],
        [side * 0.158, 1.05],
        [side * 0.11, 1.025],
      ],
      0x817c6c,
    )
  }
}

function nobunagaChild(context: Costume) {
  const { rig } = context
  chestSeam(
    context,
    [
      [0, 1.46],
      [0, 1.26],
      [0.013, 1.045],
    ],
    0x747867,
  )
  for (const side of [-1, 1]) {
    chestSeam(
      context,
      [
        [side * 0.09, 1.46],
        [side * 0.105, 1.41],
        [side * 0.045, 1.378],
      ],
      0xaeb4a3,
    )
    const lock = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.031, 0.2, 4, 8),
      matte(context.profile.hair),
    )
    lock.name = 'nobunaga-child-temple-lock'
    lock.rotation.z = side * 0.073
    lock.rotation.x = 0.09
    lock.position.set(side * 0.154, -0.13, -0.018)
    rig.head.add(lock)
  }
}

export const foundersUvo: readonly FounderDesign[] = [
  {
    id: 'uvogin',
    label: 'Uvô (Uvogin)',
    child: {
      profile: {
        likeness: 'uvogin',
        build: 'broad',
        shoulders: 1.2,
        height: 0.98,
        skin: uvoSkin,
        hairStyle: 'spiked',
        hair: 0xb58a58,
        face: 'square',
        faceFeatures: { eyes: 'heavy', cheek: 0.178, jaw: 0.147, nose: 1.22, neck: 0.074 },
        expression: 'hostile',
        clothing: 'civilian',
        jacket: childVest,
        trousers: uvoSkin,
        shirt: 0x554534,
        accent: 0xb8a285,
        signatures: [],
      },
      decorate: uvoChild,
    },
    older: {
      profile: {
        likeness: 'uvogin',
        build: 'broad',
        shoulders: 1.35,
        height: 1.24,
        skin: uvoSkin,
        hairStyle: 'afro',
        hair: 0x282321,
        face: 'square',
        faceFeatures: { eyes: 'heavy', cheek: 0.188, jaw: 0.166, nose: 1.29, neck: 0.084 },
        expression: 'severe',
        clothing: 'civilian',
        jacket: olderVest,
        trousers: uvoSkin,
        shirt: 0x615841,
        accent: darkThread,
        signatures: [],
      },
      decorate: olderWardrobe('uvogin'),
    },
  },
  {
    id: 'franklin-bordeau',
    label: 'Franklin Bordeau',
    child: {
      profile: {
        height: 0.91,
        shoulders: 1.16,
        clothing: 'civilian',
        expression: 'neutral',
        jacket: 0xbab9a6,
        shirt: 0xa8a591,
        trousers: 0x74766b,
        accent: 0x8c8a77,
        signatures: [],
      },
      decorate: franklinChild,
    },
    older: {
      profile: {
        height: 1.105,
        shoulders: 1.27,
        clothing: 'civilian',
        jacket: 0xd7d1bc,
        shirt: 0xbdb4a0,
        trousers: 0x887f71,
        accent: 0xa59a85,
        signatures: [],
      },
      decorate: olderWardrobe('franklin-bordeau'),
    },
  },
  {
    id: 'nobunaga-hazama',
    label: 'Nobunaga Hazama',
    child: {
      profile: {
        likeness: 'meteor-city-nobunaga-child',
        build: 'slim',
        height: 0.81,
        shoulders: 0.98,
        hairStyle: 'long',
        expression: 'neutral',
        jacket: 0xc7c8b3,
        shirt: 0xa9ab97,
        trousers: 0xa1a091,
        accent: 0x757965,
        clothing: 'civilian',
        signatures: [],
      },
      decorate: nobunagaChild,
    },
    older: {
      profile: {
        height: 1.01,
        shoulders: 1.01,
        build: 'average',
        hairStyle: 'chonmage',
        expression: 'neutral',
        jacket: 0xbbbaa9,
        shirt: 0x858477,
        trousers: 0xa9a793,
        accent: 0x6a6d61,
        clothing: 'kimono',
        signatures: [],
      },
      decorate: olderWardrobe('nobunaga-hazama'),
    },
  },
]
