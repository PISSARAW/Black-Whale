import { nearby } from '../nearby'
import * as T from 'three'
import { heavensSky } from '../heavensSky'
import type { Original } from '../originals'
import { coast, elevation, pond, surface, water, trail } from './land'
import { Scenery } from './shapes'
import { village } from './village'
import { forest } from './forest'

const starts: Record<number, [string, number, number, number, number]> = {
  14: ['cape', -44, -65, 1.02, 0.29],
  15: ['harbour', 0, -58, Math.PI, 0.07],
  16: ['mito', -5, -36, -0.31, -0.23],
  17: ['forest', trail(-7), -7, 0.4, -0.14],
  18: ['pond', 14, 12.6, 0, -0.045],
}
export function whaleIsland(scene: T.Scene, id: number): Original {
  const [name, x, z, yaw, look] = starts[id]!
  const group = new T.Group(),
    p = new Scenery()
  village(p)
  forest(p)
  const obstacles = p.barriers
  const updateDetail = nearby(group, p)
  p.build(group)
  const sky = heavensSky(),
    sea = water(false),
    lake = water(true)
  const ground = surface()
  ground.receiveShadow = true
  group.add(ground, sea, lake, sky)
  const sun = new T.DirectionalLight(0xffefd1, 2.1)

  scene.background = new T.Color(0xc3e6ee)
  // The island is static. Bake the directional shadow once per visit.
  sun.castShadow = true
  sun.position.set(65, 105, -58)
  Object.assign(sun.shadow.camera, {
    left: -78,
    right: 78,
    top: 84,
    bottom: -84,
    near: 1,
    far: 260,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.073
  sun.shadow.bias = -0.0002
  group.traverse((o) => {
    if (o instanceof T.InstancedMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })

  const ambient = new T.HemisphereLight(0xfff9ee, 0x88a16d, 1.65)
  scene.add(group, ambient, sun)
  const pier = (a: number, b: number) => Math.abs(a) < 2.13 && b <= -54 && b >= -80.8
  return {
    source: 'whale-island/' + name,
    at: [x, z, yaw],
    look,
    extent: 320,
    floor: ({ x, z }) => (pier(x, z) ? 0.85 : elevation(x, z)),
    accepts: ({ x, z }) =>
      (pier(x, z) || (coast(x, z) > 0.056 && pond(x, z) > 11.9)) &&
      !obstacles.some((b) => Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d),
    frame(camera, v) {
      updateDetail(v)
      const fov = camera.aspect < 0.72 ? 91 : 65
      if (camera.fov !== fov) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
      sky.position.copy(camera.position)
      const dark = v.darkness ?? Number(!!v.night),
        wet = v.mist ?? Number(v.rain)
      sun.shadow.intensity = 0.86 - 0.45 * wet
      sun.shadow.radius = 2 + 2.4 * wet
      sky.material.uniforms.night!.value = dark
      sky.material.uniforms.mist!.value = wet
      for (const m of [sea, lake])
        m.material.uniforms.light!.value = (1 - 0.22 * wet) * (1 - dark) + 0.28 * dark
      const fog = scene.fog as T.Fog
      fog.near = v.height + 9
      fog.far = v.height * 2 + 205 - 152 * wet
    },
    dispose() {
      const materials = new Set<T.Material>()
      group.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          materials.add(o.material)
        }
      })
      materials.forEach((m) => m.dispose())
      sun.shadow.dispose()
      scene.remove(group, sun, ambient)
    },
  }
}
