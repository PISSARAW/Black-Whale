import { nearby } from './nearby'
import * as T from 'three'
import type { Original } from './originals'
import type { Eye } from './render'
import { heavensSky } from './heavensSky'
import type { SetPiece } from './exam/kit'

type View = Pick<Original, 'source' | 'at' | 'look' | 'extent'> & {
  overcast?: boolean
  fovWide?: number
  onFrame?: (eye: Eye) => void
}

export function sceneryView(scene: T.Scene, p: SetPiece, options: View): Original {
  const { source, at, look, extent, overcast = false, fovWide = 67, onFrame } = options
  const { root, barriers, limit, floor, indoor, mist } = p
  const updateDetail = nearby(root, p)
  p.build(root)
  const atmosphere = root.children.filter(
    (o): o is T.Mesh<T.BufferGeometry, T.ShaderMaterial> =>
      o instanceof T.Mesh && o.material instanceof T.ShaderMaterial && !!o.material.uniforms.light,
  )
  const sky = heavensSky()
  root.add(sky)
  scene.background = new T.Color(p.sky)
  const sun = new T.DirectionalLight(0xffefd6, indoor ? 1 : 2.08)
  sun.position.set(45, 82, -46)
  const fill = new T.HemisphereLight(0xfff8ec, 0xb0a494, indoor ? 2.16 : 1.55)
  if (!indoor) shadows(root, sun)
  scene.add(root, sun, fill)
  return {
    source,
    indoor,
    at,
    look,
    extent,
    floor: ({ x, z }) => floor(x, z),
    accepts: ({ x, z }) =>
      limit(x, z) && !barriers.some((b) => Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d),
    frame(camera, v) {
      updateDetail(v)
      onFrame?.(v)
      const fov = camera.aspect < 0.72 ? 94 : fovWide
      if (camera.fov !== fov) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
      const dark = v.darkness ?? Number(!!v.night),
        wet = v.mist ?? Number(v.rain)
      sun.shadow.intensity = 0.84 - 0.48 * wet
      sun.shadow.radius = 2.25 + 2.2 * wet
      for (const o of atmosphere)
        o.material.uniforms.light!.value = (1 - 0.22 * wet) * (1 - dark) + 0.28 * dark
      sky.position.copy(camera.position)
      sky.material.uniforms.night!.value = dark
      sky.material.uniforms.mist!.value = overcast ? 1 : wet
      const fog = scene.fog as T.Fog
      fog.near = overcast ? 2 : Math.max(7, v.height)
      fog.far = v.height * 1.6 + mist * (1 - 0.49 * wet)
    },
    dispose() {
      const materials = new Set<T.Material>()
      root.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          if (Array.isArray(o.material)) o.material.forEach((m) => materials.add(m))
          else materials.add(o.material)
        }
      })
      for (const m of materials) {
        if (m instanceof T.MeshBasicMaterial) m.map?.dispose()
        m.dispose()
      }
      sun.shadow.dispose()
      scene.remove(root, sun, fill)
    },
  }
}
function shadows(root: T.Group, sun: T.DirectionalLight) {
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -58,
    right: 58,
    top: 60,
    bottom: -60,
    near: 1,
    far: 240,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.radius = 2.25
  sun.shadow.normalBias = 0.045
  sun.shadow.bias = -0.0002
  root.traverse((o) => {
    if (o instanceof T.InstancedMesh) {
      o.castShadow = o.name !== 'continental-avenue'
      o.receiveShadow = true
    }
  })
}
