import type { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>

export function paving({
  kit,
  width,
  rows,
  front,
  colors,
}: {
  kit: Kit
  width: number
  rows: number
  front: number
  colors: readonly string[]
}) {
  const columns = Math.round(width / 0.82)
  const pitch = width / columns
  for (let row = 0; row < rows; row++) {
    const offset = (row % 2) * pitch * 0.5
    for (let col = 0; col <= columns; col++) {
      const center = col * pitch - width / 2 + offset
      const left = Math.max(-width / 2, center - pitch / 2)
      const right = Math.min(width / 2, center + pitch / 2)
      if (right - left < 0.06) continue
      kit.box(
        colors[(row * 3 + col) % colors.length],
        [right - left - 0.023, 0.045, 0.52],
        [(left + right) / 2, 0.027, front - row * 0.55],
      )
    }
  }
}

export function traveller({
  kit,
  x,
  z,
  ground,
  coat,
}: {
  kit: Kit
  x: number
  z: number
  ground: number
  coat: string
}) {
  const { box, ovoid } = kit
  box('#42404a', [0.07, 0.28, 0.09], [x - 0.058, ground + 0.14, z - 0.034])
  box('#42404a', [0.07, 0.28, 0.09], [x + 0.058, ground + 0.14, z + 0.036])
  ovoid(coat, [0.15, 0.2, 0.095], { at: [x, ground + 0.42, z] })
  ovoid('#c6a691', [0.083, 0.105, 0.08], { at: [x, ground + 0.67, z] })
  ovoid('#544747', [0.086, 0.049, 0.083], { at: [x, ground + 0.73, z] })
}
