import { atlasKit } from './atlasKit'

export function buildCastleStairs() {
  const { root, box } = atlasKit()
  root.name = 'Escalier et parapets du château de Limeiro'
  // Stone steps climb between the retaining wall and a stepped parapet.
  for (let i = 0; i < 15; i++) {
    const top = 5.48 - i * 0.303
    const depth = 0.68
    const z = 2.44 + (i + 0.5) * depth
    box(i % 2 === 0 ? '#bcb1a6' : '#aea397', [3.07, top - 0.73, depth], [0, (top + 0.73) / 2, z])
    for (const side of [-1, 1]) {
      const x = side * 1.77
      box('#a88776', [0.48, top - 0.12, depth], [x, (top + 0.73) / 2, z])
      box('#b7a08a', [0.56, 0.12, depth], [x, top + 0.37, z])
    }
  }
  box('#c2b198', [4.25, 0.16, 1.88], [0, 0.83, 13.55])

  return root
}
