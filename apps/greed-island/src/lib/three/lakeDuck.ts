import { Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function lakeDuck(index: number) {
  const bird = atlasKit()
  const head = atlasKit()
  const drake = index === 0
  const coat = drake ? '#9ea2a0' : '#9a7958'
  const face = drake ? '#376851' : '#a58a66'
  bird.root.name = 'Canard du petit lac'
  bird.root.scale.setScalar(index === 2 ? 0.74 : 1)
  bird.ovoid(coat, [0.139, 0.101, 0.22], { at: [0, 0.103, 0.005] })
  bird.ovoid(drake ? '#735044' : '#8b7055', [0.115, 0.09, 0.144], { at: [0, 0.12, 0.105] })
  bird.ovoid(drake ? '#4b5255' : '#7b624e', [0.081, 0.04, 0.132], {
    at: [0, 0.147, -0.191],
  }).rotation.x = -0.25
  head.root.position.set(0, 0.119, 0.126)
  head.ovoid(face, [0.062, 0.115, 0.063], { at: [0, 0.082, 0.014] })
  if (drake) head.ovoid('#e5dfc6', [0.069, 0.019, 0.068], { at: [0, 0.047, 0.01] })
  head.ovoid(face, [0.073, 0.071, 0.092], { at: [0, 0.158, 0.038] })
  head.ovoid(drake ? '#d6ad53' : '#be8c5a', [0.046, 0.022, 0.084], {
    at: [0, 0.141, 0.143],
    angular: true,
  })
  for (const side of [-1, 1]) {
    head.ovoid('#2d2b23', [0.012, 0.014, 0.014], { at: [side * 0.069, 0.17, 0.074] })
    bird.ovoid(drake ? '#777d80' : '#796650', [0.051, 0.042, 0.151], {
      at: [side * 0.105, 0.152, -0.041],
    })
    bird.ovoid('#5e6886', [0.023, 0.016, 0.066], { at: [side * 0.141, 0.165, -0.065] })
  }
  bird.root.add(head.root)
  return { root: bird.root, head: head.root }
}

export function lakeDuckWake() {
  const root = new Group()
  const foam = new MeshBasicMaterial({
    color: '#b5e3d8',
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  for (const [radius, trail] of [
    [0.24, -0.09],
    [0.38, -0.24],
  ]) {
    const arc = new Mesh(
      new RingGeometry(radius, radius + 0.023, 18, 1, 0.17, Math.PI - 0.34),
      foam,
    )
    arc.rotation.x = -Math.PI / 2
    arc.scale.y = 1.37
    arc.position.z = trail
    root.add(arc)
  }
  return { root, foam }
}
