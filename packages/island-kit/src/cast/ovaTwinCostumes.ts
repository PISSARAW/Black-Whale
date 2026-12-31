import * as THREE from 'three'
import { mangaBodyShape, mangaChestSurface } from '@black-whale/scene-kit/tour/mangaBody'
import { exposeArms, type CostumeRig } from './editionCostumes'

type Point = readonly [number, number, number]
type Paint = CostumeRig['paint']

function oval(
  parent: THREE.Object3D,
  { at, size, material }: { at: Point; size: Point; material: THREE.Material },
) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material)
  mesh.position.set(...at)
  mesh.scale.set(...size)
  parent.add(mesh)
  return mesh
}

function eyeMark(parent: THREE.Object3D, paint: Paint, at: Point) {
  oval(parent, { at, size: [0.029, 0.012, 0.008], material: paint(0xe4c76d, 1) })
  oval(parent, {
    at: [at[0], at[1], at[2] + 0.007],
    size: [0.01, 0.012, 0.003],
    material: paint(0x5c659f, 1),
  })
}

function brimAndCrown(head: THREE.Object3D, paint: Paint) {
  const ivory = paint(0xdce9e4, 1)
  const brim = oval(head, { at: [0, 0.137, 0.019], size: [0.291, 0.051, 0.225], material: ivory })
  brim.rotation.x = 0.17
  oval(head, { at: [0, 0.111, 0.023], size: [0.275, 0.038, 0.209], material: paint(0x4e4655, 1) })
  oval(head, { at: [0, 0.186, -0.024], size: [0.181, 0.101, 0.163], material: ivory })
  const crest = oval(head, {
    at: [0, 0.214, 0.012],
    size: [0.027, 0.091, 0.151],
    material: paint(0xd3be76, 1),
  })
  crest.rotation.x = -0.19
  for (const side of [-1, 1]) {
    const tip = oval(head, {
      at: [side * 0.253, 0.128, 0.105],
      size: [0.028, 0.023, 0.045],
      material: paint(0x9d465f, 1),
    })
    tip.rotation.y = side * -0.48
    eyeMark(head, paint, [side * 0.14, 0.171, 0.213])
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.012, 3), paint(0xc46f71, 1))
    dot.rotation.z = Math.PI
    dot.position.set(side * 0.049, 0.157, 0.241)
    head.add(dot)
  }
}

function elenaPigtails(head: THREE.Object3D, { paint, profile }: CostumeRig) {
  for (const side of [-1, 1]) {
    const tail = new THREE.Group()
    tail.position.set(side * 0.157, 0.026, -0.074)
    tail.rotation.z = side * 0.36
    head.add(tail)
    for (const [index, y] of [0.017, -0.067, -0.151].entries()) {
      const z = index * -0.015
      oval(tail, {
        at: [0, y, z],
        size: [0.069 - index * 0.008, 0.068, 0.05],
        material: paint(index % 2 === 0 ? profile.hair : 0x343a5c, 1),
      })
    }
    oval(tail, {
      at: [0, -0.106, -0.016],
      size: [0.06, 0.012, 0.053],
      material: paint(0x9c4567, 1),
    })
    const tuft = oval(head, {
      at: [side * 0.178, 0.252, -0.085],
      size: [0.029, 0.083, 0.038],
      material: paint(profile.hair, 1),
    })
    tuft.rotation.z = -side * 0.82
  }
}

function squareNeckline({ model, profile, paint }: CostumeRig) {
  const { chest, neck } = mangaBodyShape(profile)
  const panel = new THREE.PlaneGeometry(1, 1, 12, 12)
  const positions = panel.attributes.position
  for (let index = 0; index < positions.count; index += 1) {
    const progress = positions.getY(index) + 0.5
    const y = (1.296 + 0.174 * progress) * neck
    const width = chest * THREE.MathUtils.lerp(0.58, 0.31, progress)
    const x = positions.getX(index) * width * 2
    positions.setXYZ(index, x, y, mangaChestSurface(profile, x, y) + 0.006)
  }
  const front = new THREE.Mesh(panel, paint(profile.skin, 1))
  front.name = 'elena-square-neckline'
  model.turns.add(front)
}

function band(
  rig: CostumeRig,
  {
    at,
    radius,
    length,
    color,
  }: {
    at: number
    radius: number
    length: number
    color: number
  },
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.06, length, 24),
    rig.paint(color, 1),
  )
  mesh.position.y = at
  return mesh
}

function elenaBodice(rig: CostumeRig) {
  const { model, profile } = rig
  const { neck } = mangaBodyShape(profile)
  squareNeckline(rig)
  model.turns.add(
    band(rig, { at: 1.54 * neck, radius: 0.071, length: 0.031, color: profile.accent }),
  )
  for (const side of ['left', 'right']) {
    const forearm = model.turns.getObjectByName(`elbow-${side}`)
    forearm?.add(band(rig, { at: -0.065, radius: 0.054, length: 0.16, color: profile.jacket }))
  }
}

export function addOvaTwinCostume(rig: CostumeRig, id: 'elena' | 'eta') {
  const { model, profile, paint } = rig
  const head = model.turns.getObjectByName(`manga-head:${id}`)
  if (!head) return

  const helmet = new THREE.Group()
  helmet.name = `${id}-ova-helmet`
  head.add(helmet)
  brimAndCrown(helmet, paint)
  exposeArms(rig)

  if (id === 'elena') {
    elenaPigtails(head, rig)
    elenaBodice(rig)
    return
  }
  const { neck } = mangaBodyShape(profile)
  model.turns.add(
    band(rig, { at: 1.495 * neck, radius: 0.087, length: 0.077, color: profile.accent }),
  )
  for (const height of [1.315, 1.408]) {
    const y = height * neck
    eyeMark(model.turns, paint, [0, y, mangaChestSurface(profile, 0, y) + 0.009])
  }
}
