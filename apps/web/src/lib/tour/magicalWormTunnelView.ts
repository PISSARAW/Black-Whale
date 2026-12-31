import type * as Three from 'three'
import { buildWormPortal } from '@black-whale/scene-kit/tour/apparitionPortalView'
import { floorOf, type TierPlan } from './blueprint'
import { buildMagicalWormTunnel } from './magicalWormTunnel'

export const MAGICAL_WORM_TUNNEL = 'magical-worm-tunnel'

export function buildMagicalWormTunnelDetails(options: {
  THREE: typeof Three
  plan: TierPlan
  spaceId: string
  reveal: boolean
}): Three.Group | null {
  if (options.reveal || options.spaceId !== MAGICAL_WORM_TUNNEL) return null
  const { THREE, plan } = options
  const space = plan.spaces.find(({ id }) => id === MAGICAL_WORM_TUNNEL)
  if (!space) return null
  const floor = floorOf(space, plan.tier)
  const root = buildMagicalWormTunnel(THREE, {
    width: 2.45,
    height: 2.85,
    length: 6.75,
    capped: true,
  })
  root.position.set(0, floor + 1.005, 0.05)
  const door = new THREE.Group()
  door.position.set(0, 0.095, -6.72)
  buildWormPortal(
    {
      id: 'magical-worm-return-door',
      kind: 'portal',
      stage: 1,
      spaceId: space.id,
      tierId: space.tierId,
      at: [0, -6.67],
      y: floor + 1.1,
      size: 2.0,
      colour: 0xae8363,
      hidden: false,
    },
    {
      THREE,
      root: door,
      glow: (color) => new THREE.MeshBasicMaterial({ color }),
    },
  )
  root.add(door)
  return root
}
