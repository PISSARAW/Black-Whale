import type * as Three from 'three'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

interface StreakFrame {
  from: Vec2
  target: Vec2
  floor: number
  progress: number
}

/** Thick streaks stay legible in a room-size shot alongside the original ten tracers. */
export class LaplaceAmbushStreaks {
  private readonly core: Three.MeshBasicMaterial
  private readonly cylinders: Three.Mesh<Three.CylinderGeometry, Three.MeshBasicMaterial>[]
  private readonly seam: Three.Mesh<Three.CylinderGeometry, Three.MeshBasicMaterial>
  private readonly axis: Three.Vector3
  private readonly line: Three.Vector3

  constructor(
    THREE: typeof Three,
    private readonly scene: Three.Scene,
  ) {
    this.axis = new THREE.Vector3(0, 1, 0)
    this.line = new THREE.Vector3()
    this.core = new THREE.MeshBasicMaterial({
      color: 0xffc15c,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    })
    const geometry = new THREE.CylinderGeometry(0.064, 0.017, 1, 7)
    this.cylinders = Array.from({ length: 10 }, () => new THREE.Mesh(geometry, this.core))
    this.seam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 1, 9),
      new THREE.MeshBasicMaterial({
        color: 0x7eeaff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
      }),
    )
    scene.add(this.seam, ...this.cylinders)
    this.hide()
  }

  pulse({ from, target, floor, progress }: StreakFrame): void {
    const end = Math.max(0, Math.min(1, (progress + 0.7) * 1.2))
    this.seam.visible = end > 0
    this.seam.material.opacity = 0.8 - Math.min(0.56, Math.max(0, progress - 0.6))
    this.place(this.seam, {
      x: from[0],
      y: floor + 0.09,
      z: from[1],
      dx: (target[0] - from[0]) * end,
      dy: 0,
      dz: (target[1] - from[1]) * end,
    })
  }

  burst({ from, target, floor, progress }: StreakFrame): void {
    const dx = target[0] - from[0]
    const dz = target[1] - from[1]
    const length = Math.hypot(dx, dz) || 1
    for (const [index, tube] of this.cylinders.entries()) {
      const along = progress * 1.18 - index * 0.022
      const head = Math.max(0, Math.min(1.07, along))
      const trail = Math.max(0, head - 0.19)
      const lane = ((index % 5) - 2) * 0.11 + (index < 5 ? -0.15 : 0.15)
      tube.visible = head > 0 && along < 1.18
      this.place(tube, {
        x: from[0] + dx * trail - (dz / length) * lane,
        y: floor + 1.21 + (index % 3) * 0.11,
        z: from[1] + dz * trail + (dx / length) * lane,
        dx: dx * (head - trail),
        dy: 0,
        dz: dz * (head - trail),
      })
    }
  }

  private place(
    mesh: Three.Mesh,
    {
      x,
      y,
      z,
      dx,
      dy,
      dz,
    }: {
      x: number
      y: number
      z: number
      dx: number
      dy: number
      dz: number
    },
  ): void {
    this.line.set(dx, dy, dz)
    const length = this.line.length()
    mesh.position.set(x + dx / 2, y + dy / 2, z + dz / 2)
    mesh.scale.y = length
    if (length > 0) mesh.quaternion.setFromUnitVectors(this.axis, this.line.normalize())
  }

  hide(): void {
    this.seam.visible = false
    for (const tube of this.cylinders) tube.visible = false
  }

  dispose(): void {
    this.scene.remove(this.seam, ...this.cylinders)
    this.seam.geometry.dispose()
    this.seam.material.dispose()
    this.cylinders[0].geometry.dispose()
    this.core.dispose()
  }
}
