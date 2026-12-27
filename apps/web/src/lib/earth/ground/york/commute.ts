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
    box([x, 1.57 * k, z], [1.49 * k, 0.085 * k, 2.14 * k], i % 3 ? 0x365374 : 0xe9a42e)
    for (const side of [-1, 1]) {
      box(
        [x + side * 0.58 * k, 0.66 * k, z - dir * 1.91 * k],
        [0.35 * k, 0.17 * k, 0.05 * k],
        0xc03021,
      )
      box([x + side * 0.727 * k, 1.3 * k, z], [0.042 * k, 0.54 * k, 0.105 * k], 0x171b21)
      for (const end of [-1, 1]) {
        box(
          [x + side * 0.755 * k, 0.314 * k, z + end * 1.22 * k],
          [0.245 * k, 0.628 * k, 0.61 * k],
          0x191b21,
        )
        box(
          [x + side * 0.88 * k, 0.319 * k, z + end * 1.22 * k],
          [0.04 * k, 0.34 * k, 0.34 * k],
          0x979994,
        )
      }
    }
    for (const side of [-1, 1])
      box(
        [x + side * 0.54 * k, 0.7 * k, z + dir * 1.9 * k],
        [0.31 * k, 0.18 * k, 0.05 * k],
        0xffebad,
      )
  }
  return (seconds: number, dark: number) => {
    count = 0
    for (let i = 0; i < 4; i++) car(i, seconds)

    mesh.count = count
    mesh.material.emissive.setRGB(0.018 * dark, 0.014 * dark, 0.012 * dark)
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
