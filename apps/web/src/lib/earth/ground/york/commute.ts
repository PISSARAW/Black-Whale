import { Group, InstancedMesh, BoxGeometry, MeshLambertMaterial, Matrix4, Color } from 'three'
import { smooth } from '../../urban/approach'

export function commute(root: Group) {
  const mesh = new InstancedMesh(new BoxGeometry(), new MeshLambertMaterial(), 160)
  mesh.name = 'continental-avenue'
  mesh.frustumCulled = false
  root.add(mesh)
  const matrix = new Matrix4(),
    color = new Color()
  let count = 0
  function box(pos: number[], size: number[], paint: number) {
    matrix.makeScale(size[0]!, size[1]!, size[2]!)
    matrix.setPosition(pos[0]!, pos[1]!, pos[2]!)
    mesh.setMatrixAt(count, matrix)
    mesh.setColorAt(count++, color.set(paint))
  }
  function car(i: number, t: number) {
    const dir = i % 2 ? 1 : -1,
      x = dir * 1.95
    const z = (((t * 7 + i * 19) % 76) - 38) * dir + 4
    const k = smooth(0, 5, 38 - Math.abs(z - 4))
    box([x, 0.62 * k, z], [1.68 * k, 0.86 * k, 3.8 * k], i % 3 ? 0x365374 : 0xe9a42e)
    box([x, 1.3 * k, z], [1.45 * k, 0.56 * k, 2.1 * k], 0x293848)
    for (const side of [-1, 1])
      box(
        [x + side * 0.54 * k, 0.7 * k, z + dir * 1.9 * k],
        [0.31 * k, 0.18 * k, 0.05 * k],
        0xffebad,
      )
  }
  function walker(i: number, t: number) {
    const x = (i % 2 ? 1 : -1) * (8.15 + (i % 3) * 0.18)
    const phase = t * (1 + (i % 4) * 0.11) + i * 13
    const z = 34 - Math.abs((phase % 132) - 66)
    const step = Math.sin(phase * 5.2) * 0.17
    box([x, 1.08, z], [0.46, 0.75, 0.29], [0x8c3541, 0x45736a, 0xc08642, 0x30374c][i % 4]!)
    box([x, 1.61, z], [0.29, 0.32, 0.28], 0xbb8662)
    for (const side of [-1, 1])
      box([x + side * 0.12, 0.37, z + side * step], [0.18, 0.74, 0.2], 0x243147)
  }
  return (seconds: number, dark: number) => {
    count = 0
    for (let i = 0; i < 4; i++) car(i, seconds)
    for (let i = 0; i < 26; i++) walker(i, seconds)
    mesh.count = count
    mesh.material.emissive.setRGB(0.018 * dark, 0.014 * dark, 0.012 * dark)
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
