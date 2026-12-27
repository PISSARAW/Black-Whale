import type { Box, Point } from './metres'

// Lists grow when the local landmarks are attached after street generation.
export function spatial<T>(items: T[], bounds: (item: T) => Box, padding: number) {
  const cells = new Map<number, T[]>()
  const cell = (value: number) => Math.floor(value / 16)
  const key = (x: number, z: number) => x + z * 1024
  let indexed = 0
  function add(item: T) {
    const { x, z, w, d } = bounds(item)
    for (let i = cell(x - padding); i <= cell(x + w + padding); i++) {
      for (let j = cell(z - padding); j <= cell(z + d + padding); j++) {
        const id = key(i, j)
        const list = cells.get(id) ?? []
        list.push(item)
        cells.set(id, list)
      }
    }
  }
  return (p: Point) => {
    while (indexed < items.length) add(items[indexed++]!)
    return cells.get(key(cell(p.x), cell(p.z))) ?? []
  }
}
