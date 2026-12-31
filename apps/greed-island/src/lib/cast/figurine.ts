import * as THREE from 'three'
import type { CastCharacter } from '@black-whale/island-kit/cast/types'

type Materials = {
  outfit: THREE.MeshStandardMaterial
  accent: THREE.MeshStandardMaterial
  hair: THREE.MeshStandardMaterial
  skin: THREE.MeshStandardMaterial
}
type Vec = [number, number, number]

const proportions = {
  small: [0.83, 0.83],
  lean: [0.83, 1.1],
  average: [1, 1],
  broad: [1.32, 1.11],
  creature: [1, 1],
} as const

const creatureStance = {
  quadruped: [-0.38, 0.3],
  upright: [0],
} as const

function seed(text: string) {
  return Array.from(text).reduce(
    (sum, letter) => (Math.imul(sum, 31) + letter.charCodeAt(0)) >>> 0,
    0,
  )
}

function palette(character: CastCharacter, index: number): Materials {
  const hint = 0.1 + (index % 270) / 360
  const chosen = character.palette ?? [
    new THREE.Color().setHSL(hint, 0.33, 0.33),
    new THREE.Color().setHSL((hint + 0.12) % 1, 0.57, 0.54),
    new THREE.Color().setHSL(hint, 0.18, 0.22),
  ]
  const tone = ['#d4a980', '#a9795b', '#e1be99', '#946a55'][(index >>> 9) % 4]
  const [outfit, accent, hair, skin] = [...chosen, tone].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.74, flatShading: true }),
  )
  return { outfit, accent, hair, skin }
}

function volume(geometry: THREE.BufferGeometry, material: THREE.Material, position: Vec) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  return mesh
}

function oval(options: { size: Vec; position: Vec; material: THREE.Material }) {
  const { size, position, material } = options
  const mesh = volume(new THREE.IcosahedronGeometry(1, 1), material, position)
  mesh.scale.set(...size)
  return mesh
}

function column(options: {
  radii: [number, number]
  height: number
  position: Vec
  material: THREE.Material
}) {
  const { radii, height, position, material } = options
  return volume(new THREE.CylinderGeometry(...radii, height, 7), material, position)
}

function humanHead(materials: Materials, index: number, appearance: string) {
  const { skin, hair, accent } = materials
  const head = new THREE.Group()
  const cap = /chapeau|béret|casque|coiffe/i.test(appearance)
  const isLong = /cheveux longs|cheveux noirs longs|longs cheveux/i.test(appearance)
  head.add(
    oval({ size: [0.166, 0.208, 0.15], position: [0, 0, 0], material: skin }),
    oval({
      size: [0.175, cap ? 0.095 : 0.127, 0.151],
      position: [0, 0.12, -0.02],
      material: cap ? accent : hair,
    }),
  )
  if (isLong) {
    head.add(oval({ size: [0.164, 0.245, 0.12], position: [0, -0.083, -0.071], material: hair }))
  }
  for (const side of [-1, 1]) {
    const eye = volume(new THREE.BoxGeometry(0.035, 0.021, 0.012), hair, [
      side * 0.065,
      0.017,
      0.137,
    ])
    eye.rotation.z = side * ((index % 3) - 1) * 0.08
    head.add(eye)
  }
  if (/lunettes|visière/i.test(appearance)) {
    head.add(volume(new THREE.BoxGeometry(0.255, 0.05, 0.03), accent, [0, 0.027, 0.148]))
  }
  head.position.y = 1.53
  return head
}

function humanBody(character: CastCharacter, materials: Materials, index: number) {
  const { outfit, accent, hair, skin } = materials
  const group = new THREE.Group()
  const [width, height] = proportions[character.silhouette ?? 'average']
  group.add(
    column({ radii: [0.26, 0.19], height: 0.57, position: [0, 1.02, 0], material: outfit }),
    column({ radii: [0.204, 0.216], height: 0.078, position: [0, 0.78, 0], material: accent }),
    humanHead(materials, index, character.appearance),
  )
  for (const side of [-1, 1]) {
    const arm = column({
      radii: [0.087, 0.067],
      height: 0.5,
      position: [side * 0.288, 0.97, 0.02],
      material: outfit,
    })
    arm.rotation.z = side * (0.13 + (index % 6) * 0.037)
    arm.rotation.x = side * (index % 4) * 0.08
    group.add(
      arm,
      oval({ size: [0.068, 0.085, 0.066], position: [side * 0.34, 0.71, 0.055], material: skin }),
      column({
        radii: [0.095, 0.077],
        height: 0.64,
        position: [side * 0.113, 0.405, 0],
        material: hair,
      }),
      oval({ size: [0.102, 0.082, 0.158], position: [side * 0.113, 0.09, 0.066], material: hair }),
    )
  }
  group.scale.set(width, height, 1)
  group.rotation.y = Math.PI * 0.17
  return group
}

function creatureDepths({ worm, quad }: { worm: boolean; quad: boolean }) {
  if (worm) return []
  return creatureStance[quad ? 'quadruped' : 'upright']
}

function creatureBody(character: CastCharacter, materials: Materials, index: number) {
  const { outfit, accent, hair, skin } = materials
  const root = new THREE.Group()
  const flying = /hibou|ange|lucane|kiriko/i.test(character.name)
  const worm = /ver anonyme|visqueux/i.test(character.name)
  const quad = /cheval|loups|lézard|rat/i.test(character.name)
  const elongated = quad || worm
  const height = elongated ? 0.69 : 1.0
  const depths = creatureDepths({ worm, quad })
  const eyeZ = elongated ? 0.752 : 0.397
  root.add(
    oval({
      size: [0.33, height * 0.51, elongated ? 0.64 : 0.33],
      position: [0, height, 0],
      material: outfit,
    }),
    oval({
      size: [0.21, 0.24, 0.22],
      position: [0, height + 0.25, elongated ? 0.56 : 0.2],
      material: skin,
    }),
  )
  for (const side of [-1, 1]) {
    root.add(
      oval({
        size: [0.041, 0.059, 0.026],
        position: [side * 0.095, height + 0.283, eyeZ],
        material: hair,
      }),
    )
    if (flying) {
      const wing = oval({
        size: [0.49, 0.19, 0.11],
        position: [side * 0.46, height, -0.14],
        material: accent,
      })
      wing.rotation.z = side * (0.25 + (index % 4) * 0.07)
      root.add(wing)
    }
    for (const z of depths) {
      root.add(
        column({
          radii: [0.08, 0.064],
          height: 0.51,
          position: [side * 0.2, 0.28, z],
          material: outfit,
        }),
      )
    }
  }
  root.rotation.y = -0.35
  return root
}

export function buildCastFigurine(character: CastCharacter) {
  const index = seed(character.id)
  const materials = palette(character, index)
  const group = new THREE.Group()
  const stand = new THREE.MeshStandardMaterial({ color: '#334947', roughness: 0.8 })
  const edge = new THREE.MeshStandardMaterial({ color: '#8f7654', metalness: 0.3, roughness: 0.56 })
  const isCreature = character.silhouette === 'creature'
  group.add(
    column({ radii: [0.68, 0.81], height: 0.1, position: [0, -0.05, 0], material: stand }),
    column({ radii: [0.76, 0.77], height: 0.018, position: [0, -0.09, 0], material: edge }),
    isCreature ? creatureBody(character, materials, index) : humanBody(character, materials, index),
  )
  return group
}
