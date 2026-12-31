import { buildPlayableChamber } from '@black-whale/island-kit/three/atlasPlaces/salle-eta'
import { guideSign } from '@black-whale/island-kit/three/props'
import type { Ground, Space } from './space'

export function buildEtaRoom(space: Space, at: Ground) {
  const scale = 0.71
  const chamber = buildPlayableChamber()
  chamber.scale.setScalar(scale)
  chamber.position.set(at.x, 0, at.z)
  space.root.add(chamber)

  for (let angle = -3.48; angle < 0.25; angle += 0.12) {
    space.barriers.push({
      x: at.x + Math.cos(angle) * 5.67 * scale,
      z: at.z + Math.sin(angle) * 5.67 * scale,
      width: 0.45,
      depth: 0.45,
    })
  }
  space.barriers.push({ ...at, width: 1.94, depth: 1.7 })
  space.prop({ color: '#b0b3a5', size: [1.4, 0.035, 2.45], at: [at.x, 0.024, at.z + 4.95] })
  for (const x of [-0.82, 0.82]) {
    space.prop({
      color: '#677274',
      size: [0.17, 1.24, 2.45],
      at: [at.x + x, 0.62, at.z + 4.95],
      blocks: true,
    })
  }
  const sign = guideSign({ label: 'Salle d’Eta', arrow: '↑', width: 1.8 })
  sign.position.set(at.x + 1.23, 0, at.z + 6.05)
  space.root.add(sign)
}
