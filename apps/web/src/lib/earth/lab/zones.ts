import { evaluate, type Constraint } from './constraints'
import { environment } from './environment'
export const radius = 30
export function scan(rules: Constraint[], extent: number) {
  if (!(extent > 0 && Number.isFinite(extent))) throw Error('Invalid extent')
  const cells = []
  for (let j = -radius; j <= radius; j++)
    for (let i = -radius; i <= radius; i++) {
      const p = { east: (i * extent) / radius, north: (-j * extent) / radius }
      const result = evaluate(p, rules)
      cells.push({ ...result, i: i + radius, j: j + radius, climate: environment(p, extent) })
    }
  return cells
}
