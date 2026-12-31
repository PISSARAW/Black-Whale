// Run from the repository root with pnpm exec tsx --tsconfig apps/greed-island/tsconfig.json apps/greed-island/scripts/export-tour-characters.ts
import { writeFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { opponent, tourCharacters, type TourCharacter } from '../src/lib/tourCharacters'
import { expeditionCastAppearance } from '../src/lib/cast/expeditionLook'
import { expeditionModels } from '../src/lib/expeditionModels'
import type { WardrobeEdition } from '../src/lib/expeditionWardrobe'
import { buildCastHuman } from '@black-whale/island-kit/cast/tourModel'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'

// GLTFExporter uses FileReader for Blob serialization when it assembles a GLB.
class BlobReader {
  result: ArrayBuffer | string | null = null
  onloadend: (() => void) | null = null

  readAsArrayBuffer(blob: Blob) {
    void blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }

  readAsDataURL(blob: Blob) {
    void blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString('base64')}`
      this.onloadend?.()
    })
  }
}
Object.defineProperty(globalThis, 'FileReader', { value: BlobReader, configurable: true })

const materials = new Map<string, THREE.MeshBasicMaterial>()
function glow(color: number, opacity: number) {
  const key = `${color}:${opacity}`
  const existing = materials.get(key)
  if (existing) return existing
  const made = new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
  materials.set(key, made)
  return made
}

function portableOutlines(root: THREE.Object3D) {
  const geometries = new Map<THREE.BufferGeometry, THREE.BufferGeometry>()
  const frontMaterials = new Map<THREE.Material, THREE.Material>()
  root.traverse((node) => {
    node.userData = {}
    if (
      !(node instanceof THREE.Mesh) ||
      Array.isArray(node.material) ||
      node.material.side !== THREE.BackSide
    )
      return

    // glTF has no back-side-only material. Invert the ink shell's winding to keep the Tour outline.
    if (!geometries.has(node.geometry)) {
      const copy = node.geometry.clone()
      const index = copy.index?.clone()
      const winding =
        index ??
        new THREE.Uint32BufferAttribute(
          Array.from({ length: copy.attributes.position.count }, (_, index) => index),
          1,
        )
      for (let face = 0; face < winding.count; face += 3) {
        const second = winding.getX(face + 1)
        winding.setX(face + 1, winding.getX(face + 2))
        winding.setX(face + 2, second)
      }
      copy.setIndex(winding)
      geometries.set(node.geometry, copy)
    }
    const original = node.material
    if (!frontMaterials.has(original)) {
      const front = original.clone()
      front.side = THREE.FrontSide
      frontMaterials.set(original, front)
    }
    node.geometry = geometries.get(node.geometry)!
    node.material = frontMaterials.get(original)!
  })
}

async function exportCharacter(character: TourCharacter, edition: WardrobeEdition) {
  const cast = expeditionCastAppearance(character.id, edition)
  const model = cast
    ? buildCastHuman(cast).figure
    : buildHumanFigure({
        THREE,
        glow,
        seen: {
          id: character.id,
          kind: 'avatar',
          spaceId: 'export',
          tierId: 'export',
          at: [0, 0],
          y: 0,
          size: 0.42,
          colour: 0xffffff,
          stage: 0,
          hidden: false,
          human: { role: 'hunter', identity: character.id, pose: 'idle', aura: 'none' },
        },
      })
  model.turns.name = character.name

  const soles = ['left', 'right'].map((side) => {
    const sole = model.turns.getObjectByName(`ground-contact-${side}`)
    if (!sole) throw new Error(`Missing Tour foot contact: ${side}`)
    return sole
  })
  const samplePoint = new THREE.Vector3()

  type Pose = 'idle' | 'walk' | 'guard' | 'attack' | 'fallen'
  function poseAt(pose: Pose, time: number) {
    model.animate(time, pose)
    const lowest = Math.min(...soles.map((sole) => sole.getWorldPosition(samplePoint).y))
    model.turns.position.y -= lowest
  }

  const nodes: THREE.Object3D[] = []
  model.turns.traverseVisible((node) => nodes.push(node))
  const restingEyes = nodes
    .filter(({ name }) => name === 'face-eye-left' || name === 'face-eye-right')
    .map((node) => ({ node, height: node.scale.y }))
  const properties = ['position', 'quaternion', 'scale'] as const
  const tuple = (node: THREE.Object3D, property: (typeof properties)[number]) =>
    node[property].toArray()
  poseAt('idle', 0)
  const rest = nodes.map((node) => properties.map((property) => tuple(node, property)))

  function sampleClip(pose: Pose, duration: number) {
    const count = Math.ceil(duration * 36)
    const times = Array.from({ length: count + 1 }, (_, index) => (index / count) * duration)
    const frames = times.map((time) => {
      const clock =
        pose === 'idle' ? 1 - Math.cos((time / duration) * Math.PI * 2) : time % duration
      poseAt(pose, clock)
      return nodes.map((node) => properties.map((property) => tuple(node, property)))
    })

    const tracks: THREE.KeyframeTrack[] = []
    for (const [index, node] of nodes.entries()) {
      for (const [slot, property] of properties.entries()) {
        const samples = frames.map((frame) => frame[index][slot])
        if (
          samples.every((sample) =>
            sample.every((element, axis) => Math.abs(element - rest[index][slot][axis]) < 1e-6),
          )
        ) {
          continue
        }
        const Track =
          property === 'quaternion' ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack
        tracks.push(new Track(`${node.uuid}.${property}`, times, samples.flat()))
      }
    }
    return new THREE.AnimationClip(pose, duration, tracks)
  }

  const animations = [
    sampleClip('idle', 4),
    sampleClip('walk', WALK_STRIDE_SECONDS),
    sampleClip('guard', 0.1),
    sampleClip('attack', 0.1),
    sampleClip('fallen', 0.1),
  ]
  poseAt('idle', 0)
  // Idle wardrobe poses can leave the expression from the last sampled fallen clip intact.
  for (const { node, height } of restingEyes) node.scale.y = height
  portableOutlines(model.turns)
  if (cast) model.turns.userData.wardrobeEdition = cast.version
  const asset = await new GLTFExporter().parseAsync(model.turns, { binary: true, animations })
  if (!(asset instanceof ArrayBuffer)) throw new Error('Expected a binary glTF asset')
  await writeFile(new URL(`../static/${character.model}`, import.meta.url), new Uint8Array(asset))
}

const characters = [...tourCharacters, opponent]
const selected = process.argv[2]
const exports = selected ? characters.filter(({ id }) => id === selected) : characters
if (!exports.length) throw new Error(`Unknown Tour character: ${selected}`)
for (const character of exports) {
  if (!selected && !expeditionCastAppearance(character.id)) continue
  await exportCharacter(character, 1)
  const { alternate } = expeditionModels(character)
  if (alternate) await exportCharacter({ ...character, model: alternate }, 2)
}
