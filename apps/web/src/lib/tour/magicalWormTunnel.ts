import type * as Three from 'three'

interface TunnelDimensions {
  length: number
  width: number
  height: number
  capped?: boolean
  floorOffset?: number
}

const sides = 32

function tunnelLining(THREE: typeof Three, { length, width, height }: TunnelDimensions) {
  const geometry = new THREE.CylinderGeometry(1, 1, length, sides, 1, true)
  geometry.rotateX(Math.PI / 2)
  geometry.scale(width / 2, height / 2, 1)
  geometry.translate(0, 0, -length / 2)
  const tones: number[] = []
  const points = geometry.getAttribute('position')
  const ink = new THREE.Color()
  for (let index = 0; index < points.count; index++) {
    const angle = Math.atan2(points.getY(index) / height, points.getX(index) / width)
    const highlight = 0.13 + 0.1 * Math.max(0, -Math.cos(angle * 2))
    const falloff = 1 - 0.38 * Math.min(1, -points.getZ(index) / length)
    ink.setRGB(highlight * falloff, highlight * 0.76 * falloff, highlight * 0.81 * falloff)
    tones.push(ink.r, ink.g, ink.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3))
  return new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }),
  )
}

function tunnelRibs(THREE: typeof Three, { length, width, height }: TunnelDimensions) {
  const ribs = new THREE.Group()
  const radius = Math.min(width, height) * 0.5
  const material = new THREE.MeshBasicMaterial({ color: 0x67515a })
  const geometry = new THREE.TorusGeometry(radius, width * 0.025, 6, sides)
  geometry.scale((width / (2 * radius)) * 0.975, (height / (2 * radius)) * 0.975, 1)
  for (const ratio of [0.13, 0.23, 0.35, 0.48, 0.63, 0.81, 0.94]) {
    const rib = new THREE.Mesh(geometry, material)
    rib.position.z = -length * ratio
    ribs.add(rib)
  }
  return ribs
}

export function buildMagicalWormTunnel(THREE: typeof Three, dimensions: TunnelDimensions) {
  const { length, width, height, capped, floorOffset = -height * 0.35 } = dimensions
  const root = new THREE.Group()
  root.name = 'magical-worm-tunnel'
  root.add(tunnelLining(THREE, dimensions), tunnelRibs(THREE, dimensions))
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.88, length),
    capped
      ? new THREE.MeshLambertMaterial({ color: 0x65545d, emissive: 0x241d21 })
      : new THREE.MeshBasicMaterial({ color: 0x65545d }),
  )
  path.rotation.x = -Math.PI / 2
  path.position.set(0, floorOffset, -length / 2)
  root.add(path)
  if (capped) {
    const cap = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: 0x211923 }),
    )
    cap.position.z = -length + 0.01
    root.add(cap)
  }
  return root
}
