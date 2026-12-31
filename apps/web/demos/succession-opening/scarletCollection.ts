import * as T from 'three'
import { actor, box, cameraTrack, flat, interior, pointLight, receiveLight, stage } from './stage'
import type { Point } from '../../src/lib/scenery/princes/shots'
import { dressCollector } from './collectionRobe'

const bone = new T.MeshStandardMaterial({ color: 0xaaa18d, roughness: 0.81 })
const metal = new T.MeshStandardMaterial({ color: 0x514539, metalness: 0.58, roughness: 0.33 })
const jar = new T.MeshPhysicalMaterial({
  color: 0xada191,
  transparent: true,
  opacity: 0.11,
  metalness: 0.24,
  roughness: 0.105,
  depthWrite: false,
})

function sphere(at: Point, size: Point, material: T.Material) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 21, 14), material)
  mesh.position.set(...at)
  mesh.scale.set(...size)
  return mesh
}

export function skull(at: Point) {
  const skull = new T.Group()
  skull.position.set(...at)
  skull.add(
    sphere([0, 0, 0], [0.226, 0.256, 0.17], bone),
    sphere([0, -0.19, 0.065], [0.145, 0.085, 0.12], bone),
    sphere([0, -0.084, 0.169], [0.027, 0.04, 0.018], flat(0x191617)),
  )
  for (const sign of [-1, 1]) {
    const socket = sphere([sign * 0.082, -0.016, 0.15], [0.067, 0.067, 0.031], flat(0x141114))
    skull.add(socket)
  }
  for (let x = -0.1; x <= 0.105; x += 0.034) {
    skull.add(box([0.023, 0.048, 0.06], [x, -0.157, 0.161], 0x867c6b))
  }
  return skull
}

const sclera = new T.MeshStandardMaterial({ color: 0xb99d8d, roughness: 0.27 })
const iris = new T.MeshStandardMaterial({
  color: 0xd25265,
  emissive: 0x9e1836,
  emissiveIntensity: 0.78,
  roughness: 0.36,
})

export function addTserriednichPin(root: T.Object3D) {
  const torso = root.getObjectByName('torso')
  if (!torso || torso.getObjectByName('tserriednich-garnet-pin')) return
  const pin = new T.Group()
  pin.name = 'tserriednich-garnet-pin'
  pin.position.set(-0.15, 0.254, 0.181)
  pin.rotation.set(-0.1, -0.21, 0.32)
  const bezel = new T.Mesh(
    new T.TorusGeometry(0.026, 0.0045, 6, 24),
    new T.MeshStandardMaterial({
      color: 0xb68b51,
      metalness: 0.79,
      roughness: 0.29,
      emissive: 0x7d4920,
      emissiveIntensity: 0.2,
    }),
  )
  bezel.scale.y = 1.24
  const stone = new T.Mesh(
    new T.OctahedronGeometry(0.025, 0),
    new T.MeshStandardMaterial({
      color: 0x6f263c,
      metalness: 0.36,
      roughness: 0.18,
      emissive: 0x521a2f,
      emissiveIntensity: 0.22,
    }),
  )
  stone.scale.set(0.86, 1.15, 0.46)
  stone.position.z = 0.006
  pin.add(bezel, stone)
  torso.add(pin)
}

function eye(at: Point) {
  const eye = new T.Group()
  eye.position.set(...at)
  eye.add(
    sphere([0, 0, 0], [0.063, 0.06, 0.056], sclera),
    sphere([0, 0, 0.046], [0.038, 0.037, 0.019], iris),
    sphere([0, 0, 0.062], [0.017, 0.02, 0.006], flat(0x290d1b)),
    sphere([-0.009, 0.013, 0.065], [0.006, 0.006, 0.003], flat(0xf4cec2)),
  )
  return eye
}

export function eyeJar(at: Point) {
  const casing = new T.Group()
  casing.position.set(...at)
  casing.add(new T.Mesh(new T.CylinderGeometry(0.223, 0.223, 0.62, 32, 1, true), jar))
  for (const y of [-0.31, 0.31]) {
    const end = new T.Mesh(new T.CylinderGeometry(0.239, 0.239, 0.057, 32), metal)
    end.position.y = y
    casing.add(end)
  }
  const glint = new T.Mesh(
    new T.CylinderGeometry(0.224, 0.224, 0.515, 32, 1, true, 0.83, 0.099),
    new T.MeshBasicMaterial({
      color: 0xf1ae8d,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
  )
  const edgeLight = new T.MeshBasicMaterial({
    color: 0xda8474,
    transparent: true,
    opacity: 0.31,
    depthWrite: false,
  })
  for (const sign of [-1, 1]) {
    const edge = new T.Mesh(
      new T.CylinderGeometry(0.226, 0.226, 0.471, 16, 1, true, sign * 1.01, 0.054),
      edgeLight,
    )
    edge.position.y = sign * 0.009
    casing.add(edge)
  }
  const reflectedRim = new T.Mesh(
    new T.TorusGeometry(0.224, 0.0028, 6, 42, 2.19),
    new T.MeshBasicMaterial({
      color: 0xb26559,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  )
  reflectedRim.rotation.set(Math.PI / 2, 0, 0.39)
  reflectedRim.position.y = -0.278
  casing.add(reflectedRim, glint, eye([-0.074, -0.033, 0.115]), eye([0.074, -0.023, 0.112]))
  return casing
}

function display(scene: T.Scene) {
  scene.add(box([5.95, 4.12, 0.19], [0, 1.99, -0.55], 0x292321))
  for (const y of [0.62, 1.44, 2.25, 3.09, 3.89]) {
    scene.add(box([5.78, 0.105, 0.42], [0, y, -0.28], 0x473b32))
  }
  for (const x of [-2.94, -1.78, 1.78, 2.94]) {
    scene.add(box([0.13, 4.03, 0.44], [x, 1.98, -0.28], 0x544538))
  }
  for (const x of [-1.4, -0.84, -0.28, 0.28, 0.84, 1.4]) {
    scene.add(eyeJar([x, 2.67, -0.28]))
  }
  for (const x of [-1.4, -0.86, 0.86, 1.4]) {
    scene.add(eyeJar([x, 1.85, -0.28]))
  }
  const silhouette = new T.MeshStandardMaterial({ color: 0x161219, roughness: 0.9 })
  scene.add(
    box([0.65, 0.08, 0.39], [0, 1.47, -0.25], 0x63554a),
    sphere([0, 1.91, -0.28], [0.215, 0.272, 0.164], silhouette),
    sphere([0, 1.67, -0.26], [0.09, 0.121, 0.079], silhouette),
  )
  for (const sign of [-1, 1]) {
    scene.add(
      box([0.87, 2.62, 0.058], [sign * 2.37, 2.49, -0.01], 0x4c4239),
      sphere([sign * 2.37, 3.29, 0.019], [0.19, 0.23, 0.05], silhouette),
      sphere([sign * 2.37, 2.78, 0.035], [0.24, 0.37, 0.06], silhouette),
    )
    for (const offset of [-0.25, 0.25]) scene.add(eyeJar([sign * 2.37 + offset, 1.03, -0.28]))
  }
}

function throne(scene: T.Scene) {
  scene.add(
    box([1.51, 1.43, 0.23], [0, 0.92, 0.36], 0x46342e),
    box([1.39, 0.14, 0.91], [0, 0.535, 0.79], 0x513a37),
  )
  for (const sign of [-1, 1]) {
    scene.add(
      skull([sign * 0.61, 1.44, 0.53]),
      skull([sign * 0.71, 0.84, 1.13]),
      box([0.18, 0.67, 0.8], [sign * 0.64, 0.51, 0.79], 0x6a594a),
    )
  }
  const prince = actor(scene, {
    id: 'prince-tserriednich',
    position: [0, 0.21, 0.76],
    heading: 0,
    pose: 'seated',
    outfit: 'training',
  })
  dressCollector(prince.root)
  receiveLight(prince.root)
  addTserriednichPin(prince.root)
  return (t: number) => {
    prince.update(t)
    prince.head.rotation.x += 0.04
    for (const side of ['left', 'right']) {
      const arm = prince.root.getObjectByName(`shoulder-${side}`)!
      const elbow = prince.root.getObjectByName(`elbow-${side}`)!
      arm.rotation.set(-0.41, 0, side === 'left' ? -0.47 : 0.47)
      elbow.rotation.x = -0.76
    }
  }
}

export function scarletCollection() {
  const scene = interior({ color: 0xe9a989, darkness: 0.29 })
  scene.background = new T.Color(0x140e12)
  const key = scene.children.find((part) => part instanceof T.DirectionalLight)!
  key.intensity = 0.68
  display(scene)
  const update = throne(scene)
  pointLight(scene, { color: 0x9b5162, power: 3.3, at: [0, 2.92, 0.42] })
  pointLight(scene, { color: 0xcda282, power: 13, at: [-1.03, 2.95, 3.2] })
  const focus: Point = [-0.354, 2.637, -0.104]
  const close: Point = [-0.355, 2.637, 0.094]
  const far: Point = [-0.27, 1.99, 4.48]
  const track = cameraTrack(
    [close, [-0.32, 2.59, 0.83], [-0.12, 2.24, 1.89], far],
    [focus, [-0.34, 2.6, -0.12], [-0.12, 2.25, 0.02], [0, 1.76, 0]],
  )
  return stage(
    scene,
    {
      camera: close,
      target: focus,
      lens: 46,
      track: (progress) => track(T.MathUtils.smoothstep(progress, -0.05, 0.97)),
    },
    update,
  )
}
