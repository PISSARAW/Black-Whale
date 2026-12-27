import { Group, InstancedMesh } from 'three'
import { Scenery } from './whale/shapes'
import type { Eye } from './render'

type Cell = { x: number; y: number; z: number; items: Scenery; group?: Group }
function partition(source: Scenery) {
  const cells = new Map<string, Cell>()
  for (const kind of Object.keys(source.parts) as (keyof Scenery['parts'])[]) {
    source.parts[kind] = source.parts[kind].filter((item) => {
      if (Math.max(...item.size) > 0.85) return true
      const [x, y, z] = item.pos.map((n) => 32 * Math.floor(n / 32) + 16) as [
        number,
        number,
        number,
      ]
      const key = [x, y, z].join('/')
      const cell = cells.get(key) ?? { x, y, z, items: new Scenery() }
      cell.items.parts[kind].push(item)
      cells.set(key, cell)
      return false
    })
  }
  return [...cells.values()]
}
function release(cell: Cell) {
  cell.group?.removeFromParent()
  cell.group?.children.forEach((mesh) => {
    if (mesh instanceof InstancedMesh) {
      mesh.geometry.dispose()
      mesh.material.dispose()
      mesh.dispose()
    }
  })
  cell.group = undefined
}
export function nearby(root: Group, source: Scenery) {
  const cells = partition(source)
  return (v: Eye) => {
    let next: Cell | undefined,
      best = 88
    for (const cell of cells) {
      const d = Math.hypot(v.x - cell.x, v.height - cell.y, v.z - cell.z)
      if (cell.group) {
        if (d > 112) release(cell)
      } else if (d < best) {
        best = d
        next = cell
      }
    }
    // Allocate at most one batch per frame, closest first.
    if (!next) return
    const group = new Group()
    group.name = 'street-detail'
    next.items.build(group)
    next.group = group
    root.add(group)
  }
}
