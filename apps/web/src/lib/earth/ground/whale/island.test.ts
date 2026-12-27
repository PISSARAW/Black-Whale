import { Scene } from 'three'
import { expect, it } from 'vitest'
import { prepareSite } from '../shared'
import { trail, capePath } from './land'

async function visit(id: number) {
  const scene = new Scene()
  const build = await prepareSite(id)
  const site = build!(scene, id, false)
  return { scene, site }
}
it.each(['cape', 'harbour', 'mito', 'forest', 'pond'].map((name, i) => ({ name, id: 14 + i })))(
  'lands at $name on dry ground',
  async ({ name, id }) => {
    const { scene, site } = await visit(id)
    const [x, z] = site.at
    expect(site.source).toBe('whale-island/' + name)
    expect(site.accepts({ x, z })).toBe(true)
    expect(site.floor!({ x, z })).toBeGreaterThan(0)
    site.dispose()
    expect(scene.children).toHaveLength(0)
  },
)
it('connects the pier to Mito’s garden and the fishing bank without entering water or buildings', async () => {
  const { site } = await visit(15)
  const floor = site.floor!
  function walk(start: number, end: number, path: (t: number) => { x: number; z: number }) {
    let h = floor(path(start))
    for (let i = start; i <= end; i += 0.09) {
      const pos = path(i)
      expect(site.accepts(pos), JSON.stringify(pos)).toBe(true)
      expect(Math.abs(floor(pos) - h)).toBeLessThan(0.21)
      h = floor(pos)
    }
  }
  for (let i = 1; i < capePath.length; i++) {
    const [x, z] = capePath[i - 1]!,
      [a, b] = capePath[i]!
    const length = Math.hypot(a - x, b - z)
    walk(0, length, (t) => ({ x: x + ((a - x) * t) / length, z: z + ((b - z) * t) / length }))
  }
  walk(-80, 13, (z) => ({ x: trail(z), z }))
  walk(0, 10, (t) => ({ x: -t, z: -36 + t * 0.5 }))
  walk(-31, -27, (z) => ({ x: -10, z }))
  for (const [x, z] of [
    [14, 26],
    [4, -72],
    [-10, -21],
  ] as const)
    expect(site.accepts({ x, z })).toBe(false)
  site.dispose()
})
