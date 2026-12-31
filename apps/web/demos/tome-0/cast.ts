import { dressElder } from './children'
import { tourHands } from './hands'
import { dressChild } from './children'
import { supporting } from './supporting'
import * as T from 'three'
import {
  buildSupporting,
  type SupportingDesign,
} from '../../src/lib/scenery/meteor-city/cast/castModel'
import { namedSupporting } from '../sarasa/meteor-city/cast/namedSupporting'
import { ensembleSupporting } from '../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { settleOn } from '../succession-opening/onirique/contact'

const traveller = namedSupporting.find((d) => d.id === 'sheila')!
const elder = ensembleSupporting.find((d) => d.id === 'council-senior')!
const designs: SupportingDesign[] = [
  {
    id: 'kurapika',
    label: 'Kurapika · enfance',
    profile: {
      frame: 'child',
      height: 0.79,
      shoulders: 0.94,
      likeness: 'lukso-child',
      face: 'narrow',
      faceFeatures: {
        eyes: 'round',
        cheek: 0.166,
        jaw: 0.105,
        chin: 0.187,
        brow: 1.35,
        nose: 0.72,
        mouth: 0.065,
      },
      skin: 0xf2c8a4,
      expression: 'neutral',
      clothing: 'civilian',
      jacket: 0x243772,
      shirt: 0xfff9ed,
      trousers: 0xeeeae1,
      accent: 0xf2ca61,
      signatures: [],
    },
    decorate: dressChild,
  },
  {
    id: 'pairo',
    label: 'Pairo',
    profile: {
      likeness: 'lukso-pairo',
      frame: 'child',
      height: 0.74,
      build: 'slim',
      shoulders: 0.93,
      face: 'round',
      faceFeatures: {
        eyes: 'round',
        cheek: 0.174,
        jaw: 0.117,
        chin: 0.18,
        brow: 1.1,
        nose: 0.7,
        mouth: 0.081,
      },
      expression: 'neutral',
      hairStyle: 'bowl',
      hair: 0x231e21,
      skin: 0xf2c5a3,
      clothing: 'civilian',
      jacket: 0x7c1636,
      shirt: 0xfff9ee,
      trousers: 0xe9e8e2,
      accent: 0xedc463,
      signatures: [],
    },
    decorate: dressChild,
  },
  {
    ...traveller,
    profile: {
      ...traveller.profile,
      likeness: 'lukso-traveller',
      frame: 'adult',
      height: 0.97,
      face: 'narrow',
    },
  },
  {
    ...elder,
    decorate: dressElder,
    id: 'lukso-elder',
    label: 'Doyen',
    profile: {
      ...elder.profile,
      likeness: 'lukso-elder',
      clothing: 'civilian',
      jacket: 0x38753b,
      shirt: 0x91c88b,
      accent: 0xefc246,
    },
  },
  ...supporting,
]
export function actor(
  ...[parent, index, x, z, yaw = 0, floor = 0]: [
    parent: T.Object3D,
    index: number,
    x: number,
    z: number,
    yaw?: number,
    floor?: number,
  ]
) {
  const design = designs[index]
  const { model, rig, profile } = buildSupporting(design)
  const root = model.root
  // In Lukso the novel belongs to the scene and changes hands.
  if (design.id === 'sheila') root.getObjectByName('sheera-dino-hunter-book')?.removeFromParent()
  root.name = design.label
  root.userData = { ...root.userData, role: design.id, rig: 'Tour' }
  parent.add(root)
  root.position.set(x, 0, z)
  model.animate(0, 'idle')
  tourHands(root, profile)
  rig.arms.forEach((arm, j) => {
    arm.rotation.z = (j ? 1 : -1) * (index === 3 || index >= 6 ? 0.18 : 0.125)
    arm.rotation.x = 0.06
    model.joints.elbows[j].rotation.x = -0.19
  })
  if (index === 3) {
    const beard = rig.head.getObjectByName('signature-beard')
    if (beard instanceof T.Mesh) beard.material = new T.MeshLambertMaterial({ color: 0xc9bdab })
  }
  root.rotation.y = yaw
  rig.head.rotation.y = index === 1 ? 0.12 : -0.06
  root.traverse((m) => {
    if (m instanceof T.Mesh) m.castShadow = true
  })
  settleOn(root, model.joints.feet, floor + 0.006)
  return root
}
