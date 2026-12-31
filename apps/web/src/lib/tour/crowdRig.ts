import type * as Three from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile, type HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { setHumanExtremityLod } from './humanExtremityLod'
import { disposeExpressionEffects } from '@black-whale/scene-kit/tour/expressions/faceEffects'

type Engine = typeof Three
type Part = Three.Mesh<Three.BufferGeometry, Three.MeshBasicMaterial>
const coats = [0xa76852, 0x557886, 0xc19664, 0x4c6056, 0x735871, 0x707785, 0x956c49, 0x394263]
const accessories: HumanProfile['signatures'][] = [
  [],
  ['glasses-round'],
  [],
  ['earrings'],
  ['goatee'],
  [],
  ['moustache'],
  ['glasses-rectangular'],
]
const styles: HumanProfile['hairStyle'][] = [
  'swept',
  'short',
  'long',
  'ponytail',
  'shaved',
  'bob',
  'spiked',
  'military',
]

function civilian(index: number) {
  const identity = 'passenger-' + index
  const seen: HumanLook = {
    id: identity,
    kind: 'avatar',
    spaceId: '',
    tierId: '',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: coats[index],
    stage: 0,
    hidden: false,
    human: { identity, role: 'witness', pose: 'walk', aura: 'none' },
  }
  const profile: HumanProfile = {
    ...humanProfile(seen),
    jacket: coats[index],
    signatures: accessories[index],
    shirt: [0xe2d6c6, 0xc3cfda, 0x684538, 0xb7c9bd][index % 4],
    trousers: [0x302937, 0x1d2b37, 0x3c3530, 0x2d3733][index % 4],
    hairStyle: styles[index],
    hair: [0x201c1a, 0x543629, 0x302529, 0x86705a][index % 4],
    expression: index % 3 === 0 ? 'tired' : 'neutral',
    face: index % 3 === 0 ? 'square' : index % 3 === 1 ? 'round' : 'narrow',
    build: index % 3 === 0 ? 'broad' : index % 3 === 1 ? 'slim' : 'average',
    clothing: index % 3 === 1 ? 'suit' : 'civilian',
  }
  return { seen, profile }
}

export function crowdVariant(seed: number) {
  return ((seed >>> 8) ^ seed) & 7
}

function visibleParts(group: Three.Group) {
  const parts: Part[] = []
  group.traverseVisible((node) => {
    const mesh = node as Part
    if (
      mesh.isMesh &&
      !Array.isArray(mesh.material) &&
      mesh.material.visible &&
      mesh.material.opacity > 0.5
    )
      parts.push(mesh)
  })
  return parts
}

// Rigid skinning preserves the Tour joints while submitting the entire passenger in one draw.
function packedGeometry(THREE: Engine, parts: Part[]) {
  const size = parts.reduce((sum, p) => sum + p.geometry.getAttribute('position').count, 0)
  const positions = new Float32Array(size * 3),
    colours = new Float32Array(size * 3)
  const joints = new Uint16Array(size * 4),
    weights = new Float32Array(size * 4)
  const indices: number[] = []
  let offset = 0
  parts.forEach(({ geometry, material }, joint) => {
    const pos = geometry.getAttribute('position')
    const tint = material.vertexColors ? geometry.getAttribute('color') : null
    for (let i = 0; i < pos.count; i++) {
      const vertex = offset + i
      positions[vertex * 3] = pos.getX(i)
      positions[vertex * 3 + 1] = pos.getY(i)
      positions[vertex * 3 + 2] = pos.getZ(i)
      colours[vertex * 3] = material.color.r * (tint?.getX(i) ?? 1)
      colours[vertex * 3 + 1] = material.color.g * (tint?.getY(i) ?? 1)
      colours[vertex * 3 + 2] = material.color.b * (tint?.getZ(i) ?? 1)
      joints[vertex * 4] = joint
      weights[vertex * 4] = 1
    }
    appendTriangles(indices, { geometry, material }, offset)
    offset += pos.count
  })
  const result = new THREE.BufferGeometry()
  result.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  result.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  result.setAttribute('skinIndex', new THREE.BufferAttribute(joints, 4))
  result.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4))
  result.setIndex(indices)
  return result
}
function appendTriangles(
  indices: number[],
  part: Pick<Part, 'material' | 'geometry'>,
  offset: number,
) {
  const { geometry, material } = part
  const at = (i: number) => offset + (geometry.index?.getX(i) ?? i)
  const count = geometry.index?.count ?? geometry.getAttribute('position').count
  for (let i = 0; i < count; i += 3) {
    if (material.side !== 1) indices.push(at(i), at(i + 1), at(i + 2))
    if (material.side !== 0) indices.push(at(i), at(i + 2), at(i + 1))
  }
}

export function passengerRig(THREE: Engine, index: number) {
  const materials = new Set<Three.Material>()
  const model = buildHumanFigure({
    THREE,
    ...civilian(index),
    glow: (color, opacity) => {
      const mat = new THREE.MeshBasicMaterial({ color, opacity })
      materials.add(mat)
      return mat
    },
  })
  setHumanExtremityLod(model.root, 8)
  model.lod.far.visible = true
  model.root.updateMatrixWorld(true)
  const pack = (group: Three.Group) => {
    const parts = visibleParts(group)
    return { parts, geometry: packedGeometry(THREE, parts) }
  }
  const near = pack(model.lod.near),
    far = pack(model.lod.far)
  const dispose = () => {
    disposeExpressionEffects(model.root)
    const owned = new Set<Three.BufferGeometry>()
    model.root.traverse((node) => {
      const mesh = node as Part
      if (!mesh.isMesh) return
      if (!mesh.geometry.userData.sharedHuman) owned.add(mesh.geometry)
      for (const mat of [mesh.material].flat()) materials.add(mat)
    })
    for (const g of owned) g.dispose()
    for (const mat of materials) mat.dispose()
    near.geometry.dispose()
    far.geometry.dispose()
  }
  return { near, far, model, dispose }
}
export type PassengerRig = ReturnType<typeof passengerRig>
