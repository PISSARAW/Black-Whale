import { InstancedMesh, Mesh, type Scene, type Object3D } from 'three'
import { profile } from './profiles'
import { district } from './plan'
import type { Eye } from '../render'
import { circulation } from './traffic'

function release(root: Object3D) {
  root.removeFromParent()
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return
    if (o instanceof InstancedMesh) o.dispose()
    o.geometry.dispose()
    o.material.dispose()
  })
}
export function neighborhood(scene: Scene, id: number) {
  const c = profile(id)
  if (!c) return
  const p = district(c)
  const { root } = p
  root.name = 'city-blocks-' + id
  const traffic = circulation(root, c)
  // Move the existing outer hills beyond the last row of houses.
  const valleys: Object3D[] = []
  scene.traverse((o) => {
    if (o.name === 'earth-valley') {
      valleys.push(o)
      o.scale.set(4, 1, 4)
    }
  })
  root.traverse((o) => {
    if (o instanceof InstancedMesh) {
      o.receiveShadow = true
      o.castShadow = o.name !== 'city-traffic'
    }
  })
  scene.add(root)
  return {
    frame(v: Eye) {
      root.visible = !(id === 65 && v.x > 150 && v.height < 5)
      p.night.value = v.darkness ?? Number(!!v.night)
      traffic?.(v.seconds ?? 0, p.night.value)
    },
    dispose() {
      for (const valley of valleys) valley.scale.set(1, 1, 1)
      release(root)
    },
  }
}
