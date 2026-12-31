import * as THREE from 'three'
import { mangaBodyShape, mangaChestSurface } from '@black-whale/scene-kit/tour/mangaBody'
import { exposeArms, type CostumeRig } from './editionCostumes'

type Coordinate = readonly [x: number, y: number]

function sew(rig: CostumeRig, points: readonly Coordinate[], radius: number) {
  const { model, paint, profile } = rig
  const path = new THREE.CatmullRomCurve3(
    points.map(([x, y]) => new THREE.Vector3(x, y, mangaChestSurface(profile, x, y) + 0.008)),
  )
  const piping = new THREE.Mesh(
    new THREE.TubeGeometry(path, 18, radius, 6, false),
    paint(profile.accent, 1),
  )
  model.turns.add(piping)
}

function collar({ model, paint, profile }: CostumeRig) {
  const height = mangaBodyShape(profile).neck * 1.497
  const cloth = paint(profile.jacket, 1)
  const piping = paint(profile.accent, 1)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.126, 0.118, 24), cloth)
  body.scale.z = 0.88
  body.position.y = height
  model.turns.add(body)
  for (const [radius, rise] of [
    [0.107, 0.042],
    [0.122, -0.038],
  ]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.005, 8, 24), piping)
    ring.rotation.x = Math.PI / 2
    ring.scale.y = 0.88
    ring.position.y = height + rise
    model.turns.add(ring)
  }
}

export function addGoreinuVest(rig: CostumeRig) {
  exposeArms(rig)
  collar(rig)
  const { chest, neck, waist } = mangaBodyShape(rig.profile)
  sew(
    rig,
    [
      [0, 0.81 * neck],
      [0, 1.08 * neck],
      [0, 1.35 * neck],
      [0, 1.45 * neck],
    ],
    0.008,
  )
  sew(
    rig,
    [
      [-0.84 * waist, 0.803 * neck],
      [0, 0.8 * neck],
      [0.84 * waist, 0.803 * neck],
    ],
    0.006,
  )
  for (const sign of [-1, 1]) {
    const shoulder: Coordinate = [sign * chest * 0.7, 1.377 * neck]
    const armhole: Coordinate = [sign * chest * 0.85, 1.27 * neck]
    const hem: Coordinate = [sign * waist * 0.88, 1.13 * neck]
    sew(rig, [shoulder, armhole, hem], 0.006)
  }
}
