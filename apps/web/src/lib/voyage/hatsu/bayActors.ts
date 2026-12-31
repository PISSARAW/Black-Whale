import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import type { BayEntity } from './bayEntities'

const outfits = {
  pilot: { at: [1.63, 0.77, -0.04], role: 'guard', identity: 'babimyna', onBoat: true },
  crew: { at: [-3.32, 0.36, -4.06], role: 'guard', identity: 'bill', onBoat: false },
  relief: { at: [-0.96, 0.36, -5.07], role: 'hunter', identity: 'biscuit-krueger', onBoat: false },
  officer: { at: [1.53, 0.36, -5.21], role: 'guard', identity: 'sakata', onBoat: false },
  lookout: { at: [2.01, 0.36, -3.35], role: 'hunter', identity: 'melody', onBoat: false },
} as const

export function bayActor(id: BayEntity) {
  const spec = outfits[id as keyof typeof outfits]
  if (!spec) return undefined
  const seen: HumanLook = {
    id,
    kind: 'avatar',
    at: [0, 0],
    colour: 0xffffff,
    spaceId: 'launch-bay',
    tierId: 'tier-1',
    y: 0,
    size: 0.42,
    stage: 0,
    hidden: false,
    human: { role: spec.role, identity: spec.identity, pose: 'idle', aura: 'none' },
  }
  const glow = (color: number, opacity: number) =>
    new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })
  const { root } = buildHumanFigure({ THREE, seen, glow })
  const [x, y, z] = spec.at
  root.position.set(x, y, z)
  root.rotation.y = Math.PI * 0.28
  return { root, onBoat: spec.onBoat }
}
