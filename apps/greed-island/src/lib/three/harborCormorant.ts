import { RingGeometry, Mesh, MeshBasicMaterial } from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

function cormorantWing(side: number) {
  const wing = atlasKit()
  wing.root.position.set(side * 0.11, 0.31, 0.015)
  wing.ovoid('#343f42', [0.226, 0.032, 0.105], { at: [side * 0.167, 0, -0.07] })
  wing.ovoid('#232b32', [0.197, 0.022, 0.07], { at: [side * 0.433, -0.006, -0.12] }).rotation.y =
    side * 0.28
  for (let i = 0; i < 4; i++)
    wing.ovoid('#465156', [0.16 - i * 0.019, 0.018, 0.022], {
      at: [side * (0.32 + i * 0.029), 0.02, -0.135 + i * 0.026],
    })
  return wing.root
}

export function harborCormorant(index: number) {
  const bird = atlasKit()
  const neck = atlasKit()
  const plumage = index === 0 ? '#343f41' : '#465052'
  bird.root.name = 'Cormoran du port de sortie'
  bird.ovoid(plumage, [0.129, 0.143, 0.251], { at: [0, 0.265, -0.033] })
  bird.ovoid('#2d363d', [0.082, 0.051, 0.168], { at: [0, 0.226, -0.256] }).rotation.x = 0.2
  neck.root.position.set(0, 0.31, 0.105)
  neck.ovoid(plumage, [0.067, 0.161, 0.078], { at: [0, 0.103, 0.033] }).rotation.x = 0.27
  neck.ovoid('#353d40', [0.069, 0.071, 0.111], { at: [0, 0.242, 0.093] })
  neck.ovoid('#c49762', [0.048, 0.039, 0.075], { at: [0, 0.207, 0.159], angular: true })
  neck.ovoid('#687477', [0.023, 0.018, 0.112], { at: [0, 0.227, 0.243], angular: true })
  neck.ovoid('#5a6668', [0.015, 0.025, 0.022], { at: [0, 0.216, 0.335] })
  const legs = [-1, 1].map((side) => {
    neck.ovoid('#81a99e', [0.01, 0.014, 0.014], { at: [side * 0.062, 0.253, 0.129] })
    const leg = atlasKit()
    leg.root.position.set(side * 0.057, 0.155, -0.06)
    leg.tube({
      color: '#3e4849',
      top: 0.013,
      bottom: 0.01,
      height: 0.137,
      at: [0, -0.069, 0],
      sides: 5,
    })
    leg.ovoid('#3e4849', [0.04, 0.012, 0.051], { at: [0, -0.146, 0.031], angular: true })
    return leg.root
  })
  const wings = [-1, 1].map(cormorantWing)
  bird.root.add(neck.root, ...legs, ...wings)
  return { root: bird.root, neck: neck.root, wings, legs }
}

export function cormorantWake() {
  const ring = new Mesh(
    new RingGeometry(0.25, 0.28, 24),
    new MeshBasicMaterial({ color: '#b2cdd0', transparent: true, opacity: 0.4, depthWrite: false }),
  )
  ring.rotation.x = -Math.PI / 2
  return ring
}
