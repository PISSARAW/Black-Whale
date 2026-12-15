import * as THREE from 'three'
export function energy(colour: number) {
  const root = new THREE.Group()
  const material = new THREE.MeshBasicMaterial({
    color: colour,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const ring = new THREE.TorusGeometry(1, 0.038, 6, 40)
  for (const [index, angle] of [0.95, 1.86].entries()) {
    const loop = new THREE.Mesh(ring, material)
    loop.rotation.set(angle, index * 0.86, 0)
    root.add(loop)
  }
  const draw = (
    point: THREE.Vector3,
    x: number,
    { y, intensity, time }: { y: number; intensity: number; time: number },
  ) => {
    root.visible = intensity > 0.02
    root.position.copy(point)
    root.rotation.y = time * 1.8
    root.scale.set(x, y, x * 0.83)
    material.opacity = intensity * (0.63 + 0.14 * Math.sin(time * 16))
  }
  return { root, draw }
}

export function emissionSphere() {
  const shape = new THREE.SphereGeometry(0.145, 18, 12)
  const core = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color: 0xc3ffe8 }))
  const edge = new THREE.Mesh(
    shape,
    new THREE.MeshBasicMaterial({
      color: 0x7affda,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }),
  )
  edge.scale.setScalar(1.43)
  core.add(edge)
  return core
}

export function auraBlade() {
  const edge = new THREE.Shape()
  edge.moveTo(0, -0.02)
  edge.lineTo(0.06, 0.1)
  edge.lineTo(0.018, 0.49)
  edge.lineTo(-0.027, 0.38)
  edge.lineTo(-0.045, 0.08)
  edge.closePath()
  const blade = new THREE.Mesh(
    new THREE.ShapeGeometry(edge),
    new THREE.MeshBasicMaterial({ color: 0xc4fff2, side: THREE.DoubleSide }),
  )
  blade.rotation.z = -1.23
  return blade
}

const segmentPositions = [
  [0, 0.3],
  [0.124, 0.16],
  [0.124, -0.11],
  [0, -0.25],
  [-0.124, -0.11],
  [-0.124, 0.16],
  [0, 0.025],
]

export function auraDigit() {
  const root = new THREE.Group()
  const material = new THREE.MeshBasicMaterial({ color: 0xb5fff2 })
  const bars = segmentPositions.map(([x, y], i) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.039, 0.035), material)
    if (x) bar.rotation.z = Math.PI / 2
    bar.position.set(x, y, 0)
    bar.name = 'abcdefg'[i]
    root.add(bar)
    return bar
  })
  return {
    root,
    draw(segments: string) {
      for (const bar of bars) bar.visible = segments.includes(bar.name)
    },
  }
}
