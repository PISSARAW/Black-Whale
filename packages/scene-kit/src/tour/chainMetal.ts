import type * as Three from 'three'

type Metal = 'silver' | 'fitting' | 'pendulum'
type Finish = Metal | 'pendulum-outline'
const colours: Record<Metal, readonly [number, number, number]> = {
  silver: [202, 211, 221],
  fitting: [147, 167, 188],
  pendulum: [76, 91, 123],
}
const cache = new WeakMap<typeof Three, Map<Finish, Three.Material>>()

/** Baked studio reflections keep steel readable under the Tour's flat lighting. */
export function chainMetal(THREE: typeof Three, finish: Finish = 'silver') {
  let materials = cache.get(THREE)
  if (!materials) {
    materials = new Map()
    cache.set(THREE, materials)
  }
  const cached = materials.get(finish)
  if (cached) return cached

  if (finish === 'pendulum-outline') {
    const outline = new THREE.MeshBasicMaterial({
      color: 0x394251,
      side: THREE.BackSide,
      toneMapped: false,
    })
    materials.set(finish, outline)
    return outline
  }
  const size = 96
  const pixels = new Uint8Array(size * size * 4)
  const base = colours[finish]
  const clamp = (value: number) => Math.min(1, Math.max(0, value))
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const x = (col / (size - 1)) * 2 - 1
      const y = (row / (size - 1)) * 2 - 1
      const z = Math.sqrt(Math.max(0, 1 - x * x - y * y))
      const pendulum = finish === 'pendulum'
      const upper = y + 0.22 * x
      const sky = clamp((upper + 0.23) * 2.5)
      const curve = upper - 0.27 + 0.24 * z
      const narrowReflection = Math.exp(-155 * curve * curve) * clamp(0.94 - x * 0.65)
      const moon = Math.hypot((x + 0.13) * 1.02, (y - 0.37) * 1.36)
      const crescent = Math.exp(-258 * (moon - 0.6) ** 2) * clamp((0.52 - y) * 3)
      const pin = Math.exp(-44 * ((x + 0.33) ** 2 + (y - 0.43) ** 2))
      const rim = (1 - z) ** 4
      const diffuse = pendulum
        ? 0.26 + 0.72 * sky + 0.3 * z
        : (0.66 + 0.3 * sky + 0.12 * z) * (1 - rim * 0.29)
      const shine = pendulum
        ? clamp(crescent * 0.91 + pin * 0.78 + 0.21 * rim)
        : clamp(narrowReflection * 0.43 + pin * 0.46 + 0.11 * rim)
      const i = (row * size + col) * 4
      for (let channel = 0; channel < 3; channel++) {
        pixels[i + channel] = Math.round(
          Math.min(255, base[channel] * diffuse * (1 - shine) + 253 * shine),
        )
      }
      pixels[i + 3] = 255
    }
  }
  const matcap = new THREE.DataTexture(pixels, size, size)
  matcap.colorSpace = THREE.SRGBColorSpace
  matcap.magFilter = matcap.minFilter = THREE.LinearFilter
  matcap.needsUpdate = true
  const material = new THREE.MeshMatcapMaterial({ matcap, toneMapped: false })
  materials.set(finish, material)
  return material
}
