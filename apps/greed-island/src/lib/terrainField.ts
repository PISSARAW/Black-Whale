import {
  coastlines,
  groundScale,
  islandLength,
  islandWidth,
  lake,
  aspect,
  type MapPoint,
  type Point,
} from '@black-whale/island-kit/geography'

export const width = Math.ceil(islandWidth) + 1
export const depth = Math.ceil(islandLength) + 1

function landMask(rings: MapPoint[][]) {
  const edges = rings.flatMap((ring) =>
    ring.map(([x, y], index) => {
      const [nextX, nextY] = ring[(index + 1) % ring.length]
      return { x, y, nextX, nextY }
    }),
  )
  const mask = new Uint8Array(width * depth)
  for (let row = 0; row < depth; row++) {
    const latitude = row / groundScale
    const crossings = edges
      .filter(({ y, nextY }) => y > latitude !== nextY > latitude)
      .map(({ x, y, nextX, nextY }) => ({
        x: (x + (nextX - x) * ((latitude - y) / (nextY - y))) * groundScale,
        winding: Math.sign(nextY - y),
      }))
      .sort((a, b) => a.x - b.x)

    let crossing = 0
    let winding = 0
    for (let column = 0; column < width; column++) {
      while (crossings[crossing]?.x <= column) winding += crossings[crossing++].winding
      mask[row * width + column] = Number(winding !== 0)
    }
  }
  return mask
}

function distanceSweep(field: Float32Array, direction: -1 | 1) {
  const start = direction === 1 ? 0 : field.length - 1
  for (let index = start; index >= 0 && index < field.length; index += direction) {
    const column = index % width
    const neighborRow = index - direction * width
    if (neighborRow >= 0 && neighborRow < field.length) {
      field[index] = Math.min(field[index], field[neighborRow] + 1)
      if (column > 0) field[index] = Math.min(field[index], field[neighborRow - 1] + Math.SQRT2)
      if (column < width - 1)
        field[index] = Math.min(field[index], field[neighborRow + 1] + Math.SQRT2)
    }
    const previousColumn = column - direction
    if (previousColumn >= 0 && previousColumn < width) {
      field[index] = Math.min(field[index], field[index - direction] + 1)
    }
  }
}

function signedDistance(mask: Uint8Array) {
  const land = Float32Array.from(mask, (value) => (value ? 0 : Infinity))
  const water = Float32Array.from(mask, (value) => (value ? Infinity : 0))
  for (const direction of [1, -1] as const) {
    distanceSweep(land, direction)
    distanceSweep(water, direction)
  }
  return land.map((value, index) => (mask[index] ? water[index] - 0.5 : 0.5 - value))
}

let coast: Float32Array | undefined
let lakeshore: Float32Array | undefined

function sample(field: Float32Array, { x, y }: Point) {
  const z = y / aspect
  const left = Math.floor(x)
  const top = Math.floor(z)
  if (left < 0 || left >= width - 1 || top < 0 || top >= depth - 1) return -50
  const index = top * width + left
  const horizontal = x - left
  const upper = field[index] * (1 - horizontal) + field[index + 1] * horizontal
  const lower = field[index + width] * (1 - horizontal) + field[index + width + 1] * horizontal
  return upper + (lower - upper) * (z - top)
}

export function coastDistance(point: Point) {
  coast ??= signedDistance(landMask(coastlines))
  return sample(coast, point)
}

export function lakeDistance(point: Point) {
  lakeshore ??= signedDistance(landMask([lake]))
  return sample(lakeshore, point)
}
