import { sceneryBox, type FightScenery, type SceneryKit } from '@black-whale/clash/stageKit'

export function buildShisoPrairie(kit: SceneryKit): FightScenery {
  const { THREE, geometry, glow } = kit
  const root = new THREE.Group()
  const ground = new THREE.Mesh(geometry(new THREE.PlaneGeometry(90, 75)), glow(0x77944b, 1))
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, -0.035, -24)
  root.add(ground)

  const clearing = new THREE.Mesh(geometry(new THREE.CircleGeometry(1, 64)), glow(0x9ea063, 1))
  clearing.rotation.x = -Math.PI / 2
  clearing.scale.set(8.8, 2.25, 1)
  clearing.position.y = -0.028
  root.add(clearing)

  const sky = new THREE.Mesh(geometry(new THREE.PlaneGeometry(100, 50)), glow(0xb7dce5, 1))
  sky.position.set(0, 15, -45)
  root.add(sky)

  const hill = geometry(new THREE.SphereGeometry(1, 16, 8))
  for (const [x, z, width, height, colour] of [
    [-16, -24, 13, 3.5, 0x7d9a64],
    [1, -30, 17, 5, 0x8eaa77],
    [18, -22, 12, 4, 0x6f925b],
  ]) {
    const slope = new THREE.Mesh(hill, glow(colour, 1))
    slope.position.set(x, -0.5, z)
    slope.scale.set(width, height, 5)
    root.add(slope)
  }

  const foliage = geometry(new THREE.IcosahedronGeometry(1, 1))
  for (const [x, z, scale] of [
    [-8, -5, 1.1],
    [-11, -7, 1.4],
    [8, -7, 1.3],
    [12, -9, 1.7],
    [-4, -13, 1],
  ]) {
    root.add(
      sceneryBox(kit, {
        size: [0.19, scale * 1.8, 0.19],
        at: [x, scale * 0.9, z],
        colour: 0x5d4934,
      }),
    )
    const crown = new THREE.Mesh(foliage, glow(0x486439, 1))
    crown.position.set(x, scale * 2, z)
    crown.scale.set(scale, scale * 1.22, scale)
    root.add(crown)
  }

  return {
    root,
    fog: { kind: 'linear', colour: 0xb7dce5, near: 15, far: 52 },
    cameraFar: 75,
    clipped: false,
    dispose: () => undefined,
  }
}
