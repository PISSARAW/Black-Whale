import { waypoints } from './course'

type Point = [number, number, number]
type Box = (size: Point, at: Point, color: number) => void

export function populateMasadora(box: Box) {
  const { square, forest, badlands, masadoraGate, masadora } = waypoints
  const roadStart = square + 3
  const roadEnd = masadora + 7
  box([5.5, 0.06, roadEnd - roadStart], [0, 0, -(roadStart + roadEnd) / 2], 0xc3aa82)

  for (const side of [-1, 1]) {
    for (let distance = forest - 8; distance < badlands; distance += 5) {
      const row = (distance - forest + 8) / 5
      const x = side * (4 + ((row + side + 1) % 3) * 1.8)
      const z = -distance + side * 0.8
      box([0.6, 4.1, 0.6], [x, 2.05, z], 0x614d39)
      box([3.3, 2.5, 3.8], [x, 3.9, z], 0x3e644d)
      box([2.4, 1.7, 2.5], [x, 5.3, z], 0x517b55)
    }

    for (let distance = badlands; distance < masadoraGate - 4; distance += 6) {
      const column = (distance - badlands) / 6
      const x = side * (6 + ((column + side + 1) % 3) * 2)
      const height = 2.5 + (column % 3) * 1.5
      box([4.7, height, 4], [x, height / 2, -distance], 0xa27860)
      box([3.1, 1.15, 2.9], [x + side * 0.45, height + 0.4, -distance], 0xc29a7a)
    }
  }

  buildMarket(box)
}

function buildMarket(box: Box) {
  const gate = -waypoints.masadoraGate
  const shop = -waypoints.masadora - 7
  for (const x of [-4.6, 4.6]) {
    box([1.55, 6, 2], [x, 3, gate], 0x8e6682)
    box([1.95, 0.55, 2.4], [x, 6, gate], 0xd4a76e)
  }
  box([9.8, 1.1, 1.2], [0, 4.9, gate], 0xa96d86)
  box([3, 0.32, 0.2], [0, 4.9, gate + 0.66], 0xe9c889)

  for (const x of [-6.6, 6.6]) {
    box([4.5, 3.4, 6], [x, 1.7, shop + 7], 0xd29f9c)
    box([5.1, 0.6, 6.5], [x, 3.5, shop + 7], 0x795073)
  }
  box([8, 4.4, 4], [0, 2.2, shop], 0x8e5776)
  box([8.6, 0.55, 4.5], [0, 4.35, shop], 0x5d4166)
  box([8.4, 0.23, 3], [0, 2.8, shop + 2.7], 0xc69762)
  box([2, 2.12, 0.14], [0, 1.06, shop + 2.08], 0x543d56)
  for (const x of [-2.7, 2.7]) {
    box([1.4, 1.35, 0.15], [x, 1.75, shop + 2.08], 0xe6bb83)
    box([0.4, 0.63, 0.1], [x, 1.75, shop + 2.2], 0x74648d)
  }
}
