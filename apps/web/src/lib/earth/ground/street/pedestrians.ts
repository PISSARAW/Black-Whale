import {
  Color,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  type Scene,
} from 'three'
import { hash } from '../../nature/field'
import type { Eye } from '../render'
import type { Original } from '../originals'

export type Route = { x: number; z: number; dx: number; dz: number; phase: number }
type Point = [number, number, number]
type Part = (at: Point, size: Point, ...paint: [color: number, tilt?: number]) => void

function figure(part: Part, i: number, cycle: number) {
  const coat = [0x903931, 0x354968, 0x496763, 0x926837, 0x534450, 0x896750][i % 6]!
  const skin = [0xc78e6a, 0x915c42, 0xe3b48e][i % 3]!
  const pants = i % 2 ? 0x303743 : 0x443938
  const hair = i % 4 ? 0x281e1b : 0x573525
  const rise = 0.026 * Math.abs(Math.sin(cycle))
  part([0, 1.12 + rise, 0], [0.44, 0.68, 0.31], coat)
  part([0, 0.9 + rise, 0], [0.385, 0.31, 0.29], pants)
  part([0, 1.42 + rise, 0.019], [0.143, 0.21, 0.15], skin)
  part([0, 1.57 + rise, 0.025], [0.214, 0.274, 0.224], skin)
  part([0, 1.64 + rise, -0.009], [0.23, 0.2, 0.24], hair)
  part([0, 1.57 + rise, -0.058], [0.218, 0.185, 0.135], hair)
  if (i % 3 === 1) part([0, 1.19 + rise, -0.149], [0.34, 0.455, 0.195], 0x483424)
  for (const s of [-1, 1]) {
    const swing = s * 0.25 * Math.sin(cycle)
    const lift = 0.108 * Math.max(0, s * Math.cos(cycle))
    const knee = 0.5 * swing + lift
    part([s * 0.098, 0.669 + rise, knee / 2], [0.185, 0.55, 0.194], pants, -Math.atan2(knee, 0.42))
    part(
      [s * 0.098, 0.275 + lift, (swing + knee) / 2],
      [0.142, 0.49 - lift * 0.5, 0.162],
      pants,
      Math.atan2(knee - swing, 0.38),
    )
    part([s * 0.098, 0.067 + lift, swing + 0.045], [0.151, 0.13, 0.282], 0x211e21)
    part([s * 0.221, 1.195 + rise, -swing * 0.28], [0.136, 0.385, 0.157], coat, swing * 1.7)
    part(
      [s * 0.225, 0.927 + rise, 0.054 - swing * 0.78],
      [0.111, 0.326, 0.128],
      coat,
      swing * 1.55 - 0.33,
    )
    part([s * 0.225, 0.779 + rise, 0.11 - swing], [0.091, 0.16, 0.106], skin)
  }
}
function pose(path: Route, time: number) {
  const length = Math.hypot(path.dx, path.dz)
  const phase = (time * 2.6) / length + path.phase
  const t = 0.5 + 0.5 * Math.sin(phase)
  const yaw = Math.atan2(path.dx, path.dz) + Math.PI * (0.5 - 0.5 * Math.tanh(12 * Math.cos(phase)))
  return { x: path.x + t * path.dx, z: path.z + t * path.dz, yaw, cycle: t * length * 4.85 }
}
export function pedestrians(scene: Scene, paths: Route[], model: Original) {
  const mesh = new InstancedMesh(
    new SphereGeometry(0.5, 10, 8),
    new MeshLambertMaterial(),
    paths.length * 19,
  )
  const shadows = new InstancedMesh(
    new PlaneGeometry(1.35, 0.76).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p; void main(){gl_FragColor=vec4(.02,.015,.013,.48*(1.-smoothstep(.0,1.,length(p))));}',
    }),
    paths.length,
  )
  mesh.frustumCulled = shadows.frustumCulled = false
  scene.add(mesh, shadows)
  const base = new Matrix4(),
    m = new Matrix4(),
    tint = new Color(),
    scale = new Matrix4()
  let n = 0
  const part: Part = (at, size, ...[color, tilt = 0]) => {
    m.makeRotationX(tilt)
      .multiply(scale.makeScale(...size))
      .setPosition(...at)
      .premultiply(base)
    mesh.setMatrixAt(n, m)
    mesh.setColorAt(n++, tint.set(color))
  }
  function draw(path: Route, i: number, v: Eye) {
    const { x, z, yaw, cycle } = pose(path, v.seconds ?? 0)
    const distance = Math.hypot(x - v.x, z - v.z)
    if (distance > 95 || distance < 0.56) return
    const y = model.floor?.({ x, z }) ?? 0
    const h = 0.93 + 0.14 * hash(i, 29)
    shadows.setMatrixAt(shadows.count++, m.makeTranslation(x, y + 0.045, z))
    base
      .makeRotationY(yaw)
      .multiply(scale.makeScale(h, h, h))
      .setPosition(x, y + 0.015, z)
    figure(part, i, cycle)
  }
  return {
    frame(v: Eye) {
      n = shadows.count = 0
      if (v.height < 95 && !v.inside) paths.forEach((path, i) => draw(path, i, v))
      mesh.count = n
      mesh.instanceMatrix.needsUpdate = shadows.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    },
    dispose() {
      for (const batch of [mesh, shadows]) {
        batch.removeFromParent()
        batch.geometry.dispose()
        batch.material.dispose()
        batch.dispose()
      }
    },
  }
}
