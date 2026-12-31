import * as THREE from 'three'

const PROFILE = [
  [0.143, -0.085],
  [0.153, 0.015],
  [0.151, 0.095],
  [0.141, 0.14],
  [0.12, 0.172],
  [0.086, 0.208],
  [0.049, 0.226],
  [0, 0.237],
] as const

function hairRadius(height: number) {
  const end = PROFILE.findIndex(([, y]) => y >= height)
  const [radius, y] = PROFILE[end]
  const [previousRadius, previousY] = PROFILE[Math.max(0, end - 1)]
  return THREE.MathUtils.lerp(previousRadius, radius, (height - previousY) / (y - previousY || 1))
}

function hairline(angle: number, version: number) {
  const forward = Math.cos(angle)
  const front = 0.159 + Math.sin(angle * 17) * 0.003
  const nape = version === 1 ? -0.058 : -0.086
  if (forward < 0) return THREE.MathUtils.lerp(0.073, nape, Math.min(1, -forward * 2.2))
  return THREE.MathUtils.lerp(0.073, front, Math.min(1, forward * 1.65))
}

export function chrolloHair(color: number, version: number) {
  const geometry = new THREE.PlaneGeometry(1, 1, 80, 14)
  const positions = geometry.getAttribute('position')
  const uvs = geometry.getAttribute('uv')
  const tones: number[] = []
  for (let i = 0; i < positions.count; i++) {
    const angle = uvs.getX(i) * Math.PI * 2 - Math.PI
    const height = THREE.MathUtils.lerp(hairline(angle, version), 0.237, uvs.getY(i))
    const strand = Math.sin(angle * 16 + uvs.getY(i) * 1.8)
    const radius = hairRadius(Math.max(PROFILE[0][1], height)) * (1 + strand * 0.012)
    const front = Math.cos(angle)
    positions.setXYZ(i, radius * Math.sin(angle), height, radius * front * (front > 0 ? 1.32 : 1.1))
    const tone = 0.9 + Math.max(0, strand) * 0.28
    tones.push(tone, tone, tone)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3))
  geometry.computeVertexNormals()
  const hair = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, vertexColors: true }))
  hair.name = 'greed-chrollo-slicked-hair'
  return hair
}
