import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  type Scene,
} from 'three'
import { market, trades } from './plan'
import { residents } from './crowd'
import { street } from './street'
import { walkable } from './geometry'
import { signage } from './signs'
export function marketSite(scene: Scene, id: number) {
  const shops = market(id)
  if (!shops.length) throw Error('Missing market district')
  const parts = street(shops)
  const root = new Group()
  const geometry = new BoxGeometry(),
    material = new MeshLambertMaterial()
  const mesh = new InstancedMesh(geometry, material, parts.length)
  const matrix = new Matrix4(),
    tint = new Color()
  parts.forEach((b, i) => {
    mesh.setMatrixAt(i, matrix.makeScale(b.w, b.h, b.d).setPosition(b.x, b.y, b.z))
    mesh.setColorAt(i, tint.setHex(b.color))
  })
  root.add(mesh)
  const walkers = residents(root, id)
  const disposeSigns = signage(root, shops)
  const light = new HemisphereLight(0xfff4df, 0xad9890, 1.85)
  const sun = new DirectionalLight(0xffe6bf, 1.95)
  sun.position.set(12, 21, 9)
  scene.background = new Color(0x9cc8dc)
  scene.add(root, light, sun)
  const stops = shops.map((s) => ({
    label: [...trades[s.trade]!] as [string, string],
    x: s.side * 2,
    z: s.z,
    yaw: (s.side * Math.PI) / 2,
    look: 0,
  }))
  stops.unshift({ label: ['Market square', 'Place du marché'], x: 0, z: -17, yaw: 0, look: 0 })
  return {
    source: 'market-' + id,
    at: [0, -17, 0] as [number, number, number],
    extent: 64,
    stops,
    names: ['Simulated market', 'Marché simulé'] as [string, string],
    accepts: walkable(parts),
    frame(
      _camera: unknown,
      eye: { x: number; z: number; marketSeconds?: number; marketActivity?: boolean },
    ) {
      walkers.update(eye.marketSeconds ?? 1, eye, eye.marketActivity)
    },
    dispose() {
      walkers.dispose()
      scene.remove(root, sun, light)
      disposeSigns()
      mesh.dispose()
      material.dispose()
      geometry.dispose()
    },
  }
}
