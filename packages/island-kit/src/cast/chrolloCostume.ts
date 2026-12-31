import * as THREE from 'three'
import type { HumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { mangaBodyShape, mangaChestSurface } from '@black-whale/scene-kit/tour/mangaBody'
import type { HumanProfile } from '@black-whale/scene-kit/tour/humanProfiles'
import { kurapikaPanel, kurapikaSurfacePanel } from '@black-whale/scene-kit/tour/kurapikaGeometry'
import { chrolloHair } from './chrolloHair'

type ChrolloRig = {
  model: HumanFigure
  profile: HumanProfile
  paint: (color: number, opacity: number) => THREE.MeshBasicMaterial
}

function addOpenNeckline({ model, profile, paint }: ChrolloRig, version: number) {
  const torso = model.turns.getObjectByName('torso')
  if (!torso) return
  const { chest, neck } = mangaBodyShape(profile)
  const hem = [1.34, 1.365, 1.335][version] ?? 1.34
  const points = [
    [-0.29, 1.49],
    [0.29, 1.49],
    [0.58, 1.448],
    [0.73, 1.41],
    [0.4, hem + 0.015],
    [0, hem],
    [-0.4, hem + 0.015],
    [-0.73, 1.41],
    [-0.58, 1.448],
  ] as const
  const neckline = new THREE.Mesh(
    kurapikaSurfacePanel(THREE, {
      points: points.map(([x, y]) => [x * chest, y * neck, 0]),
      depth: (x, y) => mangaChestSurface(profile, x, y) + 0.009,
    }).translate(0, -1.12 * neck, 0),
    paint(profile.skin, 1),
  )
  neckline.name = 'greed-chrollo-open-neckline'
  torso.add(neckline)
}

function addForeheadMark(head: THREE.Object3D, ink: THREE.Material) {
  const outline = [
    [0, 0.14],
    [0.009, 0.122],
    [0.007, 0.115],
    [0.013, 0.112],
    [0.026, 0.11],
    [0.033, 0.103],
    [0.023, 0.096],
    [0.012, 0.097],
    [0.007, 0.091],
    [0.01, 0.085],
    [0, 0.061],
    [-0.01, 0.085],
    [-0.007, 0.091],
    [-0.012, 0.097],
    [-0.023, 0.096],
    [-0.033, 0.103],
    [-0.026, 0.11],
    [-0.013, 0.112],
    [-0.007, 0.115],
    [-0.009, 0.122],
  ] as const
  const mark = new THREE.Mesh(
    kurapikaPanel(
      THREE,
      outline.map(([x, y]) => [x, y, 0.175]),
    ),
    ink,
  )
  mark.name = 'signature-forehead-cross'
  head.add(mark)
}

function addEarrings(head: THREE.Object3D, { profile, paint }: ChrolloRig, version: number) {
  const metal = paint(version === 1 ? 0xa39c9a : 0x98989a, 1)
  for (const side of [-1, 1]) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), paint(profile.accent, 1))
    drop.name = 'greed-chrollo-earring'
    drop.scale.set(0.85, 1.2, 0.75)
    drop.position.set(side * 0.155, -0.1, 0.037)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.019, 0.014, 12), metal)
    cap.position.copy(drop.position).add(new THREE.Vector3(0, 0.02, 0))
    head.add(drop, cap)
  }
}

export function addChrolloCostume(rig: ChrolloRig, version: number) {
  const head = rig.model.turns.getObjectByName('manga-head:greed-chrollo')
  if (!head) return
  head.add(chrolloHair(rig.profile.hair, version))
  addOpenNeckline(rig, version)
  const ink = [0x222222, 0x66515b, 0x614253][version] ?? 0x222222
  addForeheadMark(head, rig.paint(ink, 1))
  addEarrings(head, rig, version)
}
