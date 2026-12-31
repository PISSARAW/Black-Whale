import * as T from 'three'
import { mangaBodyShape } from '@black-whale/scene-kit/tour/mangaBody'
import type { CostumeRig } from './editionCostumes'

type SurfacePoint = (angle: number, along: number) => [number, number, number]

/** A sector of fabric. Points at identical angles line up across the patterned overskirt. */
export function dressSurface(point: SurfacePoint, segments: number, bands: number) {
  const vertices: number[] = []
  const faces: number[] = []
  for (let band = 0; band <= bands; band += 1) {
    for (let segment = 0; segment <= segments; segment += 1) {
      vertices.push(...point((segment / segments) * Math.PI * 2, band / bands))
    }
  }
  for (let band = 0; band < bands; band += 1) {
    for (let segment = 0; segment < segments; segment += 1) {
      const first = band * (segments + 1) + segment
      const next = first + segments + 1
      faces.push(first, first + 1, next, first + 1, next + 1, next)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

function cloth(shape: T.BufferGeometry, rig: CostumeRig, colour: number) {
  const material = rig.paint(colour, 1).clone()
  material.side = T.DoubleSide
  return new T.Mesh(shape, material)
}

function skirtPoint(angle: number, along: number, neck: number): [number, number, number] {
  const dome = Math.sin(along * Math.PI * 0.49) ** 0.82
  const fold = Math.cos(angle * 16) * 0.025 * along ** 3
  const radius = 0.133 + 0.61 * dome + fold
  return [Math.sin(angle) * radius, (1.052 - along * 0.72) * neck, Math.cos(angle) * radius * 0.88]
}

function pointedEdge(angle: number, count: number) {
  const phase = ((angle / (2 * Math.PI)) * count) % 1
  return 1 - Math.abs(phase * 2 - 1)
}

export function addBiscuitSkirt(
  rig: CostumeRig,
  { pink, red, under }: { pink: number; red: number; under: number },
) {
  const { neck } = mangaBodyShape(rig.profile)
  const petticoat = dressSurface(
    (angle, along) => {
      const [x, y, z] = skirtPoint(angle, along, neck)
      const pleat = (1 - Math.abs(Math.sin(angle * 8))) * along ** 6
      return [x * (0.984 + pleat * 0.034), y - pleat * 0.016, z * (0.984 + pleat * 0.034)]
    },
    144,
    20,
  )
  const overskirt = dressSurface(
    (angle, along) => {
      const star = 0.095 + 0.56 * pointedEdge(angle, 10) ** 1.65
      const redHem = 0.79 + 0.16 * pointedEdge(angle, 12)
      const [x, y, z] = skirtPoint(angle, T.MathUtils.lerp(star, redHem, along), neck)
      return [x * 1.027, y + 0.006, z * 1.027]
    },
    144,
    20,
  )
  const lining = cloth(petticoat, rig, under)
  const over = cloth(overskirt, rig, red)
  const edition = pink === under ? 'ova' : '2011'
  lining.name = `biscuit-${edition}-pleated-petticoat`
  over.name = `biscuit-${edition}-pointed-overskirt`
  rig.model.turns.add(lining, over)
  if (pink !== under) addWaistPetals(rig, pink)
}

function addWaistPetals(rig: CostumeRig, pink: number) {
  const { neck } = mangaBodyShape(rig.profile)
  const petals = dressSurface(
    (angle, along) => {
      const tip = 0.17 + 0.29 * pointedEdge(angle, 10) ** 1.35
      const [x, y, z] = skirtPoint(angle, T.MathUtils.lerp(0.055, tip, along), neck)
      return [x * 1.045, y + 0.012, z * 1.045]
    },
    160,
    12,
  )
  const overlay = cloth(petals, rig, pink)
  overlay.name = 'biscuit-2011-waist-petals'
  rig.model.turns.add(overlay)
}
