import * as T from 'three'
import type { Original } from '../originals'
import { heavensSky } from '../heavensSky'
import { SetPiece } from './kit'
import { harbour, cedar, quiz } from './journey'
import { zaban, station } from './streets'
import { tunnel, hotel, tower } from './trials'
import { swamp, park, split, zevil } from './wild'

// Local metres, with travel distances shortened. Entries follow the Hunterpedia
// manga and anime frame sets in views/catalogue.json (he-019 through he-033).
type Entry = [string, (p: SetPiece, id: number) => void, number, number, number, number, number]
const sites: Record<number, Entry> = {
  19: ['dolle', harbour, 0, -32, 0, -0.13, 155],
  20: ['cedar', cedar, 0, -34, 0, -0.33, 155],
  21: ['quiz', quiz, 0, -9, 0, -0.08, 85],
  22: ['kiriko', cedar, 2, -6, -0.19, -0.18, 98],
  23: ['zaban', zaban, 0, -29, 0, -0.16, 165],
  24: ['restaurant', zaban, 0, 6, 0, -0.03, 13],
  25: ['tunnel', tunnel, 0, -36, 0, -0.09, 12],
  26: ['milsy', swamp, -1.8, -17, 0.04, -0.06, 110],
  27: ['visca', park, 0, -18, 0, -0.09, 130],
  28: ['mafutatsu', split, 0, -4.25, 0, 0.53, 170],
  29: ['trick-tower', tower, 0, -40, 0, -0.51, 180],
  30: ['zevil', zevil, 0, -24, 0, -0.07, 195],
  31: ['hotel', hotel, 0, -13, 0, -0.1, 14],
  32: ['beeskafmarro', station, 1.6, -21, -0.02, -0.13, 148],
  33: ['diksakura', station, 0, 6, 0, -0.03, 12],
}
export function examSite(scene: T.Scene, id: number): Original {
  const [name, build, x, z, yaw, look, extent] = sites[id]!
  const p = new SetPiece()
  build(p, id)
  const { root, barriers, limit, floor, indoor, mist } = p
  p.build(root)
  const water = root.children.filter(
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
    source: 'hunter-exam/' + name,
    at: [x, z, yaw],
    look,
    extent,
    floor: ({ x, z }) => floor(x, z),
    accepts: ({ x, z }) =>
      limit(x, z) && !barriers.some((b) => Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d),
    frame(camera, v) {
      const fov = camera.aspect < 0.72 ? 94 : id === 29 ? 74 : 67
      if (camera.fov !== fov) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
      for (const o of water) o.material.uniforms.light!.value = v.night ? 0.28 : v.rain ? 0.78 : 1
      sky.position.copy(camera.position)
      sky.material.uniforms.night!.value = Number(!!v.night)
      sky.material.uniforms.mist!.value = Number(v.rain || id === 26)
      const fog = scene.fog as T.Fog
      fog.near = id === 26 ? 2 : Math.max(7, v.height)
      fog.far = v.height * 1.6 + (v.rain ? mist * 0.51 : mist)
    },
    dispose() {
      const materials = new Set<T.Material>()
      root.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          materials.add(o.material)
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
  sun.shadow.normalBias = 0.06
  sun.shadow.bias = -0.0002
  root.traverse((o) => {
    if (o instanceof T.InstancedMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
}
