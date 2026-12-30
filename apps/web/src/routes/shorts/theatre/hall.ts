import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { radial } from '../../community/scene/art'
import { bays, radius, step } from './positions'
import { carpet, ceiling, dust, plaque, poster } from './art'
import type { Show } from '../programme'

type P = [number, number, number]
type Shape = 'box' | 'round' | 'bulb' | 'seat' | 'lit'
type Piece = { matrix: T.Matrix4; color: T.Color }
const brass = 0xc58b49,
  gold = 0xf5c584,
  walnut = 0x491d28,
  night = 0x131320,
  wine = 0x91223b
class Decor {
  private rows: Record<Shape, Piece[]> = { box: [], round: [], bulb: [], seat: [], lit: [] }
  private local = new T.Matrix4()
  bay(angle: number) {
    this.local
      .makeRotationY(-angle)
      .setPosition(Math.sin(angle) * radius, 0, -Math.cos(angle) * radius)
  }
  add(shape: Shape, at: P, { size, color, tilt = 0 }: { size: P; color: number; tilt?: number }) {
    const matrix = new T.Matrix4()
      .makeRotationZ(tilt)
      .scale(new T.Vector3(...size))
      .setPosition(...at)
    this.rows[shape].push({ matrix: matrix.premultiply(this.local), color: new T.Color(color) })
  }
  box(at: P, size: P, color: number) {
    this.add('box', at, { size, color })
  }
  tube(at: P, rh: [number, number], color: number) {
    this.add('round', at, { size: [rh[0], rh[1], rh[0]], color })
  }
  strip(at: P, size: P, color = 0xffd792) {
    this.add('lit', at, { size, color })
  }
  lamp(at: P, size: P) {
    this.add('bulb', at, { size, color: 0xffe6a8 })
  }
  flush(scene: T.Scene) {
    const geometry = {
      box: new T.BoxGeometry(),
      round: new T.CylinderGeometry(1, 1, 1, 20),
      seat: new RoundedBoxGeometry(1, 1, 1, 2, 0.14),
      bulb: new T.SphereGeometry(1, 10, 7),
      lit: new T.BoxGeometry(),
    }
    const solid = new T.MeshStandardMaterial({ roughness: 0.48, metalness: 0.15 })
    const emissive = new T.MeshBasicMaterial()
    for (const shape of Object.keys(this.rows) as Shape[]) {
      const pieces = this.rows[shape]
      const mat = shape === 'lit' || shape === 'bulb' ? emissive : solid
      const mesh = new T.InstancedMesh(geometry[shape], mat, pieces.length)
      pieces.forEach(({ matrix, color }, index) => {
        mesh.setMatrixAt(index, matrix)
        mesh.setColorAt(index, color)
      })
      scene.add(mesh)
    }
  }
}

function curtain() {
  const geo = new T.PlaneGeometry(6.32, 7.17, 156, 22)
  const p = geo.attributes.position
  const colors: number[] = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i)
    const phase = x * 17.4 + 0.22 * Math.sin(1.7 * y + x) + 0.11 * y
    const fold = Math.cos(phase)
    p.setZ(i, 0.085 * fold + 0.054 * Math.sin(x * 5))
    const shade = (0.56 + 0.38 * fold) * (0.86 + 0.14 * Math.sin(y * 1.6))
    colors.push(shade * 0.58, shade * 0.016, shade * 0.045)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}
function frame(d: Decor) {
  d.box([0, 4.3, -0.24], [6.36, 8.65, 0.21], night)
  d.box([0, 3.8, 0.14], [3.58, 5.93, 0.19], walnut)
  d.box([0, 3.8, 0.245], [3.44, 5.82, 0.08], brass)
  d.box([0, 3.8, 0.305], [3.37, 5.74, 0.06], night)
  for (const s of [-1, 1]) {
    d.strip([s * 1.54, 3.8, 0.36], [0.024, 5.46, 0.04])
    d.strip([0, 3.8 + s * 2.716, 0.36], [3.1, 0.024, 0.04])
    for (let i = 0; i <= 28; i++) d.lamp([s * 1.632, 1.08 + i * 0.194, 0.36], [0.026, 0.026, 0.023])
    for (let i = 0; i < 16; i++)
      d.lamp([-1.46 + i * 0.194, 3.8 + s * 2.78, 0.36], [0.026, 0.026, 0.023])
    for (let j = 0; j < 4; j++) {
      d.box([s * (1.79 + 0.085 * j), 3.72, 0.19], [0.04, 5.98 - j * 0.24, 0.08], gold)
    }
  }
  for (const y of [0.22, 0.39, 7.24, 7.47, 7.82, 8.16]) {
    d.box([0, y, 0], [6.31, 0.148, 0.37], brass)
    d.strip([0, y + 0.045, 0.198], [6.31, 0.02, 0.018])
  }
  for (let i = -6; i <= 6; i++) {
    d.add('box', [i * 0.11, 6.795, 0.27], {
      size: [0.064, 0.82 - Math.abs(i) * 0.08, 0.12],
      color: gold,
      tilt: -i * 0.108,
    })
  }
  d.box([0, 0.65, 0.14], [3.68, 0.37, 0.45], walnut)
  d.box([0, 0.87, 0.31], [3.81, 0.092, 0.45], brass)
  d.box([0, 0.11, 0.44], [4.5, 0.22, 1.18], night)
  d.strip([0, 0.17, 1.035], [4.5, 0.024, 0.025])
}
function column(d: Decor) {
  d.box([0, 4, -0.14], [0.99, 8.22, 0.5], night)
  d.box([0, 4, 0.1], [0.827, 8.22, 0.27], walnut)
  for (let i = -3; i <= 3; i++)
    d.tube([i * 0.115, 3.86, 0.24], [0.046, 6.82], i % 2 === 0 ? brass : 0x593539)
  for (const y of [0.28, 0.44, 0.69, 6.84, 7, 7.16])
    d.box([0, y, 0.19], [1 + Math.sin(y) * 0.08, 0.115, 0.59], brass)
  d.box([0, 3.83, 0.38], [0.52, 2.52, 0.19], night)
  for (let i = -2; i <= 2; i++) {
    const h = 1.96 - Math.abs(i) * 0.36
    d.strip([i * 0.085, 3.83, 0.51], [0.062, h, 0.16], 0xffdea1)
    for (const sign of [-1, 1])
      d.box([i * 0.085, 3.83 + h * 0.5 * sign, 0.51], [0.08, 0.093, 0.19], brass)
  }
  for (const y of [2.41, 5.25])
    d.add('box', [0, y, 0.4], { size: [0.26, 0.26, 0.12], color: gold, tilt: Math.PI / 4 })
}
function chandelier(d: Decor) {
  const z = 2.22
  d.tube([0, 7.53, z], [0.026, 1.45], brass)
  for (const [y, r] of [
    [6.92, 0.17],
    [6.78, 0.41],
    [6.69, 0.43],
    [6.17, 0.23],
    [5.98, 0.09],
  ])
    d.tube([0, y, z], [r, 0.08], brass)
  for (let i = 0; i < 16; i++) {
    const a = (2 * Math.PI * i) / 16,
      x = Math.cos(a),
      dz = Math.sin(a)
    d.lamp([0.345 * x, 6.45, z + 0.345 * dz], [0.058, 0.29, 0.058])
    d.lamp([0.179 * x, 6.25, z + 0.179 * dz], [0.039, 0.26, 0.039])
    d.tube([0.414 * x, 6.47, z + 0.414 * dz], [0.014, 0.5], gold)
    d.lamp([0.414 * x, 6.2, z + 0.414 * dz], [0.027, 0.049, 0.027])
  }
  d.lamp([0, 5.92, z], [0.065, 0.11, 0.065])
}
function fauteuils(d: Decor) {
  for (const x of [-0.43, 0.43]) {
    d.tube([x, 0.21, 2.02], [0.13, 0.42], brass)
    d.tube([x, 0.052, 2.02], [0.31, 0.08], night)
    d.add('seat', [x, 0.47, 1.99], { size: [0.75, 0.22, 0.71], color: wine })
    d.add('seat', [x, 0.83, 2.33], { size: [0.789, 1.08, 0.23], color: 0x431122 })
    d.add('seat', [x, 0.93, 2.36], { size: [0.696, 0.78, 0.228], color: 0x881b36 })
    for (const s of [-1, 1]) {
      d.box([x + s * 0.37, 0.525, 1.99], [0.064, 0.39, 0.56], brass)
      d.add('seat', [x + s * 0.37, 0.74, 2], { size: [0.137, 0.095, 0.64], color: walnut })
    }
    d.add('box', [x, 0.99, 2.485], { size: [0.077, 0.077, 0.022], color: gold, tilt: Math.PI / 4 })
  }
}
function bayGroup(scene: T.Scene, angle: number) {
  const group = new T.Group()
  group.rotation.y = -angle
  group.position.set(Math.sin(angle) * radius, 0, -Math.cos(angle) * radius)
  scene.add(group)
  return group
}
function sconce(scene: T.Scene, i: number, material: T.SpriteMaterial) {
  const group = bayGroup(scene, (i + 0.5) * step)
  const light = new T.Sprite(material)
  light.position.set(0, 3.83, 0.68)
  light.scale.set(2.4, 4.5, 1)
  group.add(light)
  const shine = new T.Sprite(material)
  shine.position.set(0, 6.36, 2.7)
  shine.scale.set(2.4, 2.45, 1)
  group.add(shine)
}
function screens(scene: T.Scene, shows: Show[], decor: Decor) {
  const folds = curtain()
  const velvet = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })
  const glass = new T.SpriteMaterial({
    map: radial(),
    color: 0xff9137,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const screens: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = []
  for (let i = 0; i < bays; i++) {
    decor.bay(i * step)
    frame(decor)
    const group = bayGroup(scene, i * step)
    const fabric = new T.Mesh(folds, velvet)
    fabric.position.y = 3.73
    group.add(fabric)
    const panel = new T.Mesh(
      new T.PlaneGeometry(3.018, 5.365),
      new T.MeshBasicMaterial({ map: poster(shows[i]) }),
    )
    panel.position.set(0, 3.8, 0.364)
    group.add(panel)
    if (shows[i]) {
      panel.userData.index = i
      screens.push(panel)
      const label = new T.Mesh(
        new T.PlaneGeometry(1.12, 0.39),
        new T.MeshBasicMaterial({ map: plaque(i) }),
      )
      label.position.set(0, 0.622, 0.544)
      group.add(label)
    }
    decor.bay((i + 0.5) * step)
    column(decor)
    sconce(scene, i, glass)
    chandelier(decor)
    fauteuils(decor)
  }
  return {
    screens,
    dispose() {
      glass.map?.dispose()
      glass.dispose()
    },
  }
}
function ceilingRings(scene: T.Scene) {
  const roof = new T.Mesh(new T.CircleGeometry(11, 96), new T.MeshBasicMaterial({ map: ceiling() }))
  roof.rotation.x = Math.PI / 2
  roof.position.y = 8.24
  scene.add(roof)
  for (const r of [2.3, 2.45, 5.4, 5.7, 8.34, 8.48]) {
    const trim = new T.Mesh(
      new T.TorusGeometry(r, 0.046, 8, 90),
      new T.MeshBasicMaterial({ color: 0xf2bc73 }),
    )
    trim.rotation.x = Math.PI / 2
    trim.position.y = 8.13
    scene.add(trim)
  }
}
function floor(scene: T.Scene, mirror: boolean) {
  const geometry = new T.CircleGeometry(11, 96)
  const surface = mirror
    ? new Reflector(geometry, {
        textureWidth: 512,
        textureHeight: 320,
        color: 0x766179,
        multisample: 0,
      })
    : new T.Mesh(geometry, new T.MeshStandardMaterial({ color: 0x382334 }))
  surface.rotation.x = -Math.PI / 2
  scene.add(surface)
  const rug = new T.Mesh(
    new T.CircleGeometry(4.65, 128),
    new T.MeshBasicMaterial({ map: carpet() }),
  )
  rug.rotation.x = -Math.PI / 2
  rug.position.y = 0.008
  scene.add(rug)
  for (const r of [4.74, 4.83, 6.15, 6.19, 7.91, 8.023]) {
    const band = new T.Mesh(
      new T.RingGeometry(r, r + 0.024, 128),
      new T.MeshBasicMaterial({ color: 0xc79552 }),
    )
    band.rotation.x = -Math.PI / 2
    band.position.y = 0.009
    scene.add(band)
  }
  return () => {
    if (surface instanceof Reflector) surface.dispose()
  }
}
export function hall(scene: T.Scene, shows: Show[], mirror: boolean) {
  const d = new Decor()
  const set = screens(scene, shows, d)
  ceilingRings(scene)
  const clearFloor = floor(scene, mirror)
  d.flush(scene)
  const specks = dust(scene)
  scene.add(new T.HemisphereLight(0xffebde, 0xab7b97, 1.44))
  const key = new T.DirectionalLight(0xffe4c2, 1.76)
  key.position.set(3, 8, 4)
  scene.add(key)
  const rim = new T.DirectionalLight(0x89bfff, 1.2)
  rim.position.set(-5, 5, -4)
  scene.add(rim)
  const light = new T.PointLight(0xffaa64, 52, 10)
  scene.add(light)
  function animate(time: number, index: number) {
    specks.move(time)
    light.position.set(6 * Math.sin(index * step), 4, -6 * Math.cos(index * step))
    set.screens.forEach((s, i) => s.material.color.setScalar(i === index ? 1 : 0.56))
  }
  return {
    screens: set.screens,
    animate,
    dispose() {
      set.dispose()
      clearFloor()
      specks.dispose()
    },
  }
}
