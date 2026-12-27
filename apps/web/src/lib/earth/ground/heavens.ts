import * as T from 'three'
import { heavensSky } from './heavensSky'
import { hash } from '../nature/field'
import type { Original } from './originals'
import { smooth } from '../urban/approach'

// Hunterpedia, Heavens Arena (ch. 44 / ep. 27). The 991 m height is documented.
// The radius profile, setbacks and azimuths are estimates from perspective views.
type Point = [number, number, number]
type Part = { at: Point; size: Point; color: number; angle?: number; tilt?: number }
const ivory = 0xfffdf1,
  ice = 0xe6edf0,
  shadow = 0x9caec2,
  glass = 0x455975
const tau = 2 * Math.PI
const polar = (a: number, r: number, y: number): Point => [Math.sin(a) * r, y, -Math.cos(a) * r]
const levels = [0, 42, 110, 194, 284, 390, 500, 607, 712, 809, 894, 947, 982, 991]
const radii = [149, 126, 108, 97, 88, 77, 69, 60, 51, 43, 33, 26, 22, 0]
function radius(y: number) {
  const i = levels.findIndex((top) => top > y)
  if (i < 1) return 0
  return T.MathUtils.lerp(
    radii[i - 1]!,
    radii[i]!,
    (y - levels[i - 1]!) / (levels[i]! - levels[i - 1]!),
  )
}
class Parts {
  boxes: Part[] = []
  drums: Part[] = []
  balls: Part[] = []
  drum(at: Point, size: Point, color: number) {
    this.drums.push({ at, size, color })
  }
  box(at: Point, size: Point, color: number) {
    this.boxes.push({ at, size, color })
  }
  radial(a: number, r: number, p: Part) {
    this.boxes.push({ ...p, at: polar(a, r, p.at[1]), angle: -a })
  }
  build(root: T.Group) {
    const material = new T.MeshLambertMaterial()
    function batch(geometry: T.BufferGeometry, parts: Part[]) {
      const mesh = new T.InstancedMesh(geometry, material, parts.length)
      const temp = new T.Object3D()
      parts.forEach(({ at, size, color, angle, tilt }, i) => {
        temp.position.set(...at)
        temp.scale.set(...size)
        temp.rotation.set(tilt ?? 0, angle ?? 0, 0, 'YXZ')
        temp.updateMatrix()
        mesh.setMatrixAt(i, temp.matrix)
        mesh.setColorAt(i, new T.Color(color))
      })
      root.add(mesh)
    }
    batch(new T.CylinderGeometry(1, 1, 1, 48), this.drums)
    batch(new T.BoxGeometry(), this.boxes)
    batch(new T.SphereGeometry(1, 32, 18), this.balls)
  }
}
function shaft(root: T.Group, p: Parts) {
  const profile = levels.map((y, i) => new T.Vector2(radii[i]!, y))
  root.add(new T.Mesh(new T.LatheGeometry(profile, 96), new T.MeshLambertMaterial({ color: ice })))
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32
    let lo = 0
    for (let j = 0; j < 10; j++) {
      const high = Math.min(971, lo + 76 + hash(i, j) * 118)
      if (high <= lo + 12) break
      shell(p, a, [lo, high, i + j])
      lo = high + 1
    }
  }
  p.balls.push({ at: [0, 980, 0], size: [23, 11, 23], color: ivory })
  for (const y of [900, 938, 969]) p.drum([0, y, 0], [radius(y) + 7, 8, radius(y) + 7], ice)
}
function shell(p: Parts, a: number, [lo, hi, seed]: Point) {
  const y = (hi + lo) / 2,
    r = radius(y),
    h = hi - lo,
    w = r * 0.194
  const depth = 3 + hash(seed, 31) * r * 0.16
  const tilt = Math.atan((radius(lo) - radius(hi)) / h)
  const panel = (offset: number, width: number, color: number) => {
    const at = polar(a, r + depth * 0.45 + offset, y)
    p.boxes.push({ at, size: [width, h / Math.cos(tilt), depth], angle: -a, tilt, color })
  }
  panel(0, w, seed % 3 === 0 ? 0xf0f1ee : ivory)
  if (seed % 4 === 0) panel(0.35, w * 0.19, shadow)
  for (let k = 0; k < 3; k++) {
    const y0 = y + (k - 1) * h * 0.26
    const distance = r + depth * 0.96 - (y0 - y) * Math.tan(tilt)
    const slim = hash(seed + k, 9) > 0.45
    if (!slim && k !== 1) continue
    p.boxes.push({
      at: polar(a, distance, y0),
      size: [w * (slim ? 0.09 : 0.27), h * (slim ? 0.074 : 0.23), 1.1],
      angle: -a,
      tilt,
      color: slim ? 0x8797a6 : glass,
    })
  }
}
function shoulders(p: Parts) {
  for (const [a, lo, hi, r] of [
    [-0.7, 188, 281, 24],
    [1.35, 228, 320, 27],
    [-1.42, 339, 421, 21],
    [0.46, 386, 463, 20],
    [-0.18, 495, 588, 15],
    [1.8, 512, 570, 16],
    [-1.74, 667, 729, 12],
    [0.95, 742, 822, 11],
  ] as const) {
    const d = radius(lo) + r * 0.14
    p.drum(polar(a, d, (lo + hi) / 2), [r, hi - lo, r], ivory)
    p.drum(polar(a, d, lo), [r, 3, r], shadow)
    p.drum(polar(a, d, hi), [r * 1.04, 3, r * 1.04], ice)
    for (const delta of [-0.045, 0, 0.045]) {
      p.radial(a + delta, d + r, {
        at: [0, lo + (hi - lo) * 0.62, 0],
        size: [1.6, (hi - lo) * 0.43, 1],
        color: shadow,
      })
    }
  }
}
function platforms(p: Parts) {
  for (const [y, a, r] of [
    [298, 1.53, 39],
    [415, -1.23, 31],
    [540, 0.58, 41],
    [625, 1.78, 34],
    [705, -1.42, 32],
    [770, -0.35, 25],
    [842, 1.23, 24],
    [859, -1.8, 19],
    [925, -0.9, 14],
  ] as const) {
    const d = radius(y) + r * 0.79
    const disk = ([dy, width, h]: Point, color: number) =>
      p.drum(polar(a, d, y + dy), [width, h, width], color)
    disk([-9, r * 0.92, 4], shadow)
    disk([-1, r, 14], ivory)
    disk([1, r + 0.1, 6], glass)
    disk([7, r * 1.03, 3], ice)
    disk([9, r * 0.88, 2], shadow)
    const [x, , z] = polar(a, d, y)
    for (let i = 0; i < 36; i++) {
      const t = (tau * i) / 36
      p.boxes.push({
        at: [x + Math.sin(t) * r, y + 1, z - Math.cos(t) * r],
        size: [1.6, 7, 1.25],
        angle: -t,
        color: ivory,
      })
    }
    for (const delta of [-0.09, 0.09]) {
      const t = a + delta
      p.radial(t, d - r * 0.45, {
        at: [0, y - r * 0.87, 0],
        size: [r * 0.24, r * 2, r * 0.43],
        tilt: -0.67,
        color: shadow,
      })
    }
  }
}
function base(p: Parts) {
  p.drum([0, 5, 0], [174, 10, 174], ice)
  p.drum([0, 13, 0], [166, 7, 166], glass)
  p.drum([0, 18, 0], [172, 4, 172], ivory)
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24
    const h = 46 + hash(j, 3) * 95
    p.drum(polar(a, 117, h / 2), [21, h, 21], j % 3 === 0 ? ice : ivory)
    p.radial(a, 166, { at: [0, 9, 0], size: [6, 19, 6], color: ivory })
    p.radial(a, 138, { at: [0, h * 0.56, 0], size: [3, h * 0.52, 1], color: glass })
  }
  for (const a of [-0.22, 0, 0.22]) {
    p.radial(a, 163, { at: [0, 13, 0], size: [32, 26, 21], color: ivory })
    p.radial(a, 174, { at: [0, 10, 0], size: [25, 20, 2], color: glass })
    p.radial(a, 177, { at: [0, 21, 0], size: [30, 2, 12], color: shadow })
  }
}
function city(p: Parts) {
  p.box([0, -1, 0], [7200, 2, 7200], 0xb4bfcb)
  for (let i = -16; i <= 16; i++) {
    p.box([i * 98, 0.02, 0], [20, 0.03, 3600], 0x758199)
    p.box([0, 0.04, i * 98], [3600, 0.03, 20], 0x758199)
    for (let j = -16; j <= 16; j++) {
      const x = i * 98 + 49,
        z = j * 98 + 49
      if (Math.hypot(x, z) < 245 || (Math.abs(x) < 100 && z < 0)) continue
      const h = 26 + hash(i, j) ** 2 * 154
      const w = 38 + hash(j, i) * 31
      p.box([x, h / 2, z], [w, h, 55], i % 3 ? 0xb5c9d6 : 0xd9d3c5)
      p.box([x, h + 3, z], [w * 0.66, 6, 39], 0x8e9ca9)
      for (let y = 8; y < h - 2; y += 8) p.box([x, y, z], [w + 0.4, 3.8, 55.4], 0x65819a)
    }
  }
  boulevard(p)
}
function boulevard(p: Parts) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const z = -210 - i * 41
      p.drum([side * 17, 7, z], [0.32, 14, 0.32], glass)
      p.box([side * 15, 14, z], [5, 0.4, 0.6], glass)
      p.box([side * 13.4, 13.7, z], [2.4, 0.4, 1], ivory)
      p.box([side * 19.5, 9, z], [4.4, 8, 0.28], i % 2 ? 0xa73f42 : 0x22638b)
      p.box([side * 19.5, 10, z - 0.2], [2, 0.45, 0.2], ivory)
      p.box([side * 19.5, 9, z - 0.2], [1.35, 0.35, 0.2], ivory)
    }
    p.box([side * 47, 0.14, -505], [68, 0.18, 656], 0xd4d3cc)
    for (let i = 0; i < 23; i++) {
      const z = -190 - i * 27,
        x = side * 36
      p.drum([x, 4, z], [0.65, 8, 0.65], 0x615454)
      p.balls.push({ at: [x, 10, z], size: [6, 7, 6], color: i % 3 === 0 ? 0x4a8970 : 0x69a576 })
      p.box([side * 9, 0.11, z], [0.38, 0.05, 12], ivory)
    }
  }
}
function airship(p: Parts) {
  p.balls.push(
    { at: [-231, 570, 120], size: [49, 23, 23], color: 0x26826f },
    { at: [-209, 570, 120], size: [15, 22, 22], color: 0xf0edd5 },
  )
  p.box([-228, 546, 120], [21, 7, 9], 0x465269)
  for (let i = 0; i < 5; i++) p.box([-237 + i * 4, 547, 115], [2.5, 2, 0.8], 0xffe6aa)
  for (let i = 0; i < 5; i++) p.box([-248 + i * 8, 594, 120], [2, 11, 2], glass)
  p.box([-181, 570, 120], [16, 28, 4], glass)
}
export function heavens(scene: T.Scene): Original {
  const root = new T.Group(),
    p = new Parts()
  const sky = heavensSky()
  root.add(sky)
  shaft(root, p)
  shoulders(p)
  platforms(p)
  base(p)
  city(p)
  airship(p)
  p.build(root)
  const sun = new T.DirectionalLight(0xfff1d9, 2.13)
  sun.position.set(1, 0.76, -0.55)
  const ambient = new T.HemisphereLight(0xd4eaff, 0x9cacc9, 1.94)
  scene.add(root, sun, ambient)
  scene.background = new T.Color(0xc8e8f5)
  return {
    source: 'hunter-earth/heavens-arena',
    at: [0, -795, 0],
    extent: 3600,
    look: -0.48,
    accepts: ({ x, z }) => Math.hypot(x, z) > 186 && Math.abs(x) < 78 && z >= -820 && z < 0,
    frame(camera, v) {
      sky.material.uniforms.night!.value = v.darkness ?? Number(!!v.night)
      sky.material.uniforms.mist!.value = v.mist ?? Number(v.rain)
      const fog = scene.fog as T.Fog
      const wet = v.mist ?? Number(v.rain)
      fog.near = 900 - 660 * wet
      fog.far = 3300 - 1650 * wet + v.height
      const t = smooth(12, 1250, v.height)
      camera.position.z = T.MathUtils.lerp(v.z, -195, t)
      sky.position.copy(camera.position)
      camera.rotation.x = T.MathUtils.lerp(
        -v.pitch,
        Math.atan2(455 - v.height, -camera.position.z),
        smooth(2, 18, v.height),
      )
      camera.near = 0.6
      camera.fov = camera.aspect < 0.68 ? 83 : 74
      camera.updateProjectionMatrix()
    },
    dispose() {
      root.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      scene.remove(root, sun, ambient)
    },
  }
}
