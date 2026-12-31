import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanProfile } from '@black-whale/scene-kit/tour/humanProfiles'

const spectators = [
  { at: [-101.25, 89.2], size: 0.44, heading: 2.37, jacket: 0x384950 },
  { at: [-98.9, 88.4], size: 0.4, heading: 2.49, jacket: 0x6a483d },
  { at: [-99.86, 85.65], size: 0.41, heading: 2.43, jacket: 0x38454d },
  { at: [-102.1, 86.9], size: 0.43, heading: 2.24, jacket: 0x545e52 },
  { at: [-97.3, 83.8], size: 0.42, heading: 2.43, jacket: 0x264653 },
] as const

export function portWitness() {
  const group = new THREE.Group()
  group.visible = false
  const figures = spectators.map(({ at: [x, z], size, heading, jacket }, index) => {
    const id = `kakin-quay-spectator-${index}`
    const seen: HumanLook = {
      id,
      kind: 'avatar',
      spaceId: 'kakin-departure-festival',
      tierId: 'tier-1',
      at: [x, z],
      y: 1.1,
      size,
      colour: jacket,
      stage: 0,
      hidden: false,
      human: { role: 'witness', identity: id, pose: 'idle', aura: 'none', dress: 'civilian' },
    }
    const { root, animate } = buildHumanFigure({
      THREE,
      glow: (colour, opacity) =>
        new THREE.MeshBasicMaterial({ color: colour, opacity, transparent: opacity < 1 }),
      seen,
      profile: { ...humanProfile(seen), jacket },
    })
    root.position.set(x, 1.1, z)
    group.add(root)
    return { root, animate, heading }
  })

  function update(time: number) {
    figures.forEach(({ root, animate, heading }, i) => {
      root.rotation.y = heading + 0.11 * Math.sin(time * 1.1 + i * 1.4)
      animate(time + i * 0.37, 'idle')
    })
  }
  return { group, update }
}
