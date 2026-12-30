import * as T from 'three'
import { Solids } from '$lib/war/movements/scene/geometry'
import { chartMap, haloMap } from './atlas'
import { horizon } from './horizon'

const tau = Math.PI * 2
const gold = 0xc8924f

export function disc(group: T.Group, size: [number, number, number], mat: T.Material) {
  const [radius, height, y] = size
  const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius, height, 96), mat)
  mesh.position.y = y
  group.add(mesh)
  return mesh
}
export function bead(group: T.Group, size: [number, number, number], mat: T.Material) {
  const [r, t, y] = size
  const ring = new T.Mesh(new T.TorusGeometry(r, t, 8, 144), mat)
  ring.rotation.x = Math.PI / 2
  ring.position.y = y
  group.add(ring)
}

function fixtures() {
  const columns = new Solids()
  const lanterns = new Solids()
  const rail = new T.Group()
  const halo = haloMap()
  const shine = new T.MeshStandardMaterial({ roughness: 0.36, metalness: 0.44 })
  const count = 18
  for (let i = 0; i < count; i++) {
    const angle = ((i - 0.15) * tau) / count
    const x = Math.sin(angle),
      z = Math.cos(angle)
    function trim(rad: number, span: [number, number, number], color: number) {
      const [width, height, y] = span
      columns.add({
        x: x * rad,
        z: z * rad,
        y,
        width,
        height,
        depth: 0.12,
        rotation: angle,
        tint: color,
      })
    }
    trim(13.45, [0.61, 12, 2], 0x181e29)
    trim(13.37, [0.5, 12, 2], 0x754934)
    trim(13.28, [0.42, 12, 2], 0x1d1b20)
    trim(13.15, [0.06, 12, 2], gold)
    for (const y of [0.42, 0.59, 2.38, 4.52]) trim(13.18, [0.73, 0.075, y], gold)
    trim(13.04, [0.49, 1.58, 1.55], 0x1e222b)
    for (const y of [0.87, 2.23]) trim(12.96, [0.55, 0.14, y], gold)
    lanterns.add({
      x: 12.9 * x,
      z: 12.9 * z,
      width: 0.265,
      height: 1.19,
      rotation: angle,
      depth: 0.16,
      y: 1.55,
      tint: 0xffdea1,
    })
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: 0xff9f41,
        blending: T.AdditiveBlending,
        opacity: 0.63,
        depthWrite: false,
      }),
    )
    glow.scale.set(2.6, 3.8, 1)
    glow.position.set(12.6 * x, 1.55, 12.6 * z)
    rail.add(glow)
    for (const height of [-0.54, -0.74, 5.24, 5.34]) {
      const mid = angle + Math.PI / count
      columns.add({
        x: 13.12 * Math.sin(mid),
        z: 13.12 * Math.cos(mid),
        y: height,
        width: 4.7,
        height: 0.047,
        depth: 0.09,
        rotation: mid,
        tint: gold,
      })
    }
  }
  rail.add(columns.build(shine), lanterns.build(new T.MeshBasicMaterial({ color: 0xffffff })))
  disc(rail, [13.7, 0.1, -1.7], new T.MeshStandardMaterial({ color: 0x10161b, roughness: 0.79 }))
  const wall = new T.Mesh(
    new T.CylinderGeometry(13.35, 13.35, 1.9, 72, 1, true),
    new T.MeshStandardMaterial({ color: 0x1b1821, side: T.BackSide }),
  )
  wall.position.y = -1
  rail.add(wall)
  return { rail, halo }
}

function table(brass: T.MeshStandardMaterial) {
  const desk = new T.Group()
  const lacquer = new T.MeshStandardMaterial({ color: 0x422426, roughness: 0.28, metalness: 0.25 })
  const dark = new T.MeshStandardMaterial({ color: 0x101822, roughness: 0.46, metalness: 0.24 })
  disc(desk, [3.17, 1.7, -0.99], dark)
  disc(desk, [4.73, 0.55, -0.345], lacquer)
  disc(desk, [4.51, 0.086, -0.048], dark)
  const map = new T.Mesh(
    new T.CircleGeometry(4.44, 160),
    new T.MeshStandardMaterial({ map: chartMap(), roughness: 0.77, metalness: 0.08 }),
  )
  map.rotation.x = -Math.PI / 2
  map.receiveShadow = true
  desk.add(map)
  for (const [r, t, y] of [
    [4.43, 0.048, 0.019],
    [4.54, 0.014, -0.025],
    [4.72, 0.079, -0.055],
    [4.751, 0.022, -0.213],
    [4.713, 0.046, -0.52],
    [4.62, 0.08, -0.63],
    [3.16, 0.06, -1.06],
  ])
    bead(desk, [r, t, y], brass)
  const fittings = new Solids()
  for (let i = 0; i < 96; i++) {
    const a = (tau * i) / 96
    fittings.add({
      x: 4.625 * Math.sin(a),
      z: 4.625 * Math.cos(a),
      rotation: a + 0.78,
      width: 0.061,
      height: 0.043,
      depth: 0.061,
      tint: gold,
      y: -0.053,
    })
    if (i % 4 === 0)
      fittings.add({
        x: 4.74 * Math.sin(a),
        z: 4.74 * Math.cos(a),
        rotation: a,
        width: 0.31,
        height: 0.41,
        depth: 0.041,
        tint: 0x996c42,
        y: -0.305,
      })
  }
  desk.add(fittings.build(new T.MeshStandardMaterial({ roughness: 0.25, metalness: 0.52 })))
  return desk
}

function lighting(scene: T.Scene) {
  scene.add(new T.HemisphereLight(0xfff5e3, 0x899fc0, 1.42))
  const sun = new T.DirectionalLight(0xffcf91, 2.8)
  sun.position.set(2.6, 5, -6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, bottom: -5.5, top: 5.5, far: 22 })
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.0002
  const key = new T.DirectionalLight(0xd0e9ff, 1.87)
  key.position.set(-5, 6, 6)
  const edge = new T.PointLight(0xffa653, 14, 11)
  edge.position.set(3.9, 2.45, -3.15)
  scene.add(sun, key, edge)
  return sun
}

export function salon(scene: T.Scene) {
  const brass = new T.MeshStandardMaterial({ color: 0xe8b466, roughness: 0.24, metalness: 0.58 })
  const { dome, time } = horizon()
  const { rail, halo } = fixtures()
  const sun = lighting(scene)
  scene.add(dome, rail, table(brass))
  return {
    brass,
    halo,
    sun,
    update(camera: T.Camera, seconds: number) {
      dome.position.copy(camera.position)
      time.value = seconds
    },
  }
}
