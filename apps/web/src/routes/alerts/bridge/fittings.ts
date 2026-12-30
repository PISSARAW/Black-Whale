import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { paint, radial } from '../../community/scene/art'
import { steel, sunset, plate, screen } from './graphics'
import type { Station, Stats } from '../watch'
type Point = [number, number, number]
type Shape = 'box' | 'lit' | 'cylinder' | 'curved'
type Part = { matrix: T.Matrix4; color: T.Color }
const dark = 0x101c28,
  casing = 0x304355,
  edge = 0x52667a,
  brass = 0xb18150,
  amber = 0xffbd66,
  ice = 0x88fdec
export class Yard {
  private parts: Record<Shape, Part[]> = { box: [], lit: [], cylinder: [], curved: [] }
  private frame = new T.Matrix4()
  base(p: Point = [0, 0, 0], turn = 0) {
    this.frame.makeRotationY(turn).setPosition(...p)
  }
  add(
    at: Point,
    size: Point,
    style: { tint: number; shape?: Shape; tilt?: number; pitch?: number },
  ) {
    const matrix = new T.Matrix4().makeRotationFromEuler(
      new T.Euler(style.pitch ?? 0, 0, style.tilt ?? 0),
    )
    matrix.scale(new T.Vector3(...size)).setPosition(...at)
    this.parts[style.shape ?? 'box'].push({
      matrix: matrix.premultiply(this.frame),
      color: new T.Color(style.tint),
    })
  }
  box(at: Point, size: Point, tint: number) {
    this.add(at, size, { tint })
  }
  light(at: Point, size: Point, tint = amber) {
    this.add(at, size, { tint, shape: 'lit' })
  }
  rounded(at: Point, size: Point, tint: number) {
    this.add(at, size, { tint, shape: 'curved' })
  }
  cylinder(at: Point, size: [number, number], tint: number) {
    this.add(at, [size[0], size[1], size[0]], { tint, shape: 'cylinder' })
  }
  place(obj: T.Object3D, at: Point) {
    obj.position.set(...at)
    obj.applyMatrix4(this.frame)
  }
  assemble(scene: T.Object3D) {
    const geometry = {
      box: new T.BoxGeometry(),
      lit: new T.BoxGeometry(),
      curved: new RoundedBoxGeometry(1, 1, 1, 2, 0.07),
      cylinder: new T.CylinderGeometry(1, 1, 1, 64),
    }
    const solid = new T.MeshStandardMaterial({ roughness: 0.52, metalness: 0.26 })
    for (const name of Object.keys(this.parts) as Shape[]) {
      const pieces = this.parts[name]
      const mesh = new T.InstancedMesh(
        geometry[name],
        name === 'lit' ? new T.MeshBasicMaterial() : solid,
        pieces.length,
      )
      pieces.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      scene.add(mesh)
    }
  }
}
function windowFrame(d: Yard, side: number) {
  const x = side * 3.35
  d.add([x, 3.8, -5.7], [0.39, 5.75, 0.7], { tint: dark, tilt: -side * 0.22 })
  d.add([x, 3.8, -5.31], [0.18, 5.76, 0.11], { tint: edge, tilt: -side * 0.22 })
  d.add([x + 0.124 * side, 3.85, -5.22], [0.024, 5.64, 0.03], { tint: brass, tilt: -side * 0.22 })
  d.add([x, 4.52, -5.22], [0.047, 1.6, 0.08], { tint: 0xffe6b5, shape: 'lit', tilt: -side * 0.22 })
  d.add([side * 6.92, 3.77, -5.67], [0.52, 5.4, 0.64], { tint: casing, tilt: -side * 0.31 })
  for (let i = 0; i < 4; i++) d.box([side * (6.35 + i * 0.2), 4.45, -5.53], [0.08, 4.5, 0.06], dark)
  d.box([side * 8.15, 3.6, -5.7], [1.5, 6.8, 0.81], dark)
}
function walls(d: Yard) {
  d.box([0, 0.7, -5.9], [18, 1.4, 0.8], casing)
  d.box([0, 1.44, -5.7], [18, 0.18, 1.08], dark)
  d.box([0, 1.54, -5.39], [18, 0.04, 0.32], brass)
  d.box([0, 1.15, -5.27], [18, 0.06, 0.12], edge)
  d.light([0, 1.37, -5.14], [17.6, 0.035, 0.045])
  d.box([0, 6.13, -5.63], [18, 1.23, 1.12], dark)
  d.box([0, 5.5, -5.56], [18, 0.17, 0.9], edge)
  d.box([0, 5.32, -5.51], [18, 0.13, 0.83], dark)
  d.box([0, 6.31, 1.5], [18, 0.44, 16], casing)
  d.box([0, 3.04, 9.85], [18, 6.5, 0.46], dark)
  for (const s of [-1, 1]) {
    windowFrame(d, s)
    d.box([s * 8.83, 3, 1.7], [0.4, 6.5, 16], dark)
    for (let i = 0; i < 6; i++) {
      const z = -4.5 + i * 2.52
      d.rounded([s * 8.61, 3.03, z], [0.32, 5.73, 2.4], casing)
      d.box([s * 8.36, 3.05, z], [0.17, 4.91, 1.97], dark)
      d.light([s * 8.24, 4.37, z], [0.05, 0.11, 1.64], 0xffdc98)
      for (let j = 0; j < 9; j++) d.box([s * 8.23, 2.27 + 0.11 * j, z], [0.14, 0.043, 1.43], edge)
      d.box([s * 7.8, 5.72, z], [2, 0.54, 0.5], dark)
      d.add([s * 7.61, 5.27, z], [0.46, 2.24, 0.5], { tilt: s * 0.87, tint: edge })
      d.box([s * 6.2, 5.86, z], [4.5, 0.24, 0.25], dark)
      d.light([s * 5.81, 5.72, z], [2.65, 0.03, 0.19], 0xffebbe)
      d.rounded([s * 1.6 * (i + 0.5), 3.12, 9.47], [1.53, 5.94, 0.17], casing)
    }
    d.light([s * 2.56, 5.24, -5.13], [4.6, 0.04, 0.05], 0xffe8bc)
    d.light([s * 7.8, 0.18, 1.8], [0.08, 0.04, 14])
    d.box([s * 7.83, 0.08, 1.8], [0.36, 0.18, 14], dark)
  }
  d.rounded([0, 2.15, 9.23], [4.6, 4.42, 0.51], dark)
  for (const s of [-1, 1]) {
    d.rounded([s * 1, 2, 8.95], [1.94, 4, 0.17], edge)
    d.light([s * 2.05, 2, 8.93], [0.035, 3.8, 0.05], ice)
    d.box([s * 1, 2.59, 8.84], [1.38, 0.67, 0.06], dark)
  }
  d.light([0, 4.25, 8.95], [3.6, 0.058, 0.07])
}
function keyboard(d: Yard) {
  d.rounded([0, 1.02, 0.08], [3.16, 0.19, 1.36], edge)
  d.box([0, 1.126, 0.31], [2.93, 0.031, 0.62], dark)
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 22; col++) {
      const color = col < 8 ? edge : col % 8 === 0 ? amber : ice
      const p: Point = [-1.37 + col * 0.13, 1.17, 0.085 + row * 0.144]
      if ((col + row) % 3 === 0) d.light(p, [0.093, 0.048, 0.083], color)
      else d.box(p, [0.094, 0.069, 0.083], (row + col) % 2 ? casing : edge)
    }
  for (const s of [-1, 1]) {
    d.box([s * 1.39, 0.55, 0], [0.2, 1.1, 0.86], dark)
    d.light([s * 1.39, 0.59, 0.44], [0.06, 0.54, 0.045])
    for (let i = 0; i < 4; i++)
      d.cylinder([s * (1.11 + 0.113 * i), 1.2, -0.18], [0.042, 0.16], brass)
  }
}
function consoleUnit(scene: T.Scene, d: Yard, side: number) {
  const station: Station = side < 0 ? 'journal' : 'rules'
  d.base([side * 4.34, 0, -0.82], -side * 0.47)
  d.rounded([0, 0.56, -0.1], [2.86, 1.1, 0.97], casing)
  d.box([0, 0.57, 0.41], [2.48, 0.65, 0.1], dark)
  for (let i = 0; i < 22; i++) d.box([-1.12 + i * 0.107, 0.565, 0.482], [0.037, 0.51, 0.04], edge)
  d.rounded([0, 2.05, -0.42], [3.23, 2.07, 0.51], dark)
  d.rounded([0, 2.05, -0.18], [3.05, 1.93, 0.16], edge)
  d.rounded([0, 2.05, -0.094], [2.97, 1.83, 0.1], dark)
  const map = paint(720, 420, () => {})
  const glass = new T.PlaneGeometry(2.78, 1.62, 28, 18)
  const pos = glass.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / 1.39,
      y = pos.getY(i) / 0.81
    pos.setZ(i, 0.092 * (1 - x * x) * (1 - y * y))
  }
  const panel = new T.Mesh(glass, new T.MeshBasicMaterial({ map }))
  d.place(panel, [0, 2.05, -0.032])
  panel.userData.target = station
  scene.add(panel)
  for (let i = 0; i < 6; i++)
    d.light([1.37 - i * 0.083, 2.96, -0.085], [0.059, 0.024, 0.038], i === 1 ? amber : ice)
  for (const s of [-1, 1]) {
    for (const y of [1.2, 2.9]) d.box([s * 1.434, y, -0.031], [0.044, 0.044, 0.032], brass)
    d.box([s * 1.569, 2.06, -0.145], [0.046, 1.52, 0.053], brass)
  }
  keyboard(d)
  const pad = new T.Mesh(
    new T.BoxGeometry(3.2, 1.04, 1.32),
    new T.MeshBasicMaterial({ visible: false }),
  )
  d.place(pad, [0, 0.64, 0.04])
  pad.userData.target = station
  scene.add(pad)
  return {
    targets: [panel, pad],
    render: (data: Stats) => {
      screen((map.image as HTMLCanvasElement).getContext('2d')!, station, data)
      map.needsUpdate = true
    },
  }
}
function radio(scene: T.Scene, d: Yard, side: number) {
  d.base([side * 6.94, 0, -3.93], -side * 0.76)
  for (let i = 0; i < 2; i++) {
    const x = i * 1.23 - 0.62
    d.rounded([x, 1.93, 0], [1.2, 3.86, 0.92], dark)
    for (let j = 0; j < 10; j++) {
      const y = 0.32 + j * 0.351
      d.rounded([x, y, 0.48], [1.13, 0.321, 0.08], casing)
      d.box([x - 0.17, y, 0.53], [0.66, 0.19, 0.02], dark)
      for (let k = 0; k < 6; k++)
        d.light(
          [x - 0.44 + 0.098 * k, y, 0.55],
          [0.05, 0.055, 0.022],
          (k * i + j) % 4 === 0 ? amber : ice,
        )
      d.box([x + 0.38, y, 0.55], [0.095, 0.185, 0.07], brass)
    }
  }
  const placard = new T.Mesh(
    new T.PlaneGeometry(2.19, 0.47),
    new T.MeshBasicMaterial({ map: plate('BW  /  ' + (side < 0 ? 'PORT' : 'STBD')) }),
  )
  d.place(placard, [0, 4.17, 0])
  scene.add(placard)
}
function floor(scene: T.Scene, mirror: boolean) {
  const g = new T.PlaneGeometry(18, 18)
  const surface = mirror
    ? new Reflector(g, { textureWidth: 576, textureHeight: 320, color: 0x939fa1, multisample: 0 })
    : null
  if (surface) {
    surface.rotation.x = -Math.PI / 2
    surface.position.z = 1.6
    scene.add(surface)
  }
  const steelFloor = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      map: steel(),
      metalness: 0.22,
      roughness: 0.51,
      transparent: !!surface,
      opacity: surface ? 0.81 : 1,
    }),
  )
  steelFloor.rotation.x = -Math.PI / 2
  steelFloor.position.set(0, 0.007, 1.6)
  scene.add(steelFloor)
  const map = radial()
  for (const x of [-4.3, 0, 4.3]) {
    const shade = new T.Mesh(
      new T.PlaneGeometry(7, 6),
      new T.MeshBasicMaterial({
        map,
        color: 0x020811,
        transparent: true,
        opacity: 0.93,
        depthWrite: false,
      }),
    )
    shade.rotation.x = -Math.PI / 2
    shade.position.set(x, 0.016, x === 0 ? 0 : -0.8)
    scene.add(shade)
  }
  return () => surface?.dispose()
}
export function bridge(scene: T.Scene, mirror: boolean) {
  const d = new Yard()
  walls(d)
  const consoles: ReturnType<typeof consoleUnit>[] = []
  for (const s of [-1, 1]) {
    radio(scene, d, s)
    consoles.push(consoleUnit(scene, d, s))
  }
  d.base()
  for (const s of [-1, 1]) {
    d.box([s * 2.82, 0.017, 4.52], [0.1, 0.014, 7.36], brass)
    for (let i = 0; i < 13; i++)
      d.light([s * 2.67, 0.022, 1.49 + i * 0.51], [0.043, 0.014, 0.21], 0xffcd86)
  }
  d.assemble(scene)
  scene.add(sunset())
  const dispose = floor(scene, mirror)
  const sunsetLight = new T.DirectionalLight(0xffbf89, 2.1)
  sunsetLight.position.set(5, 6, -6)
  const key = new T.DirectionalLight(0xb9e8ff, 1.22)
  key.position.set(-5, 8, 6)
  const scan = new T.PointLight(0x43f5ff, 18, 6.5)
  scan.position.set(0, 2.66, 0.33)
  scene.add(new T.HemisphereLight(0xffece2, 0x537db2, 1.17), key, sunsetLight, scan)
  return {
    targets: consoles.flatMap((c) => c.targets),
    update: (stats: Stats) => consoles.forEach((c) => c.render(stats)),
    dispose,
  }
}
