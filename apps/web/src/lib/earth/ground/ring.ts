import { Color, FogExp2, InstancedMesh, Mesh, type Scene } from 'three'
import { makeSet, ringWidth, ringDepth } from '../../../../demos/hisoka-chrollo-master/set'
import type { Original } from './originals'

// The film's intact set, before the crowd and seating change during the fight.
export function ring(scene: Scene): Original {
  const { root } = makeSet(351)
  scene.background = new Color(0x222330)
  scene.add(root)
  const fog = new FogExp2(0x252633, 0.006)
  return {
    indoor: true,
    source: 'hisoka-chrollo-master/arena',
    at: [-5.8, -3.1, 0.85],
    extent: 13,
    look: 0.08,
    accepts: ({ x, z }) => Math.abs(x) < ringWidth / 2 - 0.2 && Math.abs(z) < ringDepth / 2 - 0.2,
    frame(_, v) {
      fog.density = 0.006 + 0.034 * (v.mist ?? Number(v.rain))
      scene.fog = fog
    },
    dispose() {
      const geometry = new Set<Mesh['geometry']>()
      root.traverse((o) => {
        if (o instanceof InstancedMesh) o.dispose()
        if (o instanceof Mesh) geometry.add(o.geometry)
      })
      for (const g of geometry) g.dispose()
      root.removeFromParent()
    },
  }
}
