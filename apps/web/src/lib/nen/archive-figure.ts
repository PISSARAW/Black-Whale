import type { BasicApparitionContext } from '@black-whale/scene-kit/tour/apparitionBasicView'
import type { Apparition } from '$lib/tour/apparitions'
import { styleNenCreature } from '@black-whale/scene-kit/tour/nenCreatureFigure'
import * as THREE from 'three'
import { buildTechniqueAnimation } from './NenTechniqueAnimation'
import type { NenArchiveKind } from './archive'
import { CANONICAL_MODELS } from '@black-whale/scene-kit/nen/archive-models'

// Initial camera angles are keyed by kind, independent of catalogue order and language.
export const views: Record<NenArchiveKind, [number, number]> = {
  guardian: [0.11, 0.25],
  'skill-book': [0.32, -0.2],
  'black-voice': [0.11, 0.25],
  ghostwriter: [0.11, 0.25],
  predator: [0.11, 0.32],
  'benjamin-guardian': [0.11, 0.25],
  'halkenburg-guardian': [0.11, -0.24],
  'tserriednich-guardian': [0.11, -0.56],
  'tserriednich-second': [0.11, 0.25],
  'camilla-guardian': [0.11, 0.33],
  'tubeppa-guardian': [0.11, 0.32],
  'zhang-lei-guardian': [0.11, 0.18],
  'tyson-guardian': [0.29, 0.23],
  'luzurus-guardian': [0.11, -0.24],
  'sale-sale-guardian': [0.11, 0.35],
  'momoze-guardian': [0.11, 0.21],
  'marayam-guardian': [0.11, 0.36],
  'cats-name': [0.11, -0.4],
  'stealth-dolphin': [0.11, -0.92],
  'cookie-chan': [0.11, 0.1],
  'blood-snakes': [0.11, -0.28],
  'nen-spider': [0.58, 0.4],
  blinky: [0.11, 0.32],
  'dowsing-chain': [0.11, 0.8],
  'judgment-chain': [0.22, 0.15],
  'melody-flute': [0.11, -0.3],
  'moonlight-contract': [1.04, 0.3],
  'magical-worm': [0.11, 0.2],
  'fun-fun-cloth': [0.11, 0.29],
  'pain-packer': [0.11, 0.2],
  jupiter: [0.36, 0.48],
  'indoor-fish': [0.17, -0.29],
  'secret-window': [0.11, 0.35],
  'without-you': [0.11, 0.1],
  biohazard: [0.11, 0.24],
  'lsdf-guards': [0.11, 0.3],
}
export function canonicalModel(kind: NenArchiveKind, preview = false) {
  const tourMaterials: THREE.MeshBasicMaterial[] = []
  const config = CANONICAL_MODELS[kind]
  const root = new THREE.Group()
  root.name = `canonical-${config.apparitionKind}`
  const cached = new Map<string, THREE.MeshBasicMaterial>()
  const tourGlow = (colour: number, opacity: number) => {
    const key = `${colour}|${opacity}`
    const held = cached.get(key)
    if (held) return held
    const value = new THREE.MeshBasicMaterial({
      color: colour,
      opacity,
      transparent: opacity < 1,
      side: THREE.DoubleSide,
    })
    value.userData.baseOpacity = opacity
    cached.set(key, value)
    tourMaterials.push(value)
    return value
  }
  const seen: Apparition = {
    id: `nendex-${config.apparitionKind}`,
    kind: config.apparitionKind,
    at: [0, 0],
    y: 0,
    size: config.size,
    colour: config.colour,
    stage: config.stage,
    spaceId: 'nendex-vault',
    tierId: 'archive',
    hidden: false,
  }
  const context: BasicApparitionContext = {
    THREE,
    root,
    glow: tourGlow,
    skin: tourGlow(config.colour, 1),
  }
  config.build(seen, context)
  if (config.creature) {
    styleNenCreature(THREE, root, {
      kind: config.apparitionKind,
      size: config.size,
      shadow: false,
    })
  }
  if (kind === 'skill-book') {
    root.children
      .filter((child): child is THREE.Group => child instanceof THREE.Group)
      .forEach((leaf, index) => {
        leaf.name = index === 0 ? 'book-leaf-left' : 'book-leaf-right'
        leaf.userData.restZ = leaf.rotation.z
      })
  }
  root.traverse((part) => {
    const model = part as THREE.Mesh
    if (!model.isMesh) return
    model.castShadow = true
    model.receiveShadow = true
  })
  if (config.rotation) root.rotation.set(...config.rotation)

  // The archive mixes hand-held props, wide royal beasts and tall humanoid
  // constructs. Frame the actual geometry instead of relying on the room
  // offsets used by the tour, so every specimen stays visible at any aspect.
  const bounds = new THREE.Box3().setFromObject(root)
  if (!bounds.isEmpty()) {
    const centre = bounds.getCenter(new THREE.Vector3())
    const dimensions = bounds.getSize(new THREE.Vector3())
    const largest = Math.max(dimensions.x, dimensions.y, dimensions.z, 0.001)
    const fittedScale = (3.4 / largest) * config.scale
    root.scale.setScalar(fittedScale)
    root.position.set(
      -centre.x * fittedScale,
      -centre.y * fittedScale + 0.08,
      -centre.z * fittedScale,
    )
  }
  const presentation = new THREE.Group()
  presentation.name = `nendex-${config.apparitionKind}`
  presentation.add(root)

  // Centre only the subject. The transient technique geometry must never affect framing.
  // Refresh bone bind matrices after fitting the Tour model. Without You has
  // a skinned costume whose bounds would otherwise still use the old scale.
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(root, true)
  const dimensions = box.getSize(new THREE.Vector3())
  const centre = box.getCenter(new THREE.Vector3())
  const extent = Math.max(dimensions.x, dimensions.y, dimensions.z, 0.001)
  const techniqueRig = preview ? null : buildTechniqueAnimation(kind, config.colour)
  if (techniqueRig) presentation.add(techniqueRig)
  presentation.position.copy(centre).negate()
  const pivot = new THREE.Group()
  pivot.add(presentation)
  return { kind, pivot, specimen: presentation, techniqueRig, tourMaterials, dimensions, extent }
}
export type ArchiveModel = ReturnType<typeof canonicalModel>

export function disposeModel(model: ArchiveModel) {
  const materials = new Set<THREE.Material>()
  const geometries = new Set<THREE.BufferGeometry>()
  model.pivot.traverse((part) => {
    if (part instanceof THREE.Mesh || part instanceof THREE.Points) {
      geometries.add(part.geometry)
      for (const material of Array.isArray(part.material) ? part.material : [part.material])
        materials.add(material)
    }
  })
  geometries.forEach((geometry) => geometry.dispose())
  materials.forEach((material) => material.dispose())
  model.pivot.removeFromParent()
}
