import * as T from 'three'
import type { HumanProfile } from '$lib/tour/humanProfiles'
import type { CastModel } from '../../meteor-city/cast/castModel'
import { box, cable, group, mesh, oval, panel, torus } from './geometry'

// Tome 38 Kana, pp. 104, 112–113, 116 et 120. Palette du générique pour les
// valeurs que l'édition noir et blanc ne distingue pas.
const profiles: Record<string, Partial<HumanProfile>> = {
  red: {
    hairStyle: 'spiked',
    hair: 0x68423b,
    skin: 0xe9b58e,
    jacket: 0xa43c39,
    shirt: 0xe7d7c3,
    trousers: 0xbfb5ac,
    shoulders: 1.04,
    height: 1.04,
    clothing: 'combat',
    signatures: [],
    face: 'square',
    faceFeatures: {
      eyes: 'almond',
      cheek: 0.164,
      jaw: 0.111,
      chin: 0.199,
      nose: 1.04,
      mouth: 0.071,
      brow: 1.02,
    },
  },
  pink: {
    hairStyle: 'swept',
    hair: 0x64504a,
    skin: 0xf0c6a9,
    jacket: 0xe39cb3,
    shirt: 0xf7dfd9,
    trousers: 0xc986a0,
    shoulders: 0.94,
    height: 0.93,
    clothing: 'combat',
    signatures: [],
    face: 'round',
    faceFeatures: {
      eyes: 'round',
      cheek: 0.161,
      jaw: 0.086,
      chin: 0.187,
      nose: 0.72,
      mouth: 0.049,
      brow: 0.75,
    },
  },
  blue: {
    hairStyle: 'short',
    hair: 0x302a31,
    skin: 0xdab19a,
    jacket: 0x34548e,
    shirt: 0xc8d7e5,
    trousers: 0xc1cfde,
    shoulders: 1.01,
    height: 1.02,
    clothing: 'combat',
    signatures: [],
    face: 'narrow',
    faceFeatures: {
      eyes: 'almond',
      cheek: 0.162,
      jaw: 0.092,
      chin: 0.207,
      nose: 0.97,
      mouth: 0.053,
      brow: 0.92,
    },
  },
  yellow: {
    hairStyle: 'military',
    hair: 0x524838,
    skin: 0xebba92,
    jacket: 0xb77d2d,
    shirt: 0xe7c776,
    trousers: 0xd8c399,
    build: 'broad',
    shoulders: 1.16,
    height: 0.94,
    clothing: 'combat',
    signatures: [],
    proportions: { hips: 1.18, torso: 1.04, shoulderSlope: 0.05 },
    face: 'round',
    faceFeatures: {
      eyes: 'heavy',
      cheek: 0.182,
      jaw: 0.148,
      chin: 0.203,
      nose: 0.88,
      mouth: 0.048,
      brow: 1.04,
    },
  },
  green: {
    hairStyle: 'slicked-back',
    hair: 0x242126,
    skin: 0xcfa783,
    jacket: 0x397e70,
    shirt: 0xb5c9b8,
    trousers: 0xc0c8b7,
    build: 'broad',
    shoulders: 1.06,
    height: 1.08,
    clothing: 'combat',
    signatures: [],
    face: 'square',
    faceFeatures: {
      eyes: 'heavy',
      cheek: 0.166,
      jaw: 0.128,
      chin: 0.221,
      nose: 1.13,
      mouth: 0.056,
      brow: 1.02,
    },
  },
  purple: {
    hairStyle: 'long',
    hair: 0x372948,
    skin: 0xe9c1a8,
    jacket: 0x785697,
    shirt: 0xdad1e5,
    trousers: 0xd4c0db,
    build: 'slim',
    shoulders: 0.93,
    height: 0.96,
    clothing: 'combat',
    signatures: [],
    face: 'narrow',
    faceFeatures: {
      eyes: 'almond',
      cheek: 0.153,
      jaw: 0.079,
      chin: 0.198,
      nose: 0.87,
      mouth: 0.048,
      brow: 0.84,
    },
  },
  orange: {
    hairStyle: 'bob',
    hair: 0x40313a,
    skin: 0xe9b990,
    jacket: 0xc4724a,
    shirt: 0xf0cab0,
    trousers: 0xe2a684,
    build: 'slim',
    shoulders: 0.92,
    height: 0.95,
    clothing: 'combat',
    signatures: [],
    face: 'round',
    faceFeatures: {
      eyes: 'narrow',
      cheek: 0.157,
      jaw: 0.079,
      chin: 0.194,
      nose: 0.82,
      mouth: 0.047,
      brow: 0.78,
    },
  },
}

export const mangaCivilProfile = (id: string) => profiles[id] ?? {}

type Point = [number, number, number]
function lock(
  owner: T.Object3D,
  name: string,
  shape: { path: Point[]; width: number; color: number },
) {
  const curve = new T.CatmullRomCurve3(shape.path.map((point) => new T.Vector3(...point)))
  const geometry = new T.TubeGeometry(curve, 24, shape.width, 9, false)
  const p = geometry.getAttribute('position')
  const center = new T.Vector3()
  for (let i = 0; i < 25; i++) {
    const t = i / 24
    curve.getPointAt(t, center)
    const volume = Math.max(0.08, 0.95 - 0.86 * t ** 3)
    for (let j = 0; j < 10; j++) {
      const n = i * 10 + j
      p.setXYZ(
        n,
        center.x + (p.getX(n) - center.x) * volume,
        center.y + (p.getY(n) - center.y) * volume,
        center.z + (p.getZ(n) - center.z) * volume,
      )
    }
  }
  geometry.computeVertexNormals()
  return mesh(owner, name, geometry, shape.color)
}

function redHair({ rig, profile }: CastModel) {
  const crown = group('manga-pointes-red', rig.head)
  for (const [i, x] of [-0.143, -0.106, -0.065, -0.024, 0.018, 0.062, 0.105, 0.147].entries()) {
    const height = 0.263 + (1 - Math.abs(x) * 4) * 0.091 + (i % 3) * 0.026
    panel(
      crown,
      'red-meche-sculptee',
      [
        [x - 0.032, 0.121],
        [x - 0.048, 0.204],
        [x - 0.038, height - 0.027],
        [x + 0.009, height],
        [x + 0.037, 0.196],
        [x + 0.027, 0.142],
      ],
      0.052,
      profile.hair,
      [0, 0, 0.043 + (i % 2) * 0.018],
      0.007,
    )
  }
}

function replaceHair(owner: T.Object3D) {
  const builtIn = owner.getObjectByName('manga-layered-hair')
  if (builtIn) builtIn.visible = false
}

function blueBeret({ rig, profile }: CastModel) {
  replaceHair(rig.head)
  oval(rig.head, 'cheveux-courts-blue', [0.156, 0.116, 0.153], [0.004, 0.096, -0.034], profile.hair)
  for (const side of [-1, 1])
    oval(rig.head, 'patte-blue', [0.024, 0.047, 0.061], [side * 0.151, 0.034, -0.025], profile.hair)
  const hat = group('manga-beret-blue', rig.head)
  hat.rotation.set(0.03, -0.1, 0.19)
  oval(hat, 'calotte-souple-blue', [0.203, 0.083, 0.191], [-0.012, 0.173, -0.027], profile.jacket)
  oval(hat, 'bord-beret-blue', [0.173, 0.029, 0.161], [0.009, 0.111, 0.019], 0x293d66)
  const seam = torus(hat, 'couture-beret-blue', 0.151, 0.006, [0, 0.12, -0.008], 0x748cbb, 0)
  seam.rotation.x = Math.PI / 2
  seam.scale.set(1.08, 0.94, 1)
  box(
    hat,
    'languette-beret-blue',
    [0.017, 0.032, 0.018],
    [-0.035, 0.231, -0.028],
    profile.jacket,
    0.007,
  )
}

function greenPonytail({ rig, profile }: CastModel) {
  replaceHair(rig.head)
  oval(rig.head, 'cheveux-plaques-green', [0.163, 0.098, 0.152], [0, 0.128, -0.032], profile.hair)
  const band = torus(rig.head, 'bandeau-green', 0.164, 0.015, [0, 0.096, 0.026], 0xabc8ac, 0)
  band.rotation.x = Math.PI / 2
  band.scale.set(1, 0.93, 1.08)
  box(rig.head, 'bandeau-front-green', [0.246, 0.027, 0.014], [0, 0.096, 0.159], 0xabc8ac, 0.011)
  const pony = group('queue-de-cheval-green', rig.head)
  oval(pony, 'attache-green', [0.047, 0.042, 0.053], [0, 0.115, -0.156], profile.jacket)
  lock(pony, 'queue-principale-green', {
    width: 0.056,
    color: profile.hair,
    path: [
      [0, 0.126, -0.166],
      [-0.03, 0.092, -0.234],
      [-0.08, -0.04, -0.282],
      [-0.15, -0.21, -0.254],
      [-0.18, -0.34, -0.181],
    ],
  })
  lock(pony, 'reflet-queue-green', {
    width: 0.017,
    color: 0x4a3c4a,
    path: [
      [-0.026, 0.117, -0.193],
      [-0.064, 0.022, -0.275],
      [-0.113, -0.112, -0.282],
      [-0.184, -0.292, -0.204],
    ],
  })
}

function purpleWaves({ rig, profile }: CastModel) {
  const waves = group('manga-ondulations-purple', rig.head)
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = side * (0.113 + i * 0.026)
      const tip = -0.28 - i * 0.054
      lock(waves, 'purple-meche-ondulee', {
        width: 0.042 + i * 0.003,
        color: i === 1 ? 0x4e3b62 : profile.hair,
        path: [
          [x, 0.146, -0.061 - i * 0.024],
          [x + side * 0.053, 0.052, 0.025 - i * 0.043],
          [x + side * 0.023, -0.053, 0.031 - i * 0.038],
          [x + side * 0.065, -0.135, 0.015 - i * 0.03],
          [x + side * 0.034, -0.228, 0.054 - i * 0.039],
          [x + side * 0.075, tip, 0.037 - i * 0.036],
        ],
      })
    }
}

function pinkFlicks({ rig, profile }: CastModel) {
  const crown = group('manga-carre-souple-pink', rig.head)
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = side * (0.04 + i * 0.038)
      lock(crown, 'pink-meche-retournee', {
        width: 0.041,
        color: i === 1 ? 0x80695d : profile.hair,
        path: [
          [x, 0.17, 0.028 + i * 0.017],
          [x + side * 0.041, 0.117, 0.086 - i * 0.018],
          [x + side * 0.055, 0.037, 0.111 - i * 0.03],
          [x + side * 0.106, 0.013 - i * 0.012, 0.086 - i * 0.046],
          [x + side * 0.126, 0.059 - i * 0.023, 0.045 - i * 0.044],
        ],
      })
    }
}

function orangeBob({ rig, profile }: CastModel) {
  const fringe = group('manga-frange-orange', rig.head)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.027
    const front = 0.154 - 0.021 * Math.abs(i - 4)
    lock(fringe, 'orange-frange-droite', {
      width: 0.023,
      color: i % 3 === 0 ? 0x59444e : profile.hair,
      path: [
        [x, 0.204, 0.042],
        [x, 0.173, front],
        [x + 0.002, 0.106, front + 0.011],
        [x + 0.003, 0.061, front + 0.013],
      ],
    })
  }
}

function yellowShape({ rig, profile }: CastModel) {
  replaceHair(rig.head)
  const middle = oval(
    rig.figure,
    'yellow-volume-veste',
    [0.283, 0.304, 0.181],
    [0, 1.103, 0.005],
    profile.jacket,
  )
  middle.rotation.x = 0.015
  oval(
    rig.figure,
    'yellow-panneau-ventral',
    [0.179, 0.256, 0.089],
    [0, 1.086, 0.126],
    profile.shirt,
    0,
  )
  for (const leg of rig.legs) {
    oval(leg, 'yellow-pantalon-ample', [0.127, 0.268, 0.122], [0, -0.196, 0.006], profile.trousers)
  }
  oval(rig.head, 'yellow-coupe-rase', [0.167, 0.043, 0.147], [0, 0.172, 0.003], profile.hair)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    oval(
      rig.head,
      'yellow-texture-cheveux',
      [0.009, 0.013, 0.008],
      [Math.sin(a) * 0.128, 0.195 + Math.cos(a) * 0.004, Math.cos(a) * 0.119],
      0x6a5842,
    )
  }
}

function bodice({ rig, profile }: CastModel, id: string) {
  const sleeveless = id === 'pink' || id === 'purple' || id === 'orange'
  const center = panel(
    rig.figure,
    id + '-panneau-central',
    [
      [-0.088, -0.229],
      [-0.083, 0.114],
      [-0.118, 0.22],
      [0.119, 0.22],
      [0.077, 0.106],
      [0.089, -0.229],
    ],
    0.011,
    profile.shirt,
    [0, 1.149, 0.122],
    0.011,
  )
  center.rotation.x = -0.025
  const belt = oval(
    rig.figure,
    id + '-ceinture',
    [0.174, 0.043, 0.132],
    [0, 0.87, 0.002],
    profile.shirt,
  )
  if (id === 'green') belt.scale.x *= 1.16
  if (sleeveless)
    for (const arm of rig.arms)
      oval(arm, id + '-epaulette-souple', [0.075, 0.111, 0.069], [0, -0.04, 0.003], profile.shirt)
}

function skirtShape(options: { hem: number; length: number; pleats: number; waist: number }) {
  const { hem, length, pleats, waist } = options
  const rings = 11,
    arcs = 64
  const points: number[] = []
  const indices: number[] = []
  for (let row = 0; row <= rings; row++) {
    const t = row / rings
    for (let i = 0; i <= arcs; i++) {
      const a = (i / arcs) * Math.PI * 2
      const r = T.MathUtils.lerp(waist, hem, t ** 0.83) + pleats * t ** 1.4 * Math.cos(10 * a)
      points.push(
        Math.cos(a) * r,
        -length * t + 0.58 * pleats * t ** 2 * Math.cos(10 * a),
        Math.sin(a) * r * 0.77,
      )
      if (i === arcs || row === rings) continue
      const v = row * (arcs + 1) + i
      indices.push(v, v + 1, v + arcs + 1, v + 1, v + arcs + 2, v + arcs + 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function skirts(cast: CastModel, id: string) {
  const { rig, profile } = cast
  const hem = id === 'pink' ? 0.342 : id === 'purple' ? 0.201 : 0.235
  const length = id === 'pink' ? 0.315 : id === 'purple' ? 0.386 : 0.347
  const pleats = id === 'pink' ? 0.03 : id === 'purple' ? 0.006 : 0.012
  const pivot = group('manga-jupe-mobile', rig.figure, [0, 0.896, 0.002])
  const skirt = mesh(
    pivot,
    id + '-jupe',
    skirtShape({ hem, length, pleats, waist: 0.152 }),
    profile.trousers,
  )
  skirt.material.side = T.DoubleSide
  if (id === 'pink') {
    const ruffle = mesh(
      pivot,
      'pink-volant-inferieur',
      skirtShape({ hem: hem + 0.014, length: 0.088, pleats: 0.031, waist: hem - 0.04 }),
      profile.shirt,
      [0, -length + 0.026, 0],
    )
    ruffle.material.side = T.DoubleSide
    for (const arm of rig.arms) {
      const cuff = oval(
        arm,
        'pink-manchette-longue',
        [0.058, 0.114, 0.057],
        [0, -0.181, 0.001],
        profile.shirt,
      )
      for (let i = 0; i < 9; i++) {
        const a = i * 2.39
        const dot = oval(
          cuff,
          'pink-motif-pois',
          [0.072, 0.048, 0.077],
          [Math.cos(a) * 0.96, -0.55 + (i % 4) * 0.32, Math.sin(a) * 0.96],
          0x975979,
        )
        dot.scale.multiplyScalar(0.94)
      }
    }
  }
  for (const leg of rig.legs) {
    const shin = leg.getObjectByName(leg.name === 'hip-left' ? 'knee-left' : 'knee-right')!
    oval(
      shin,
      id + '-botte-haute',
      [0.086, 0.224, 0.081],
      [0, -0.203, 0.005],
      id === 'purple' ? 0x584267 : 0x784c56,
    )
    oval(
      leg,
      id + '-collant',
      [0.069, 0.224, 0.073],
      [0, -0.225, 0.005],
      id === 'purple' ? 0xd5b59f : 0xe2b29f,
    )
  }
}

const headDetails: Record<string, (cast: CastModel) => void> = {
  red: redHair,
  pink: pinkFlicks,
  blue: blueBeret,
  yellow: yellowShape,
  green: greenPonytail,
  purple: purpleWaves,
  orange: orangeBob,
}
export function dressMangaCivil(cast: CastModel, id: string) {
  if (id !== 'yellow') bodice(cast, id)
  headDetails[id]?.(cast)
  if (id === 'pink' || id === 'purple' || id === 'orange') skirts(cast, id)
}
