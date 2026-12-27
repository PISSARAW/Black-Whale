import {
  Color,
  InstancedMesh,
  Matrix4,
  InstancedBufferAttribute,
  PlaneGeometry,
  ShaderMaterial,
  type Scene,
} from 'three'
import { silhouette } from './silhouette'
import { walkerMaterial } from './stride'
import { hash } from '../../nature/field'
import type { Eye } from '../render'
import type { Original } from '../originals'

export type Route = { x: number; z: number; dx: number; dz: number; phase: number }
const coats = [0x903931, 0x354968, 0x496763, 0x926837, 0x534450, 0x896750, 0x30404f, 0x967f70].map(
  (hex) => new Color(hex),
)
function pose(path: Route, time: number) {
  const length = Math.hypot(path.dx, path.dz)
  const phase = (time * 2.6) / length + path.phase
  const t = 0.5 + 0.5 * Math.sin(phase)
  const yaw = Math.atan2(path.dx, path.dz) + Math.PI * (0.5 - 0.5 * Math.tanh(12 * Math.cos(phase)))
  return {
    x: path.x + t * path.dx,
    z: path.z + t * path.dz,
    yaw,
    cycle: t * length * 4.85,
    direction: Math.tanh(12 * Math.cos(phase)),
  }
}
export function pedestrians(scene: Scene, paths: Route[], model: Original) {
  const motion = new InstancedBufferAttribute(new Float32Array(paths.length * 4), 4)
  const jacket = new InstancedBufferAttribute(new Float32Array(paths.length * 3), 3)
  const geometry = silhouette()
  geometry.setAttribute('motion', motion)
  geometry.setAttribute('jacketTint', jacket)
  const mesh = new InstancedMesh(geometry, walkerMaterial(), paths.length)
  mesh.receiveShadow = true
  mesh.name = 'street-pedestrians'
  const shadows = new InstancedMesh(
    new PlaneGeometry(2.85, 2.85).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms: { sun: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 p;
        uniform float sun;
        void main(){
          float feet=1.-smoothstep(.0,1.,length(p*vec2(2.4,3.8)));
          vec2 axis=vec2(dot(p,vec2(-.707,-.707)),dot(p,vec2(.707,-.707)));
          float shade=1.-smoothstep(.58,1.,length((axis-vec2(.44,0.))*vec2(1.95,4.7)));
          gl_FragColor=vec4(.018,.021,.027,.58*feet+.34*shade*sun);
        }`,
    }),
    paths.length,
  )
  mesh.frustumCulled = shadows.frustumCulled = false
  scene.add(mesh, shadows)
  const base = new Matrix4(),
    m = new Matrix4(),
    scale = new Matrix4()
  let n = 0
  function draw(path: Route, i: number, v: Eye) {
    const { x, z, yaw, cycle, direction } = pose(path, v.seconds ?? 0)
    const distance = Math.hypot(x - v.x, z - v.z)
    if (distance > 95 || distance < 0.56) return
    const y = model.floor?.({ x, z }) ?? 0
    const h = 0.93 + 0.14 * hash(i, 29)
    shadows.setMatrixAt(shadows.count++, m.makeTranslation(x, y + 0.045, z))
    base
      .makeRotationY(yaw)
      .multiply(scale.makeScale(h, h, h))
      .setPosition(x, y + 0.015, z)
    mesh.setMatrixAt(n, base)
    const color = coats[i % coats.length]!
    jacket.setXYZ(n, color.r, color.g, color.b)
    motion.setXYZW(
      n++,
      Math.sin(cycle) * direction,
      Math.cos(cycle) * Math.abs(direction),
      i,
      [0.05, 0.012, 0.2, 0.0][i % 4]!,
    )
  }
  return {
    frame(v: Eye) {
      shadows.material.uniforms.sun!.value =
        (1 - (v.darkness ?? Number(!!v.night))) * (1 - (v.mist ?? Number(!!v.rain)))
      n = shadows.count = 0
      if (v.height < 95 && !v.inside) paths.forEach((path, i) => draw(path, i, v))
      mesh.count = n
      mesh.instanceMatrix.needsUpdate = shadows.instanceMatrix.needsUpdate = true
      motion.needsUpdate = jacket.needsUpdate = true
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
