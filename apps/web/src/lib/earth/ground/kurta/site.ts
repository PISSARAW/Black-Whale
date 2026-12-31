import { Group, Color, DirectionalLight, HemisphereLight, InstancedMesh, type Scene } from 'three'
import { disposeBanquetDetails } from '../../../tour/banquetDetailBuilder'
import { SetBuilder } from '$lib/scenery/kurta/scenery'
import type { Original, ViewStop } from '../originals'
import { lukso } from './lukso'
import { village } from './village'
import { nancha } from './nancha'
import { council } from './study'
export type Layout = Pick<Original, 'source' | 'extent' | 'accepts' | 'floor' | 'frame'> & {
  stops: ViewStop[]
}

function canopy(root: Group) {
  const b = new SetBuilder()
  b.block(0x58613b, [0, -0.92, 0], { size: [400, 0.8, 400] })
  for (let i = 0; i < 325; i++) {
    const a = i * 2.4,
      r = 24 + 55 * b.rand(),
      x = r * Math.sin(a),
      z = r * Math.cos(a),
      h = 7 + b.rand() * 12
    b.stone([0x405637, 0x495d36, 0x667847, 0x394d34][i % 4]!, [x, h / 2 - 1, z], {
      size: [6, h / 2 + 2, 6],
      detail: 1,
    })
  }
  b.mount(root, 'Lukso · couvert forestier')
}
export function kurta(scene: Scene, id: number): Original {
  const root = new Group()
  const build = id === 63 ? lukso : id === 64 ? village : id === 65 ? nancha : council
  const layout = build(root)
  if (id === 63 || id === 64) canopy(root)
  scene.background = new Color(id === 131 ? 0x46352c : id === 65 ? 0xb7d2dc : 0xb6c4ac)
  const sun = new DirectionalLight(0xffe6bc, 2.1)
  sun.position.set(-14, 22, 10)
  const sky = new HemisphereLight(0xfff4db, 0x737056, 1.7)
  scene.add(root, sun, sky)
  const start = layout.stops[0]!
  return {
    ...layout,
    source: 'tome-0/' + layout.source,
    at: [start.x, start.z, start.yaw],
    look: start.look,
    frame(camera, v) {
      if (id !== 131) {
        const t = Math.min(1, Math.max(0, (v.height - 3) / 10))
        camera.rotation.x = -v.pitch * (1 - t) - 0.84 * t
        camera.position.z -= Math.cos(v.yaw) * t * 5
        camera.position.x -= Math.sin(v.yaw) * t * 5
      }
      layout.frame?.(camera, v)
    },
    dispose() {
      scene.remove(sun, sky)
      root.traverse((o) => {
        if (o instanceof InstancedMesh) o.dispose()
      })
      disposeBanquetDetails(root)
    },
  }
}
