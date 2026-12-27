import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshLambertMaterial, type Group } from 'three'
import type { Profile } from './profiles'
import { hash } from '../../nature/field'

// Parallel lanes stay outside the authored pedestrian area and use the same
// 24-metre spacing as the street grid. Each vehicle uses six instances.
export function circulation(root: Group, c: Profile) {
  if (!['industrial', 'civic', 'market'].includes(c.style)) return
  const mesh = new InstancedMesh(new BoxGeometry(), new MeshLambertMaterial(), 24 * 6)
  mesh.name = 'city-traffic'
  root.add(mesh)
  mesh.frustumCulled = false
  const matrix = new Matrix4(),
    color = new Color()
  let count = 0
  function part(at: [number, number, number], size: [number, number, number], paint: number) {
    matrix.makeScale(...size).setPosition(...at)
    mesh.setMatrixAt(count, matrix)
    mesh.setColorAt(count++, color.set(paint))
  }
  const first = c.crossStreet ? 3 : Math.max(2, Math.ceil((c.clearX + 4) / 24))
  return (time: number, dark: number) => {
    count = 0
    for (let i = 0; i < 24; i++) {
      const sign = i % 2 ? 1 : -1
      const dir = i % 4 < 2 ? 1 : -1
      const lane = first + (Math.floor(i / 4) % 3)
      const x = sign * lane * 24 + dir * 1.18
      const speed = 6 + hash(lane, c.id) * 4
      const z =
        dir * (((time * speed + hash(i % 12, c.id) * 165 + Math.floor(i / 12) * 180) % 360) - 180)
      const paint = [c.accent, 0x354651, 0xdedacc, 0x7d4138, 0x555c60][i % 5]!
      part([x, 0.66, z], [1.76, 0.86, 4.2], paint)
      part([x, 1.31, z - dir * 0.19], [1.49, 0.62, 2.4], 0x293f4c)
      part([x, 1.64, z - dir * 0.19], [1.52, 0.08, 2.34], paint)
      part([x, 0.18, z], [1.81, 0.32, 3.3], 0x1d2123)
      part([x, 0.79, z + dir * 2.12], [1.5, 0.18, 0.06], dark > 0.45 ? 0xfff6bd : 0xc2b585)
      part([x, 0.8, z - dir * 2.12], [1.4, 0.15, 0.06], 0x9f2020)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
