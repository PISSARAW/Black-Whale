import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Bone, BufferGeometry, Material, Mesh, Object3D, SkinnedMesh } from 'three'
import type { HumanFigureBuild } from './humanFigure'
import type { HumanProfile } from './humanProfiles'
import type { HumanSide } from './humanExtremityAnchors'
import { handFamilyScale, humanExtremityFamily } from './humanExtremityFamily'

type Three = HumanFigureBuild['THREE']
export type HumanHandPose = 'relaxed' | 'guard' | 'fist' | 'book' | 'pistol' | 'point' | 'thumbs-up'

interface FingerBones {
  proximal: Bone
  middle: Bone
  distal: Bone
}

export interface HumanHandRig {
  side: HumanSide
  mesh: SkinnedMesh
  palm: Bone
  fingers: readonly FingerBones[]
  thumb: FingerBones
  pose: (pose: HumanHandPose, amount?: number) => void
  setDetailed: (detailed: boolean) => void
}

const RIGS = new WeakMap<Object3D, HumanHandRig>()
const GEOMETRIES = new WeakMap<object, Map<HumanSide, BufferGeometry>>()
const HIDDEN_MATERIALS = new WeakMap<Material, Material>()
const FINGER_X = [-0.0285, -0.0095, 0.0095, 0.0285] as const
const FINGER_LENGTHS = [0.044, 0.054, 0.05, 0.039] as const

// Lukso orders the fingers by local X, so the index sits at opposite ends on each hand.
const LUKSO_LENGTHS = {
  left: [1.35, 1.15, 1.16, 1.12],
  right: [1, 1.08, 1.24, 1.52],
} as const

/** Shared by the full cast, background actors and film close-ups. */
export function addHumanHandRigs(options: {
  THREE: Three
  root: Object3D
  profile: HumanProfile
}): readonly HumanHandRig[] {
  return (['left', 'right'] as const).map((side) => addHumanHandRig({ ...options, side }))
}

export function humanHandRig(hand: Object3D): HumanHandRig | undefined {
  return RIGS.get(hand)
}

/** Keep the authored rig and pose; use blended skin across the finger joints in close-ups. */
export function smoothHumanHand(THREE: Three, hand: Object3D) {
  const rig = humanHandRig(hand)
  if (rig) rig.mesh.geometry = luksoHandGeometry(THREE, rig.side)
}

function luksoHandGeometry(THREE: Three, side: HumanSide): BufferGeometry {
  let cache = GEOMETRIES.get(THREE)
  if (!cache) {
    cache = new Map()
    GEOMETRIES.set(THREE, cache)
  }
  let geometry = cache.get(side)
  if (!geometry) {
    const palm = skinnedPart(
      THREE,
      new THREE.SphereGeometry(1, 24, 16)
        .toNonIndexed()
        .scale(0.043, 0.051, 0.024)
        .translate(0, 0.014, 0),
      0,
    )
    const digits = FINGER_X.map((x, index) => {
      const length = FINGER_LENGTHS[index]
      return continuousDigit(THREE, {
        at: [x, -0.024, 0],
        length,
        radius: 0.0093 - index * 0.00032,
        angle: 0,
        bone: index * 3 + 1,
        joints: [length * 0.42, length * 0.75],
      })
    })
    const direction = side === 'left' ? -1 : 1
    const thumb = continuousDigit(THREE, {
      at: [direction * 0.035, 0.003, 0.004],
      length: 0.054,
      radius: 0.0105,
      angle: direction * -0.72,
      bone: 13,
      joints: [0.022, 0.04],
    })
    const parts = [palm, ...digits, thumb]
    geometry = mergeGeometries(parts, false) ?? undefined
    parts.forEach((part) => part.dispose())
    if (!geometry) throw new Error('Film hand geometry could not be merged')
    geometry.userData = { sharedHuman: true, skinnedHand: true, side }
    cache.set(side, geometry)
  }
  return geometry
}

function continuousDigit(
  THREE: Three,
  shape: {
    at: readonly [number, number, number]
    length: number
    radius: number
    angle: number
    bone: number
    joints: readonly [number, number]
  },
) {
  const { radius, length, at, angle, bone, joints } = shape
  const shoulder = new THREE.Vector2(radius * 0.98, 0.01)
  const rings = [new THREE.Vector2(0, 0.016), shoulder]
  for (let i = 0; i < 21; i++) {
    const progress = i / 20
    const roundTip = Math.sqrt(Math.max(0, 1 - (Math.max(0, progress - 0.84) / 0.16) ** 2))
    rings.push(new THREE.Vector2(radius * (1 - 0.24 * progress) * roundTip, -length * progress))
  }
  rings.reverse()
  const geometry = new THREE.LatheGeometry(rings, 12).toNonIndexed()
  const position = geometry.getAttribute('position')
  const indices = new Uint16Array(position.count * 4)
  const weights = new Float32Array(position.count * 4)
  for (let i = 0; i < position.count; i++) {
    const y = -position.getY(i)
    const start = THREE.MathUtils.smoothstep(y, -0.008, 0.012)
    const middle = THREE.MathUtils.smoothstep(y, joints[0] - 0.007, joints[0] + 0.007)
    const distal = THREE.MathUtils.smoothstep(y, joints[1] - 0.006, joints[1] + 0.006)
    indices.set([0, bone, bone + 1, bone + 2], 4 * i)
    weights.set(
      [1 - start, start * (1 - middle), start * middle * (1 - distal), start * distal],
      4 * i,
    )
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  return geometry.rotateZ(angle).translate(...at)
}

export function addHumanHandRig(options: {
  THREE: Three
  root: Object3D
  profile: HumanProfile
  side: HumanSide
}): HumanHandRig {
  const { THREE, root, side } = options
  const hand = requiredMesh(root, `hand-${side}`)
  const held = RIGS.get(hand)
  if (held) return held
  const material = visibleMaterial(hand)
  hand.material = hiddenMaterial(material)
  const oldThumb = hand.getObjectByName(`thumb-${side}`) ?? hand.children.find(isMesh)
  if (oldThumb) oldThumb.visible = false

  const bones = handBones(THREE, side)
  hand.add(bones.palm)
  const mesh = new THREE.SkinnedMesh(luksoHandGeometry(THREE, side), material)
  mesh.name = `hand-skin-${side}`
  mesh.frustumCulled = false
  mesh.scale.set(...handFamilyScale(humanExtremityFamily(options.profile)))
  hand.add(mesh)
  hand.updateMatrixWorld(true)
  const skeleton = new THREE.Skeleton(bones.all)
  mesh.bind(skeleton)
  // Apply after binding so the inverse bind matrices do not cancel the finger lengths.
  bones.fingers.forEach((finger, index) => {
    finger.proximal.scale.y = LUKSO_LENGTHS[side][index]
  })

  const rig: HumanHandRig = {
    side,
    mesh,
    palm: bones.palm,
    fingers: bones.fingers,
    thumb: bones.thumb,
    pose: (pose, amount = 1) => poseHand(bones, pose, amount),
    setDetailed: (detailed) => {
      hand.material = detailed ? hiddenMaterial(material) : material
      mesh.visible = detailed
      if (oldThumb) oldThumb.visible = !detailed
    },
  }
  rig.pose('relaxed')
  mesh.userData.humanHandRig = 'lukso-v1'
  mesh.userData.extremityFamily = humanExtremityFamily(options.profile)
  mesh.userData.likeness = options.profile.likeness
  RIGS.set(hand, rig)
  return rig
}

function handBones(THREE: Three, side: HumanSide) {
  const palm = namedBone(THREE, `hand-palm-bone-${side}`)
  const fingers = FINGER_X.map((x, index) => {
    const length = FINGER_LENGTHS[index]
    return fingerBones(THREE, {
      name: `hand-${side}-finger-${index}`,
      parent: palm,
      at: [x, -0.024, 0],
      lengths: [length * 0.42, length * 0.33],
    })
  })
  const direction = side === 'left' ? -1 : 1
  const thumb = fingerBones(THREE, {
    name: `hand-${side}-thumb`,
    parent: palm,
    at: [direction * 0.035, 0.003, 0.004],
    lengths: [0.022, 0.018],
  })
  thumb.proximal.rotation.z = direction * -0.72
  thumb.proximal.rotation.y = direction * 0.28
  return {
    palm,
    fingers,
    thumb,
    indexFinger: side === 'left' ? 0 : 3,
    all: [palm, ...fingers.flatMap(parts), ...parts(thumb)],
  }
}

function fingerBones(
  THREE: Three,
  options: {
    name: string
    parent: Bone
    at: readonly [number, number, number]
    lengths: readonly [number, number]
  },
): FingerBones {
  const proximal = namedBone(THREE, `${options.name}-proximal`)
  const middle = namedBone(THREE, `${options.name}-middle`)
  const distal = namedBone(THREE, `${options.name}-distal`)
  proximal.position.set(...options.at)
  middle.position.y = -options.lengths[0]
  distal.position.y = -options.lengths[1]
  options.parent.add(proximal)
  proximal.add(middle)
  middle.add(distal)
  return { proximal, middle, distal }
}

function skinnedPart(THREE: Three, geometry: BufferGeometry, bone: number): BufferGeometry {
  const count = geometry.getAttribute('position').count
  const indices = new Uint16Array(count * 4)
  const weights = new Float32Array(count * 4)
  for (let index = 0; index < count; index += 1) {
    indices[index * 4] = bone
    weights[index * 4] = 1
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  return geometry
}

function poseHand(bones: ReturnType<typeof handBones>, pose: HumanHandPose, amount: number): void {
  const target = POSES[pose]
  bones.fingers.forEach((finger, index) => {
    const turns =
      pose === 'point' && index === bones.indexFinger ? POSES.relaxed.fingers : target.fingers
    rotateFinger(finger, { turns, rest: POSES.relaxed.fingers, amount })
  })
  rotateFinger(bones.thumb, { turns: target.thumb, rest: POSES.relaxed.thumb, amount })
}

const POSES: Record<
  HumanHandPose,
  { fingers: readonly [number, number, number]; thumb: readonly [number, number, number] }
> = {
  relaxed: { fingers: [-0.08, -0.12, -0.08], thumb: [-0.12, -0.1, -0.06] },
  guard: { fingers: [-0.24, -0.34, -0.25], thumb: [-0.3, -0.24, -0.16] },
  fist: { fingers: [-1.02, -1.18, -0.92], thumb: [-0.72, -0.62, -0.42] },
  book: { fingers: [-0.34, -0.48, -0.32], thumb: [-0.46, -0.32, -0.22] },
  pistol: { fingers: [-0.72, -0.86, -0.64], thumb: [-0.36, -0.28, -0.16] },
  'thumbs-up': { fingers: [-1.02, -1.18, -0.92], thumb: [0.06, -0.04, -0.05] },
  point: { fingers: [-0.92, -1.05, -0.78], thumb: [-0.5, -0.4, -0.26] },
}

function rotateFinger(
  finger: FingerBones,
  options: {
    turns: readonly [number, number, number]
    rest: readonly [number, number, number]
    amount: number
  },
): void {
  const { turns, rest, amount } = options
  finger.proximal.rotation.x = blend(rest[0], turns[0], amount)
  finger.middle.rotation.x = blend(rest[1], turns[1], amount)
  finger.distal.rotation.x = blend(rest[2], turns[2], amount)
}

function blend(from: number, to: number, amount: number): number {
  return from + (to - from) * Math.min(1, Math.max(0, amount))
}

function namedBone(THREE: Three, name: string): Bone {
  const bone = new THREE.Bone()
  bone.name = name
  return bone
}

function parts(finger: FingerBones): Bone[] {
  return [finger.proximal, finger.middle, finger.distal]
}

function visibleMaterial(hand: Mesh): Material {
  if (Array.isArray(hand.material)) throw new Error('Human hand requires one skin material')
  return hand.material
}

function hiddenMaterial(source: Material): Material {
  const held = HIDDEN_MATERIALS.get(source)
  if (held) return held
  const made = source.clone()
  made.visible = false
  // glTF retains alpha, but not Material.visible. Keep the LOD palm invisible on import.
  made.transparent = true
  made.opacity = 0
  made.depthWrite = false
  HIDDEN_MATERIALS.set(source, made)
  return made
}

function requiredMesh(root: Object3D, name: string): Mesh {
  const part = root.getObjectByName(name) as Mesh | undefined
  if (!part?.isMesh) throw new Error(`Missing human hand mesh: ${name}`)
  return part
}

function isMesh(node: Object3D): node is Mesh {
  return (node as Mesh).isMesh === true
}
