import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type Point = [number, number, number]
export const ink = 0x18263c
export const steel = 0x82919c
export const ivory = 0xf1e8cd
export const brass = 0xe9a154
const palettes = new Map<string, T.MeshStandardMaterial>()

export function material(color: number, metalness = 0, emissive = 0) {
  const key = [color, metalness, emissive].join('/')
  let result = palettes.get(key)
  if (!result) {
    result = new T.MeshStandardMaterial({
      color,
      metalness,
      roughness: metalness ? 0.39 : 0.72,
      emissive: emissive ? color : 0,
      emissiveIntensity: emissive,
    })
    palettes.set(key, result)
  }
  return result
}

export function group(name: string, parent?: T.Object3D, at: Point = [0, 0, 0]) {
  const part = new T.Group()
  part.name = name
  part.position.set(...at)
  parent?.add(part)
  return part
}

export function mesh(
  parent: T.Object3D,
  name: string,
  geometry: T.BufferGeometry,
  color: number,
  at: Point = [0, 0, 0],
  metal = 0,
  glow = 0,
) {
  const part = new T.Mesh(geometry, material(color, metal, glow))
  part.name = name
  part.position.set(...at)
  parent.add(part)
  return part
}

export function box(
  parent: T.Object3D,
  name: string,
  size: Point,
  at: Point,
  color: number,
  radius = 0.025,
  metal = 0,
) {
  return mesh(
    parent,
    name,
    new RoundedBoxGeometry(...size, 2, Math.min(radius, ...size.map((d) => d * 0.48))),
    color,
    at,
    metal,
  )
}

export function oval(
  parent: T.Object3D,
  name: string,
  radii: Point,
  at: Point,
  color: number,
  metal = 0,
) {
  const part = mesh(parent, name, new T.SphereGeometry(1, 24, 16), color, at, metal)
  part.scale.set(...radii)
  return part
}

export function tube(
  parent: T.Object3D,
  name: string,
  a: Point,
  b: Point,
  ra: number,
  rb: number,
  color: number,
  sides = 14,
) {
  const direction = new T.Vector3(...b).sub(new T.Vector3(...a))
  const center = new T.Vector3(...a).addScaledVector(direction, 0.5)
  const part = mesh(
    parent,
    name,
    new T.CylinderGeometry(rb, ra, direction.length(), sides),
    color,
    [center.x, center.y, center.z],
    0.18,
  )
  part.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize())
  return part
}

export function torus(
  parent: T.Object3D,
  name: string,
  major: number,
  minor: number,
  at: Point,
  color: number,
  metal = 0.35,
  glow = 0,
) {
  return mesh(parent, name, new T.TorusGeometry(major, minor, 9, 36), color, at, metal, glow)
}

export function cable(
  parent: T.Object3D,
  name: string,
  points: Point[],
  radius: number,
  color: number,
) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  return mesh(parent, name, new T.TubeGeometry(curve, 22, radius, 8, false), color, [0, 0, 0], 0.25)
}

export function panel(
  parent: T.Object3D,
  name: string,
  points: [number, number][],
  depth: number,
  color: number,
  at: Point = [0, 0, 0],
  bevel = 0.009,
) {
  const outline = new T.Shape()
  outline.moveTo(...points[0])
  for (const point of points.slice(1)) outline.lineTo(...point)
  outline.closePath()
  return mesh(
    parent,
    name,
    new T.ExtrudeGeometry(outline, {
      depth,
      steps: 1,
      bevelEnabled: bevel > 0,
      bevelSegments: 2,
      bevelSize: bevel,
      bevelThickness: bevel,
    }),
    color,
    at,
    0.17,
  )
}

export function grounded(root: T.Object3D) {
  const bounds = new T.Box3().setFromObject(root, true)
  root.position.y -= bounds.min.y
  root.updateMatrixWorld(true)
  return root
}
