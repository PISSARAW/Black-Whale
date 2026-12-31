import type * as Three from 'three'
import type { SceneryKit } from './stageKit'

/** Ink, colour and a white-hot centre share the same contact anchor and clock. */
export function impactBrush(kit: SceneryKit, scene: Three.Scene) {
  const { THREE, glow, geometry } = kit
  const lines: number[] = []
  for (let i = 0; i < 21; i++) {
    const angle = (i * Math.PI * 2) / 21,
      radius = 0.3 + 0.44 * Math.sin(i * 37) ** 2
    const x = Math.cos(angle),
      y = Math.sin(angle)
    lines.push(0.07 * x - 0.076 * y, 0.07 * y + 0.076 * x, 0, 0, 0, 0, x * radius, y * radius, 0)
  }
  const rays = geometry(new THREE.BufferGeometry())
  rays.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3))
  const cut = new THREE.Group()
  cut.name = 'clash-ink-hit'
  const layers = [0x140b24, 0xff6820, 0xffe457, 0xfffce4].map((tone, i) => {
    const mesh = new THREE.Mesh(rays, glow(tone, 1))
    mesh.position.z = i * 0.016
    mesh.rotation.z = i === 1 ? 0.04 : 0
    mesh.scale.setScalar([1.13, 1, 0.84, 0.58][i])
    cut.add(mesh)
    return mesh
  })
  let birth = -Infinity,
    power = 1
  function clear() {
    cut.removeFromParent()
  }
  return {
    clear,
    hit(
      origin: Three.Vector3,
      now: number,
      info: { rank: number; guard: boolean; facing: number },
    ) {
      birth = now
      power = 0.4 + info.rank * 0.27
      layers[1].material = glow(info.guard ? 0x137cf0 : 0xff6820, 1)
      layers[2].material = glow(info.guard ? 0x76ebff : 0xffdf44, 1)
      cut.position.copy(origin)
      cut.position.z += 0.14
      cut.rotation.z = info.facing * 0.46
      scene.add(cut)
    },
    animate(now: number) {
      if (!cut.parent) return
      const t = Math.max(0, now - birth) / 172
      if (t >= 1) return clear()
      const amount =
        power * (0.52 + Math.sin(Math.PI * Math.min(1, t * 1.35)) * 0.57) * (1 - t ** 3)
      cut.scale.set(amount * 1.35, amount * 0.79, 1)
    },
  }
}
